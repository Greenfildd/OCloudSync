import type { DataAdapter, TFile } from "obsidian";
import type { FileEntry } from "./types";

export const BACKUP_FOLDER = ".ocloudsync-backups";
export const BACKUP_INTERVALS = [
  [0, "Off"],
  [1, "Every day"],
  [2, "Every 2 days"],
  [4, "Every 4 days"],
  [7, "Every week"],
  [30, "Every month"],
] as const;

export function isBackupPath(path: string): boolean {
  return path === BACKUP_FOLDER || path.startsWith(`${BACKUP_FOLDER}/`);
}

export function validBackupInterval(value: unknown): number {
  return BACKUP_INTERVALS.find(([days]) => days === value)?.[0] ?? 0;
}

export function validBackupTimestamp(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= Date.now() ? value : 0;
}

export function nextBackupAt(lastBackupAt: number, intervalDays: number): number {
  if (lastBackupAt === 0) return 0;
  if (intervalDays !== 30) return lastBackupAt + intervalDays * 86_400_000;

  const next = new Date(lastBackupAt);
  const day = next.getDate();
  next.setDate(1);
  next.setMonth(next.getMonth() + 1);
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(day, lastDay));
  return next.getTime();
}

export async function createVaultBackup(
  adapter: DataAdapter,
  files: Pick<TFile, "path">[],
  kind: "scheduled" | "before-sync",
  shouldCancel: () => boolean,
  remoteFiles: FileEntry[] = [],
  readRemote?: (path: string) => Promise<ArrayBuffer>,
): Promise<string> {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const name = `${stamp}-${kind}-${crypto.randomUUID().slice(0, 8)}`;
  const destination = `${BACKUP_FOLDER}/${name}`;
  const staging = `${BACKUP_FOLDER}/.partial-${name}`;
  if (!(await adapter.exists(BACKUP_FOLDER))) await adapter.mkdir(BACKUP_FOLDER);
  await adapter.mkdir(staging);

  const createdFolders = new Set([staging]);
  const checkCancelled = () => {
    if (shouldCancel()) throw new Error("SYNC_CANCELLED");
  };

  const backupPath = async (group: "vault" | "remote", path: string) => {
    const parts = path.split("/");
    if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) {
      throw new Error("Cannot back up a file with an unsafe path.");
    }
    let folder = staging;
    for (const part of [group, ...parts.slice(0, -1)]) {
      folder += `/${part}`;
      if (!createdFolders.has(folder)) {
        if (!(await adapter.exists(folder))) await adapter.mkdir(folder);
        createdFolders.add(folder);
      }
    }
    const target = `${folder}/${parts[parts.length - 1]}`;
    if (await adapter.exists(target)) throw new Error("Two files map to the same backup path.");
    return target;
  };

  try {
    checkCancelled();
    const vaultSnapshot = `${staging}/vault`;
    await adapter.mkdir(vaultSnapshot);
    createdFolders.add(vaultSnapshot);
    for (const file of files) {
      checkCancelled();
      if (isBackupPath(file.path) || file.path.startsWith(".trash/")) continue;
      await adapter.copy(file.path, await backupPath("vault", file.path));
    }
    if (readRemote) {
      for (const file of remoteFiles) {
        checkCancelled();
        const target = await backupPath("remote", file.path);
        await adapter.writeBinary(target, await readRemote(file.path), { mtime: file.mtime });
      }
    }
    checkCancelled();
    await adapter.rename(staging, destination);
    return destination;
  } catch (error) {
    await adapter.rmdir(staging, true).catch((cleanupError) => console.error("Could not remove partial OCloudSync backup", cleanupError));
    throw error;
  }
}
