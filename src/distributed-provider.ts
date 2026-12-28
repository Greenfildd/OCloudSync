import type { CloudProvider, FileEntry, ProviderKind } from "./types";

export const DISTRIBUTED_PREFIX = ".ocs-distributed/";

interface Location {
  kind: ProviderKind;
  provider: CloudProvider;
  prefix: string;
}

interface RemoteCopy {
  location: Location;
  file: FileEntry;
}

function identical(a: ArrayBuffer, b: ArrayBuffer): boolean {
  const other = new Uint8Array(b);
  return a.byteLength === b.byteLength && new Uint8Array(a).every((byte, index) => byte === other[index]);
}

export class DistributedProvider implements CloudProvider {
  private readonly locations: Location[];
  private readonly copies = new Map<string, RemoteCopy[]>();
  private pinnedPath?: string;

  constructor(
    primary: ProviderKind,
    providers: ReadonlyMap<ProviderKind, CloudProvider>,
    private readonly distribute: boolean,
    private readonly includeExisting?: (file: FileEntry) => Promise<boolean>,
  ) {
    this.locations = [...providers].map(([kind, provider]) => ({
      kind,
      provider,
      prefix: kind === primary ? "" : `${DISTRIBUTED_PREFIX}${kind}/`,
    })).sort((a, b) => a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0);
  }

  pin(path: string): void {
    this.pinnedPath = path;
  }

  private destination(path: string): Location {
    if (!this.distribute || path === this.pinnedPath) return this.locations.find((location) => !location.prefix)!;
    let hash = 2166136261;
    for (let index = 0; index < path.length; index++) hash = Math.imul(hash ^ path.charCodeAt(index), 16777619);
    return this.locations[(hash >>> 0) % this.locations.length];
  }

  private owner(path: string): Location {
    const copies = this.copies.get(path);
    const destination = this.destination(path);
    return copies?.find((copy) => copy.location === destination)?.location ?? copies?.[0]?.location ?? destination;
  }

  async list(): Promise<FileEntry[]> {
    const next = new Map<string, RemoteCopy[]>();
    for (const location of this.locations) {
      const originalFolder = { ...location, prefix: "" };
      for (const entry of await location.provider.list()) {
        let source = location;
        if (entry.path.startsWith(DISTRIBUTED_PREFIX)) {
          if (!location.prefix || !entry.path.startsWith(location.prefix)) continue;
        } else if (location.prefix) {
          if (!this.includeExisting || !await this.includeExisting(entry)) continue;
          source = originalFolder;
        }
        const path = entry.path.slice(source.prefix.length);
        const copy = { location: source, file: { ...entry, path } };
        const copies = next.get(path);
        if (copies) copies.push(copy);
        else next.set(path, [copy]);
      }
    }

    for (const [path, copies] of next) {
      if (copies.length < 2) continue;
      const [first, ...others] = copies;
      const data = await first.location.provider.read(first.location.prefix + path);
      for (const { location } of others) {
        if (!identical(data, await location.provider.read(location.prefix + path))) {
          throw new Error(`Different cloud copies of "${path}" exist on ${first.location.kind} and ${location.kind}. Resolve them before redistributing.`);
        }
      }
    }

    this.copies.clear();
    const files: FileEntry[] = [];
    for (const [path, copies] of next) {
      this.copies.set(path, copies);
      files.push(copies.find((copy) => copy.location === this.owner(path))!.file);
    }
    return files;
  }

  read(path: string): Promise<ArrayBuffer> {
    const location = this.owner(path);
    return location.provider.read(location.prefix + path);
  }

  async write(path: string, data: ArrayBuffer, mtime: number): Promise<void> {
    const owner = this.owner(path);
    const copies = this.copies.get(path);
    if (copies && copies.length > 1) {
      const current = await owner.provider.read(owner.prefix + path);
      for (const { location } of copies) {
        if (location === owner) continue;
        if (!identical(current, await location.provider.read(location.prefix + path))) {
          throw new Error(`The duplicate on ${location.kind} changed during sync.`);
        }
        await location.provider.delete(location.prefix + path);
      }
    }
    await owner.provider.write(owner.prefix + path, data, mtime);
    this.copies.set(path, [{ location: owner, file: { path, size: data.byteLength, mtime, isFolder: false } }]);
  }

  async delete(path: string): Promise<void> {
    const copies = this.copies.get(path) ?? [];
    for (const { location } of copies) await location.provider.delete(location.prefix + path);
    this.copies.delete(path);
  }

  async commit(): Promise<void> {
    for (const { provider } of this.locations) await provider.commit?.();
  }

  async rebalance(checkCancelled: () => void, canMove: (file: FileEntry) => Promise<boolean>): Promise<Array<{ before: FileEntry; after: FileEntry }>> {
    await this.list();
    const moved = new Map<string, FileEntry>();
    for (const [path, copies] of this.copies) {
      checkCancelled();
      if (path === this.pinnedPath) continue;
      const destination = this.destination(path);
      const source = copies.find((copy) => copy.location === this.owner(path))!;
      if ((copies.length === 1 && source.location === destination) || !await canMove(source.file)) continue;

      const data = await source.location.provider.read(source.location.prefix + path);
      if (!copies.some((copy) => copy.location === destination)) {
        await destination.provider.write(destination.prefix + path, data, source.file.mtime);
        await destination.provider.commit?.();
      }
      const saved = await destination.provider.read(destination.prefix + path);
      if (!identical(data, saved)) throw new Error(`Could not verify the copy on ${destination.kind}.`);

      for (const { location } of copies) {
        if (location === destination) continue;
        checkCancelled();
        if (!identical(saved, await location.provider.read(location.prefix + path))) {
          throw new Error(`The source file changed during redistribution on ${location.kind}.`);
        }
        await location.provider.delete(location.prefix + path);
        await location.provider.commit?.();
      }
      moved.set(path, source.file);
    }
    if (!moved.size) return [];
    return (await this.list()).flatMap((after) => {
      const before = moved.get(after.path);
      return before ? [{ before, after }] : [];
    });
  }
}
