import assert from "node:assert/strict";
import test from "node:test";
import { discoverLegacyVault, discoverVault, registerVault } from "../src/vault-discovery";
import type { CloudProvider } from "../src/types";

function directory(): CloudProvider {
  const files = new Map<string, ArrayBuffer>();
  return {
    async list() {
      return Array.from(files, ([path, data]) => ({ path, isFolder: false, size: data.byteLength, mtime: 1 }));
    },
    async read(path) { return files.get(path)!; },
    async write(path, data) { files.set(path, data); },
    async delete(path) { files.delete(path); },
  };
}

test("a second device discovers a vault before creating a new folder", async () => {
  const cloud = directory();
  assert.equal(await discoverVault(cloud, "Obsidian/PC", ""), undefined);
  await registerVault(cloud, "Obsidian/PC", "", "aes-gcm");
  assert.equal((await discoverVault(cloud, "Obsidian/Phone", ""))?.folder, "Obsidian/PC");
  await registerVault(cloud, "Other", "", "aes-gcm");
  await assert.rejects(discoverVault(cloud, "Phone", ""), /Multiple/);
  assert.equal((await discoverVault(cloud, "Other", ""))?.folder, "Other");
});

test("encrypted markers require the same password and preserve the encryption method", async () => {
  Object.defineProperty(globalThis, "window", { value: { crypto: globalThis.crypto }, configurable: true });
  const cloud = directory();
  await registerVault(cloud, "Мои заметки", "test-password", "openssl-aes-cbc");
  await assert.rejects(discoverVault(cloud, "Phone", ""), /Encrypted/);
  await assert.rejects(discoverVault(cloud, "Phone", "wrong"));
  const vault = await discoverVault(cloud, "Phone", "test-password");
  assert.equal(vault?.folder, "Мои заметки");
  assert.equal(vault?.method, "openssl-aes-cbc");
});

test("recognizes an older sync-state file under the default parent", async () => {
  const parent = directory();
  await parent.write("PC/.ocs-system/sync-state.json", new ArrayBuffer(0), 0);
  assert.equal((await discoverLegacyVault(parent, "Obsidian/Phone", ""))?.folder, "Obsidian/PC");
});
