import { LowBatteryError } from "../src/battery";
import test from "node:test";
import assert from "node:assert/strict";
import { LanClient, LanServer, lanPath } from "../src/lan";
import { EngineRunner, engineCommands } from "../src/external-engines";

test("LAN transfers binary data, rejects plaintext, replay, wrong keys and stale writes", async t => {
  const key = crypto.randomUUID() + crypto.randomUUID();
  const server = new LanServer();
  const file = { path: "папка/test.bin", size: 3, mtime: 1, isFolder: false as const };
  let lowBattery = false;
  let data = new Uint8Array([0, 128, 255]).buffer;
  const port = await server.start(key, {
    pending: () => true,
    list: async () => {
      if (lowBattery) throw new LowBatteryError();
      return [file];
    },
    read: async (_, expected) => { assert.deepEqual(expected, file); return data; },
    write: async (_, bytes, time, expected) => {
      if (expected?.mtime !== file.mtime) throw new Error("stale");
      data = bytes;
      file.mtime = time;
    },
  }, "127.0.0.1");
  t.after(() => server.stop());
  const address = "http://127.0.0.1:" + port;
  let packet: ArrayBuffer;
  const post = async (url: string, body: ArrayBuffer) => {
    packet = body;
    const response = await fetch(url, { method: "POST", body });
    return { status: response.status, arrayBuffer: await response.arrayBuffer() };
  };
  const client = new LanClient(address, key, post);
  assert.deepEqual(await client.probe(), { pending: true });
  assert.equal(await new LanClient(address, crypto.randomUUID(), post).probe(), undefined);
  const unreachable = new LanClient(address, key, () => new Promise(() => {}));
  assert.equal(await unreachable.probe(5), undefined);
  lowBattery = true;
  await assert.rejects(client.list(), LowBatteryError);
  lowBattery = false;
  assert.deepEqual(await client.list(), [file]);
  assert.equal((await post(address + "/ocloudsync", packet!)).status, 400);
  assert.equal((await post(address + "/ocloudsync", new TextEncoder().encode(JSON.stringify({
    action: "list", id: "fake", time: Date.now(),
  })).buffer)).status, 400);
  await assert.rejects(new LanClient(address, crypto.randomUUID(), post).list(), /400/);
  assert.deepEqual(await client.read(file.path), data);
  await client.write(file.path, new Uint8Array([1, 2, 3]).buffer, 2);
  assert.deepEqual([...new Uint8Array(data)], [1, 2, 3]);
  await assert.rejects(client.write(file.path, data, 3), /stale/);
  server.stop();
  assert.equal(server.running, false);
  assert.equal(await client.probe(), undefined);
  await assert.rejects(client.list());
});

test("LAN rejects unsafe paths and public addresses", () => {
  for (const path of ["../a", ".obsidian/data", "/etc/passwd", "a/../b", "a\\b", "C:/file"]) assert.equal(lanPath(path), false);
  assert.throws(() => new LanClient("http://8.8.8.8", crypto.randomUUID(), async () => { throw Error(); }));
});

test("engine commands preserve argument boundaries and reject missing profiles", async () => {
  assert.deepEqual(engineCommands("mutagen", "my session"), [["sync", "flush", "my session"]]);
  assert.deepEqual(engineCommands("syncany", ""), [["down"], ["up"]]);
  assert.deepEqual(engineCommands("annex", ""), [["annex", "sync", "--content"]]);
  assert.throws(() => engineCommands("unison", "--help"));
  assert.throws(() => engineCommands("freefilesync", "test.txt"));
  assert.throws(() => engineCommands("mutagen", ""));
  await assert.rejects(new EngineRunner().run("lftp", "", "relative", process.cwd(), () => {}), /absolute/);
});
