import test from "node:test";
import assert from "node:assert/strict";
import { PACK_PATH, syncPack } from "../src/pack-sync";
import type { FileEntry, SyncBaseline } from "../src/types";

const encode = (text: string) => new TextEncoder().encode(text).buffer;
const decode = (bytes: ArrayBuffer) => new TextDecoder().decode(bytes);
const note = "Заметка.md";
const initial = "original ".repeat(512);
const file = (path: string, text: string, mtime: number): FileEntry =>
  ({ path, size: encode(text).byteLength, mtime, isFolder: false });

function setup() {
  const cloud = new Map([[note, initial]]);
  const writes: string[] = [];
  let due = 0;
  const device = () => {
    const baseline: Record<string, SyncBaseline> = {
      [note]: { local: file(note, initial, 1), remote: file(note, initial, 1), baseContent: initial },
    };
    return {
      text: initial,
      time: 1,
      run(flush = false) {
        return syncPack({
          baseline, local: [file(note, this.text, this.time)],
          remote: [...cloud].map(([path, text]) => file(path, text, 1)),
          enabled: true, flush, interval: 15,
          eligible: path => path === note,
          readLocal: async () => encode(this.text),
          readRemote: async path => encode(cloud.get(path)!),
          writeRemote: async (path, data) => { writes.push(path); cloud.set(path, decode(data)); },
          writeLocal: async (_, data, time) => { this.text = decode(data); this.time = time; },
          removePack: async () => { cloud.delete(PACK_PATH); },
          schedule: time => { due = time; },
        });
      },
    };
  };
  return { cloud, writes, device, deadline: () => due };
}

test("PackSync sends one delta, pulls on another device and flushes once", async () => {
  const { cloud, writes, device, deadline } = setup();
  const a = device();
  const b = device();
  a.text += "правка";
  a.time++;
  await a.run();
  assert.deepEqual(writes, [PACK_PATH]);
  assert.ok(deadline() > Date.now());
  assert.equal(cloud.get(note), initial);
  assert.ok(!cloud.get(PACK_PATH)!.includes(initial));
  await b.run();
  assert.equal(b.text, a.text);
  b.time++;
  b.text += " 🐱";
  await b.run();
  await a.run();
  assert.equal(a.text, b.text);
  await a.run(true);
  assert.equal(cloud.get(note), b.text);
  assert.equal(cloud.has(PACK_PATH), false);
  assert.equal(deadline(), 0);
});

test("PackSync retains a package when the original has diverged", async () => {
  const { cloud, device } = setup();
  const a = device();
  a.text += "edit";
  a.time++;
  await a.run();
  cloud.set(note, "independent change");
  await assert.rejects(a.run(true), /original changed/);
  assert.equal(cloud.get(note), "independent change");
  assert.ok(cloud.has(PACK_PATH));
});

test("PackSync resumes interrupted compaction and applies the edit limit", async () => {
  const { cloud, device, writes } = setup();
  const a = device();
  for (let i = 0; i < 20; i++) {
    a.time++;
    a.text += "a";
    await a.run();
  }
  assert.equal(cloud.get(note), a.text);
  assert.equal(cloud.has(PACK_PATH), false);
  assert.equal(writes.filter(path => path === note).length, 1);
  const second = setup();
  const b = second.device();
  b.text += "edit";
  b.time++;
  await b.run();
  second.cloud.set(note, b.text);
  await b.run(true);
  assert.equal(second.cloud.has(PACK_PATH), false);
  assert.deepEqual(second.writes, [PACK_PATH]);
});

test("PackSync applies expired and oversized packages to the original notes", async () => {
  const { cloud, device } = setup();
  const a = device();
  a.time++;
  a.text += "edit";
  await a.run();
  const packet = JSON.parse(cloud.get(PACK_PATH)!);
  packet.created = Date.now() - 16 * 60_000;
  cloud.set(PACK_PATH, JSON.stringify(packet));
  await a.run();
  assert.equal(cloud.get(note), a.text);
  assert.equal(cloud.has(PACK_PATH), false);
  const large = setup();
  const b = large.device();
  b.time++;
  b.text = "x".repeat(256 * 1024);
  await b.run();
  assert.equal(large.cloud.get(note), b.text);
  assert.equal(large.cloud.has(PACK_PATH), false);
});

test("PackSync accepts a deliberate revert to the original text", async () => {
  const { cloud, device } = setup();
  const a = device();
  a.time++;
  a.text += "edit";
  await a.run();
  a.time++;
  a.text = initial;
  await a.run();
  assert.equal(cloud.get(note), initial);
  assert.equal(cloud.has(PACK_PATH), false);
});
