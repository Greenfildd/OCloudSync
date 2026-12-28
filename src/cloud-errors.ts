export class CloudStorageFullError extends Error {
  constructor() {
    super("Cloud storage is full. Free up space or choose another cloud provider, then run Sync now.");
  }
}

export function isStorageCapacityError(status: number, details = ""): boolean {
  if (status === 507) return true;
  if (status === 429) return false;
  return /(?:storageQuotaExceeded|quotaLimitReached|storage_limit_exceeded|insufficient_space|insufficient[ _-]storage|(?:disk|storage)[ _-]quota[ _-]exceeded|account storage limit reached|repository storage limit reached|no space left on device)/i.test(details);
}

export function checkStorageCapacity(status: number, details?: string): void {
  if (isStorageCapacityError(status, details)) throw new CloudStorageFullError();
}

export function networkIsOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function isTransientNetworkError(error: unknown): boolean {
  const details = (value: unknown) => {
    if (!value || typeof value !== "object") return String(value);
    const { message, code, status } = value as { message?: unknown; code?: unknown; status?: unknown };
    return [message, code, typeof status === "number" ? `HTTP ${status}` : ""].join(" ");
  };
  const cause = error && typeof error === "object" ? (error as { cause?: unknown }).cause : undefined;
  return /(?:\bHTTP (?:408|423|429|502|503|504)\b|\b(?:EAI_AGAIN|ENOTFOUND|ENETUNREACH|ENETDOWN|EHOSTUNREACH|ECONNRESET|ECONNREFUSED|ETIMEDOUT)\b|ERR_(?:INTERNET_DISCONNECTED|NETWORK_CHANGED|NETWORK_IO_SUSPENDED|NAME_NOT_RESOLVED|CONNECTION_(?:RESET|REFUSED|CLOSED|TIMED_OUT)|ADDRESS_UNREACHABLE|TIMED_OUT)\b|failed to fetch|fetch failed|network\s*error|could not resolve host|failed to connect|connection (?:timed out|reset|refused)|socket hang up)/i
    .test(`${details(error)} ${details(cause)}`);
}
