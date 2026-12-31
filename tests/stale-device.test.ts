import test from "node:test";
import assert from "node:assert/strict";
import { synchronize } from "../src/sync";
import type { FileEntry, SyncBaseline } from "../src/types";

const remote: FileEntry = { path: "note.md", size: 1, mtime: 200, isFolder: false };

async function syncPhone(local: FileEntry[], firstJoin: boolean, deleted = false) {
  const events: string[] = [];
  const baseline: Record<string, SyncBaseline> = {};
  if (!firstJoin) baseline[remote.path] = { local: remote, remote };
  await synchronize(local, [remote], baseline,
    async () => Uint8Array.of(2).buffer, async () => Uint8Array.of(1).buffer,
    async () => { events.push("upload"); }, async () => { events.push("download"); },
    async () => ({ localFiles: [remote], remoteFiles: [remote] }),
    "keep-newer", async () => { events.push("delete"); }, undefined, true,
    undefined, undefined, undefined, undefined, undefined, () => deleted, firstJoin);
  return events;
}

test("missing phone file without a deletion event is restored", async () => {
  assert.deepEqual(await syncPhone([], false), ["download"]);
});
test("an explicit deletion still propagates", async () => {
  assert.deepEqual(await syncPhone([], false, true), ["delete"]);
});
test("a restored older local copy cannot replace the unchanged cloud version", async () => {
  assert.deepEqual(await syncPhone([{ ...remote, mtime: 100 }], false), ["download"]);
});
test("first mobile join ignores misleading timestamps on copied notes", async () => {
  assert.deepEqual(await syncPhone([{ ...remote, mtime: 300 }], true), ["download"]);
});
