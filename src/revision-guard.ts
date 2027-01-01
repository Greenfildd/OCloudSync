import { sameSignature } from "./sync";
import type { CloudProvider, FileEntry } from "./types";

export class RemoteRevisionChanged extends Error {
  constructor(path: string) {
    super(`Cloud file "${path}" changed on another device. Sync again to compare the latest versions.`);
  }
}

// Used by providers without a conditional write/delete implementation.
export function guardRemoteMutations(provider: CloudProvider): CloudProvider {
  let snapshot: Map<string, FileEntry> | undefined;
  let queue = Promise.resolve();
  const index = (files: FileEntry[]) => new Map(files.map(file => [file.path, file]));
  const mutate = (operation: () => Promise<void>) => {
    const next = queue.then(operation);
    // Stop pending mutations if a check or write fails.
    queue = next;
    return next;
  };

  const check = async (path: string) => {
    const current = index(await provider.list(false));
    snapshot ??= current;
    const expected = snapshot.get(path);
    const actual = current.get(path);
    if (expected ? !actual || !sameSignature(expected, actual) : actual !== undefined) {
      throw new RemoteRevisionChanged(path);
    }
    return actual;
  };

  return {
    async list(createMissingFolder) {
      await queue;
      const files = await provider.list(createMissingFolder);
      snapshot = index(files);
      return files;
    },
    read: path => provider.read(path),
    write: (path, data, mtime) => mutate(async () => {
      await check(path);
      await provider.write(path, data, mtime);
      const written = index(await provider.list(false)).get(path);
      if (!written) throw new RemoteRevisionChanged(path);
      snapshot!.set(path, written);
    }),
    delete: path => mutate(async () => {
      if (await check(path)) await provider.delete(path);
      snapshot!.delete(path);
    }),
  };
}
