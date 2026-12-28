import type { StorageQuota } from "./types";

export function storageBytes(value: unknown): number | undefined {
  if (typeof value !== "number" && (typeof value !== "string" || !/^\d+$/.test(value.trim()))) return undefined;
  const bytes = Number(value);
  return Number.isFinite(bytes) && bytes >= 0 ? bytes : undefined;
}

export function quotaFromUsage(limit: unknown, used: unknown): StorageQuota {
  const total = storageBytes(limit);
  const bytesUsed = storageBytes(used);
  return { total, remaining: total === undefined || bytesUsed === undefined ? undefined : Math.max(0, total - bytesUsed) };
}

export function formatStorageBytes(bytes: number | undefined): string {
  if (bytes === undefined) return "Unavailable";
  const units = ["B", "KiB", "MiB", "GiB", "TiB", "PiB"];
  let unit = 0;
  while (bytes >= 1024 && unit < units.length - 1) {
    bytes /= 1024;
    unit++;
  }
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(bytes)} ${units[unit]}`;
}

export function formatShareOfFreeSpace(vault: number | undefined, free: number | undefined): string {
  if (vault === undefined || free === undefined) return "Unavailable";
  if (free === 0) return "No free space";
  const ratio = vault / free;
  if (ratio > 0 && ratio < 0.0001) return "<0.01%";
  return new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 2 }).format(ratio);
}
