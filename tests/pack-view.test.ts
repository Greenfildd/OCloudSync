import test from "node:test";
import assert from "node:assert/strict";
import { PackView } from "../src/pack-view";
import { synchronize } from "../src/sync";
import type { FileEntry, SyncBaseline } from "../src/types";

const bytes = (text: string) => new TextEncoder().encode(text).buffer;
const entry = (path: string, data: ArrayBuffer, mtime: number): FileEntry =>
  ({ path, mtime, size: data.byteLength, isFolder: false });

test("one package synchronizes edits, binary additions and deletions before cloud materialization", async () => {
  const original = bytes("A".repeat(1000));
  const cloud = new Map([["a.md", original], ["old.md", bytes("old")]]);
  const files = [...cloud].map(([path, data]) => entry(path, data, 1));
  const read = async (path: string) => cloud.get(path)!;
  const sender = await PackView.open(files, read);
  const updated = bytes("A".repeat(1000) + "изменение");
  const image = new Uint8Array([0, 255, 128]).buffer;
  await sender.stage("a.md", updated, 2);
  await sender.stage("image.png", image, 2);
  await sender.stage("old.md", null, 2);
  const packet = sender.serialize();
  assert.ok(packet.byteLength < original.byteLength);
  const receiver = await PackView.open(files, read, packet);
  const local = new Map(cloud);
  const baseline: Record<string, SyncBaseline> = Object.fromEntries(files.map(file => [file.path, { local: file, remote: file }]));
  const result = await synchronize(files, receiver.list(), baseline, path => receiver.read(path),
    async path => local.get(path)!, async () => assert.fail("Unexpected upload"),
    async (path, data) => { local.set(path, data); },
    async () => ({ localFiles: [...local].map(([path, data]) => entry(path, data, 2)), remoteFiles: receiver.list() }),
    "keep-newer", undefined, async path => { local.delete(path); });
  assert.equal(result.downloaded, 2);
  assert.deepEqual(local.get("a.md"), updated);
  assert.deepEqual(local.get("image.png"), image);
  assert.equal(local.has("old.md"), false);
  assert.equal(cloud.get("a.md"), original);
  assert.ok(cloud.has("old.md"));
  await receiver.apply(async (path, data) => { cloud.set(path, data); }, async path => { cloud.delete(path); });
  assert.deepEqual(cloud, local);
  const retry = await PackView.open([...cloud].map(([path, data]) => entry(path, data, 2)), read, packet);
  await retry.apply(async () => assert.fail(), async () => assert.fail());
});

test("PackSync enforces all thresholds and refuses to replace a divergent original", async () => {
  const base = bytes("original");
  const files = [entry("a.md", base, 1)];
  const view = await PackView.open(files, async () => base);
  for (let i = 0; i < 20; i++) {
    await view.stage("a.md", bytes("edit " + i), i + 2);
    assert.equal(view.shouldFlush(15), i === 19);
  }
  const changed = await PackView.open(files, async () => bytes("other"), view.serialize());
  await assert.rejects(changed.apply(async () => assert.fail(), async () => assert.fail()), /original changed/);
  const large = await PackView.open([], async () => assert.fail());
  await large.stage("new.bin", new ArrayBuffer(256 * 1024), 1);
  assert.equal(large.shouldFlush(15), true);
  const expired = await PackView.open([], async () => assert.fail(),
    bytes(JSON.stringify({ version: 2, created: Date.now() - 901000, changes: [] })));
  assert.equal(expired.shouldFlush(15), true);
});

test("two Obsidian vaults apply package edits in both directions before cloud flush", async () => {
  const path = "note.md";
  const original = bytes("Один");
  const files = [entry(path, original, 1)];
  const cloud = async () => original;
  const first = await PackView.open(files, cloud);
  const updated = bytes("Один, два");
  await first.stage(path, updated, 2);
  const second = await PackView.open(files, async () => assert.fail("Local base should suffice"), first.serialize());
  const local = await second.read(path, async () => original);
  assert.deepEqual(local, updated);
  assert.equal(second.modifiedAt(path), 2);
  const reply = bytes("Один, два, три");
  const editor = await PackView.open(files, cloud, first.serialize());
  await editor.stage(path, reply, 3);
  const receiver = await PackView.open(files, cloud, editor.serialize());
  assert.deepEqual(await receiver.read(path, async () => updated), reply);
  assert.deepEqual(await cloud(), bytes("Один"));
});
