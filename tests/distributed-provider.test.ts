import test from "node:test";
import assert from "node:assert/strict";
import { DistributedProvider } from "../src/distributed-provider";
import type { CloudProvider, ProviderKind } from "../src/types";

function storage() {
  const files = new Map<string, ArrayBuffer>();
  const provider: CloudProvider = {
    async list() {
      return [...files].map(([path, data]) => ({ path, mtime: 1, size: data.byteLength, isFolder: false as const }));
    },
    async read(path) { return files.get(path)!; },
    async write(path, data) { files.set(path, data); },
    async delete(path) { files.delete(path); },
  };
  return { files, provider };
}

const check = () => {};
const eligible = async () => true;

test("distributes existing files, restores on another client and consolidates", async () => {
  const primary = storage();
  const second = storage();
  const third = storage();
  const providers = new Map<ProviderKind, CloudProvider>([
    ["koofr", primary.provider], ["dropbox", second.provider], ["github", third.provider],
  ]);
  second.files.set("other.md", new ArrayBuffer(0));
  for (let i = 0; i < 30; i++) primary.files.set(i + ".md", Uint8Array.of(i).buffer);
  const group = new DistributedProvider("koofr", providers, true);
  await group.rebalance(check, eligible);
  assert.ok(primary.files.size && second.files.size > 1 && third.files.size);
  assert.equal(primary.files.size + second.files.size + third.files.size, 31);
  const client = new DistributedProvider("koofr", providers, false);
  assert.equal((await client.list()).length, 30);
  for (let i = 0; i < 30; i++) assert.equal(new Uint8Array(await client.read(i + ".md"))[0], i);
  await client.rebalance(check, eligible);
  assert.equal(primary.files.size, 30);
  assert.deepEqual([...second.files.keys()], ["other.md"]);
  assert.equal(third.files.size, 0);
});

test("a failed destination verification keeps the source", async () => {
  const primary = storage();
  const second = storage();
  second.files.set(".ocs-distributed/dropbox/file.md", Uint8Array.of(42).buffer);
  primary.provider.read = async () => new ArrayBuffer(0);
  const group = new DistributedProvider("koofr", new Map<ProviderKind, CloudProvider>([
    ["koofr", primary.provider], ["dropbox", second.provider],
  ]), false);
  await assert.rejects(group.rebalance(check, eligible), /verify/);
  assert.equal(second.files.size, 1);
});

import { synchronize } from "../src/sync";

test("one vault receives files from multiple clouds and sends local files to both", async () => {
  const local = storage();
  const first = storage();
  const second = storage();
  first.files.set("first.md", Uint8Array.of(11).buffer);
  second.files.set("folder/second.md", Uint8Array.of(22).buffer);
  second.files.set(".ocs-system/sync-state.json", new ArrayBuffer(0));
  for (let i = 0; i < 10; i++) local.files.set(i + ".md", Uint8Array.of(i).buffer);
  const group = new DistributedProvider("koofr", new Map<ProviderKind, CloudProvider>([
    ["koofr", first.provider], ["dropbox", second.provider],
  ]), true, async (file) => file.path.endsWith(".md"));
  const snapshot = async () => ({ localFiles: await local.provider.list(), remoteFiles: await group.list() });
  const { localFiles, remoteFiles } = await snapshot();
  const result = await synchronize(localFiles, remoteFiles, {}, group.read.bind(group), local.provider.read,
    group.write.bind(group), (path, data) => local.provider.write(path, data, Date.now()), snapshot);
  assert.equal(result.downloaded, 2);
  assert.equal(result.uploaded, 10);
  assert.equal(new Uint8Array(local.files.get("folder/second.md")!)[0], 22);
  assert.equal(new Uint8Array(local.files.get("first.md")!)[0], 11);
  await group.rebalance(check, eligible);
  assert.equal((await group.list()).length, 12);
  assert.ok([...first.files.keys()].some(path => /^\d/.test(path)));
  assert.ok([...second.files.keys()].some(path => /\/\d/.test(path)));
  assert.ok(second.files.has(".ocs-system/sync-state.json"));
});
