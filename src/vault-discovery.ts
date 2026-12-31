import { decryptFile, decryptPath, encryptFile } from "./encryption";
import type { CloudProvider, EncryptionMethod } from "./types";

export const DIRECTORY = ".ocs-vaults";

export interface VaultMarker {
  format: "OCloudSync-1";
  folder: string;
  method: EncryptionMethod | null;
}

function validateFolder(folder: string): void {
  if (!folder || folder.includes("\\") || folder.split("/").some(part => !part || part === "." || part === "..") ||
      folder.split("/")[0].toLowerCase() === DIRECTORY || /[\x00-\x1f]/.test(folder)) {
    throw new Error("Auto-connect requires a dedicated Remote folder.");
  }
}

async function markerName(folder: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(folder));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("") + ".ocs";
}

export async function discoverVault(directory: CloudProvider, folder: string, password: string): Promise<VaultMarker | undefined> {
  const markers = (await directory.list(false)).filter(file => /^[a-f0-9]{64}\.ocs$/.test(file.path));
  if (!markers.length) {
    validateFolder(folder);
    return undefined;
  }
  const exact = await markerName(folder);
  const marker = markers.find(file => file.path === exact) ?? (markers.length === 1 ? markers[0] : undefined);
  if (!marker) throw new Error("Multiple vaults found. Enter the matching Remote folder to connect.");
  if (marker.size > 16384) throw new Error("Invalid vault marker size.");
  const data = await directory.read(marker.path);
  const encrypted = new Uint8Array(data)[0] !== 123;
  if (encrypted && !password) throw new Error("Encrypted vault found. Enter its password and click Apply password.");
  const plain = encrypted ? await decryptFile(data, password) : data;
  const info = JSON.parse(new TextDecoder().decode(plain)) as VaultMarker;
  if (info.format !== "OCloudSync-1" || typeof info.folder !== "string" ||
      (encrypted ? info.method !== "aes-gcm" && info.method !== "openssl-aes-cbc" : info.method !== null)) {
    throw new Error("Invalid cloud vault marker.");
  }
  validateFolder(info.folder);
  if (await markerName(info.folder) !== marker.path) throw new Error("Vault marker does not match the remote folder.");
  return info;
}

export async function registerVault(directory: CloudProvider, folder: string, password: string, method: EncryptionMethod): Promise<void> {
  validateFolder(folder);
  const info: VaultMarker = { format: "OCloudSync-1", folder, method: password ? method : null };
  const bytes = new TextEncoder().encode(JSON.stringify(info)).buffer;
  await directory.write(await markerName(folder), password ? await encryptFile(bytes, password) : bytes, Date.now());
  await directory.commit?.();
}

// Older releases put the sync-state file inside Obsidian/<vault name>.
export async function discoverLegacyVault(parent: CloudProvider, folder: string, password: string): Promise<VaultMarker | undefined> {
  const found = new Map<string, VaultMarker>();
  let locked = false;
  for (const file of await parent.list(false)) {
    const parts = file.path.split("/");
    if (parts.length !== 3) continue;
    const candidate = "Obsidian/" + parts[0];
    const relative = parts.slice(1).join("/");
    const encrypted = relative.startsWith("~mcs1~") || relative.startsWith("~ossl~");
    if (encrypted && !password) {
      locked = true;
      continue;
    }
    const path = encrypted ? await decryptPath(relative, password) : relative;
    if (path !== ".ocs-system/sync-state.json") continue;
    validateFolder(candidate);
    found.set(candidate, {
      format: "OCloudSync-1", folder: candidate,
      method: encrypted ? (relative.startsWith("~ossl~") ? "openssl-aes-cbc" : "aes-gcm") : null,
    });
  }
  if (found.has(folder)) return found.get(folder);
  if (locked) throw new Error("Encrypted vault found. Enter the password from the first device.");
  if (found.size > 1) throw new Error("Multiple vaults found. Enter the matching Remote folder to connect.");
  return found.values().next().value;
}
