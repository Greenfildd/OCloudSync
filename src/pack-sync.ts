import type { FileEntry, PluginSettings } from "./types";
import { sameSignature } from "./sync";

export const PACK_PATH = ".ocs-system/pack-v1.json";
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const maxBytes = 256 * 1024;
const maxEdits = 20;

interface Patch {
  path: string;
  base: string;
  history: string[];
  start: number;
  remove: number;
  insert: string;
  mtime: number;
}

export function difference(base: string, next: string) {
  let start = 0;
  while (start < base.length && base[start] === next[start]) start++;
  let end = 0;
  while (end < base.length - start && end < next.length - start &&
    base[base.length - 1 - end] === next[next.length - 1 - end]) end++;
  return { start, remove: base.length - start - end, insert: next.slice(start, next.length - end) };
}

async function hash(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

interface PackOptions {
  baseline: PluginSettings["baseline"];
  local: FileEntry[];
  remote: FileEntry[];
  enabled: boolean;
  flush: boolean;
  interval: number;
  eligible(path: string): boolean;
  readLocal(path: string): Promise<ArrayBuffer>;
  readRemote(path: string): Promise<ArrayBuffer>;
  writeLocal(file: FileEntry, bytes: ArrayBuffer, time: number): Promise<void>;
  writeRemote(path: string, bytes: ArrayBuffer, time: number): Promise<void>;
  removePack(): Promise<void>;
  schedule(time: number): void;
}

// Keep the ordinary baseline anchored to the physical cloud files until compaction.
export async function syncPack(options: PackOptions) {
  const { baseline, local, remote } = options;
  const existing = remote.find(file => file.path === PACK_PATH);
  const localByPath = new Map(local.map(file => [file.path, file]));
  const cloud = new Map(remote.map(file => [file.path, file]));
  const patches = new Map<string, Patch>();
  let created = Date.now();
  if (existing) {
    const packet = JSON.parse(decoder.decode(await options.readRemote(PACK_PATH)));
    if (packet?.version !== 1 || !Array.isArray(packet.patches) || !Number.isSafeInteger(packet.created)) {
      throw new Error("Invalid PackSync package.");
    }
    created = packet.created;
    for (const patch of packet.patches as Patch[]) {
      if (!patch || typeof patch.path !== "string" || !patch.path.toLowerCase().endsWith(".md") ||
          patch.path.split("/").some(part => !part || part.startsWith(".")) || /[\\:]/.test(patch.path) ||
          !cloud.has(patch.path) || patches.has(patch.path) || !Array.isArray(patch.history) || !patch.history.length ||
          typeof patch.insert !== "string" || !Number.isSafeInteger(patch.start) || !Number.isSafeInteger(patch.remove) ||
          patch.start < 0 || patch.remove < 0 || !Number.isFinite(patch.mtime)) {
        throw new Error("Invalid PackSync entry or missing original note. Package retained.");
      }
      patches.set(patch.path, patch);
    }
  }
  const interval = [5, 15, 30, 60].includes(options.interval) ? options.interval : 15;
  const due = created + interval * 60_000;
  const changed = local.filter(file => !baseline[file.path] || !sameSignature(file, baseline[file.path].local));
  const ordinary = !options.enabled ||
    !Object.keys(baseline).length || remote.some(file => options.eligible(file.path) &&
      (!baseline[file.path] || !sameSignature(file, baseline[file.path].remote))) ||
    Object.keys(baseline).some(path => options.eligible(path) && (!cloud.has(path) || !localByPath.has(path))) ||
    changed.some(file => !file.path.toLowerCase().endsWith(".md") || !options.eligible(file.path) ||
      !cloud.has(file.path) || !baseline[file.path] || file.size > maxBytes ||
      file.path.split("/").some(part => part.startsWith(".")) || /[\\:]/.test(file.path));
  const force = options.flush || Date.now() >= due;
  if ((ordinary || force) && !existing) return undefined;

  const verified = new Set<string>();
  const originals = new Map<string, string>();
  const targets = new Map<string, string>();
  let interrupted = false;
  for (const [path, patch] of patches) {
    if (!options.eligible(path)) throw new Error("PackSync contains an excluded note. Sync with the original exclusions first.");
    const previous = baseline[path];
    const cached = !ordinary && !force && previous && sameSignature(previous.remote, cloud.get(path)!) ? previous.baseContent : undefined;
    const original = cached ?? decoder.decode(await options.readRemote(path));
    if (cached === undefined) verified.add(path);
    const digest = await hash(original);
    const latest = patch.history[patch.history.length - 1];
    if (digest === latest) {
      interrupted = true;
      continue;
    }
    if (digest !== patch.base || patch.start + patch.remove > original.length) {
      throw new Error(`PackSync original changed: ${path}. Package retained.`);
    }
    const target = original.slice(0, patch.start) + patch.insert + original.slice(patch.start + patch.remove);
    if (await hash(target) !== latest) throw new Error("PackSync content verification failed.");
    originals.set(path, original);
    targets.set(path, target);
  }
  const compact = async () => {
    for (const [path, text] of targets) {
      const current = verified.has(path) ? originals.get(path)! : decoder.decode(await options.readRemote(path));
      if (current === text) continue;
      const patch = patches.get(path)!;
      if (await hash(current) !== patch.base) throw new Error(`PackSync original changed: ${path}. Package retained.`);
      await options.writeRemote(path, encoder.encode(text).buffer, patch.mtime);
    }
    if (existing) await options.removePack();
    options.schedule(0);
    return undefined;
  };
  if (ordinary || interrupted) return compact();

  const downloads: { file: FileEntry; text: string; mtime: number }[] = [];
  let uploaded = 0;
  for (const path of new Set([...patches.keys(), ...changed.map(file => file.path)])) {
    const file = localByPath.get(path);
    if (!file) return compact();
    const text = decoder.decode(await options.readLocal(path));
    const digest = await hash(text);
    const patch = patches.get(path);
    const base = originals.get(path) ?? baseline[path]?.baseContent ?? decoder.decode(await options.readRemote(path));
    const latest = patch?.history[patch.history.length - 1];
    if (digest === latest) continue;
    const known = baseline[path]?.packLocal ?? baseline[path]?.local;
    if (patch && known && sameSignature(file, known) && (digest === patch.base || patch.history.includes(digest))) {
      downloads.push({ file, text: targets.get(path)!, mtime: patch.mtime });
      continue;
    }
    if (patch && file.mtime <= patch.mtime) return compact();
    if (patch && digest === patch.base) {
      patches.delete(path);
      targets.delete(path);
      uploaded++;
      continue;
    }
    if (!patch && text === base) continue;
    const history = [...(patch?.history ?? []), digest];
    patches.set(path, { path, base: patch?.base ?? await hash(base), history, mtime: file.mtime, ...difference(base, text) });
    targets.set(path, text);
    uploaded++;
  }
  if (force || (existing && !patches.size)) return compact();
  if (uploaded) {
    const bytes = encoder.encode(JSON.stringify({ version: 1, created, patches: [...patches.values()] }));
    if (bytes.length >= maxBytes || [...patches.values()].some(patch => patch.history.length >= maxEdits)) {
      return compact();
    }
    await options.writeRemote(PACK_PATH, bytes.buffer, Date.now());
  }
  if (patches.size) options.schedule(due);
  for (const { file, text, mtime } of downloads) {
    const bytes = encoder.encode(text).buffer;
    await options.writeLocal(file, bytes, mtime);
    baseline[file.path] = { ...baseline[file.path], packLocal: { mtime, size: bytes.byteLength } };
  }
  const downloadedPaths = new Set(downloads.map(item => item.file.path));
  for (const path of patches.keys()) {
    const file = localByPath.get(path);
    if (file && !downloadedPaths.has(path)) {
      baseline[path] = { ...baseline[path], packLocal: { size: file.size, mtime: file.mtime } };
    }
  }
  return { uploaded, downloaded: downloads.length, conflicts: [] as string[] };
}
