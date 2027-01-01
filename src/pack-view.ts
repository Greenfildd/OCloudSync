import type { FileEntry } from "./types";
import { PACK_PATH } from "./pack-sync";

interface Change {
  path: string;
  base: string | null;
  result: string | null;
  start: number;
  remove: number;
  insert: string;
  size: number;
  mtime: number;
  edits: number;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

function encode(data: Uint8Array): string {
  let text = "";
  for (let i = 0; i < data.length; i += 8192) text += String.fromCharCode(...data.subarray(i, i + 8192));
  return btoa(text);
}

async function digest(data: ArrayBuffer) {
  return encode(new Uint8Array(await crypto.subtle.digest("SHA-256", data)));
}

export class PackView {
  private changes = new Map<string, Change>();
  private originals = new Map<string, ArrayBuffer | null>();
  private contents = new Map<string, ArrayBuffer>();
  private created = Date.now();
  dirty = false;
  private constructor(private files: Map<string, FileEntry>, private readFile: (path: string) => Promise<ArrayBuffer>) {}

  static async open(files: FileEntry[], read: (path: string) => Promise<ArrayBuffer>, bytes?: ArrayBuffer) {
    const view = new PackView(new Map(files.map(file => [file.path, file])), read);
    if (!bytes) return view;
    const packet = JSON.parse(decoder.decode(bytes));
    if (packet.version !== 2 || !Number.isSafeInteger(packet.created) || !Array.isArray(packet.changes)) {
      throw new Error("Invalid PackSync package.");
    }
    view.created = packet.created;
    for (const change of packet.changes as Change[]) {
      const { path, size, start, remove, edits } = change;
      if (!path || typeof path !== "string" || /[\\:\x00-\x1f]/.test(path) ||
          path.split("/").some(part => !part || part === "." || part === "..") ||
          path.startsWith(".ocs-system/") || path.startsWith(".my-cloud-sync-crdt/") ||
          view.changes.has(path) || ![size, start, remove, edits].every(n => Number.isSafeInteger(n) && n >= 0) ||
          !Number.isFinite(change.mtime) || typeof change.insert !== "string" ||
          !(change.base === null || typeof change.base === "string") ||
          !(change.result === null || typeof change.result === "string")) {
        throw new Error("Invalid PackSync change.");
      }
      view.changes.set(path, change);
    }
    return view;
  }

  get paths() { return [...this.changes.keys()]; }

  deadline(minutes: number) {
    return this.created + minutes * 60_000;
  }

  async verifyDeletions() {
    for (const change of this.changes.values()) {
      if (change.result !== null) continue;
      const original = await this.original(change.path);
      if (original && await digest(original) !== change.base) {
        throw new Error(`PackSync original changed: ${change.path}. Package retained.`);
      }
    }
  }

  list(): FileEntry[] {
    const result = new Map(this.files);
    result.delete(PACK_PATH);
    for (const { path, result: hash, size, mtime } of this.changes.values()) {
      if (hash === null) result.delete(path);
      else result.set(path, { path, size, mtime, isFolder: false, revision: "pack:" + hash });
    }
    return [...result.values()];
  }

  private async original(path: string) {
    if (!this.originals.has(path)) this.originals.set(path, this.files.has(path) ? await this.readFile(path) : null);
    return this.originals.get(path)!;
  }

  modifiedAt(path: string): number | undefined {
    return this.changes.get(path)?.mtime;
  }

  async read(path: string, local?: () => Promise<ArrayBuffer>): Promise<ArrayBuffer> {
    const patch = this.changes.get(path);
    if (!patch) return this.readFile(path);
    const cached = this.contents.get(path);
    if (cached) return cached;
    let original: ArrayBuffer | null | undefined;
    if (local && patch.base !== null) {
      const candidate = await local();
      const localHash = await digest(candidate);
      if (localHash === patch.result) return candidate;
      if (localHash === patch.base) original = candidate;
    }
    // A client may have missed an earlier update or edited the same note.
    // Reconstruct from the cloud copy only when the local base differs.
    if (original === undefined) original = await this.original(path);
    const hash = original === null ? null : await digest(original);
    if (hash === patch.result && original) return original;
    if (hash !== patch.base || patch.result === null) throw new Error(`PackSync original changed: ${path}. Package retained.`);
    const base = new Uint8Array(original ?? new ArrayBuffer(0));
    const insert = Uint8Array.from(atob(patch.insert), c => c.charCodeAt(0));
    if (patch.start + patch.remove > base.length || base.length - patch.remove + insert.length !== patch.size) {
      throw new Error("Invalid PackSync ranges.");
    }
    const result = new Uint8Array(patch.size);
    result.set(base.subarray(0, patch.start));
    result.set(insert, patch.start);
    result.set(base.subarray(patch.start + patch.remove), patch.start + insert.length);
    if (await digest(result.buffer) !== patch.result) throw new Error("PackSync verification failed.");
    this.contents.set(path, result.buffer);
    return result.buffer;
  }

  async stage(path: string, data: ArrayBuffer | null, mtime: number) {
    const previous = this.changes.get(path);
    const original = await this.original(path);
    const base = original === null ? null : await digest(original);
    if (previous && previous.base !== base && previous.result !== base) throw new Error(`PackSync original changed: ${path}`);
    const result = data === null ? null : await digest(data);
    this.dirty = true;
    this.contents.delete(path);
    if (result === base) {
      this.changes.delete(path);
      return;
    }
    const before = new Uint8Array(original ?? new ArrayBuffer(0));
    const after = new Uint8Array(data ?? new ArrayBuffer(0));
    const limit = Math.min(before.length, after.length);
    let start = 0;
    while (start < limit && before[start] === after[start]) start++;
    let suffix = 0;
    while (suffix < limit - start && before[before.length - 1 - suffix] === after[after.length - 1 - suffix]) suffix++;
    this.changes.set(path, {
      path, base, result, start, remove: before.length - start - suffix,
      insert: encode(after.subarray(start, after.length - suffix)), size: after.length, mtime,
      edits: (previous?.edits ?? 0) + 1,
    });
    if (data) this.contents.set(path, data);
  }

  serialize() {
    return encoder.encode(JSON.stringify({ version: 2, created: this.created, changes: [...this.changes.values()] })).buffer;
  }

  shouldFlush(interval: number, sizeKiB = 256, editsPerFile = 20) {
    return Date.now() >= this.deadline(interval) || this.serialize().byteLength >= sizeKiB * 1024 ||
      [...this.changes.values()].some(change => change.edits >= editsPerFile);
  }

  async apply(write: (path: string, data: ArrayBuffer, time: number) => Promise<void>, remove: (path: string) => Promise<void>) {
    const pending: Change[] = [];
    for (const change of this.changes.values()) {
      const original = await this.original(change.path);
      const hash = original === null ? null : await digest(original);
      if (hash === change.result) continue;
      if (hash !== change.base) throw new Error(`PackSync original changed: ${change.path}. Package retained.`);
      if (change.result !== null) await this.read(change.path);
      pending.push(change);
    }
    for (const change of pending) {
      if (change.result === null) await remove(change.path);
      else await write(change.path, await this.read(change.path), change.mtime);
    }
  }
}
