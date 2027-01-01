import { requestUrl } from "obsidian";

export interface SyncthingConnection {
  address: string;
  folderId: string;
  apiKey: string;
}

export const DEFAULT_SYNCTHING_CONNECTION: SyncthingConnection = {
  address: "http://127.0.0.1:8384",
  folderId: "",
  apiKey: "",
};

export class SyncthingUnavailable extends Error {}

export class SyncthingClient {
  private readonly base: URL;
  private readonly folderId: string;
  private readonly apiKey: string;

  constructor(connection: SyncthingConnection) {
    this.folderId = connection.folderId.trim();
    this.apiKey = connection.apiKey.trim();
    if (!this.folderId || !this.apiKey) throw new Error("Enter the Syncthing folder ID and API key.");
    if (this.folderId === "." || this.folderId === "..") throw new Error("Enter a valid Syncthing folder ID.");

    try {
      this.base = new URL(connection.address.trim());
    } catch {
      throw new Error("Enter a valid Syncthing Web GUI address.");
    }
    const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(this.base.hostname);
    if (this.base.protocol !== "https:" && !(loopback && this.base.protocol === "http:")) {
      throw new Error("Use HTTPS for Syncthing on another device. HTTP is allowed on localhost.");
    }
    if (this.base.username || this.base.password || this.base.search || this.base.hash) {
      throw new Error("Use the Syncthing GUI base address without credentials, query, or fragment.");
    }
    this.base.pathname = this.base.pathname.replace(/\/+$/, "") + "/";
  }

  private async request(method: "GET" | "POST", endpoint: URL) {
    const response = await requestUrl({
      url: endpoint.href,
      method,
      headers: { "X-API-Key": this.apiKey },
      throw: false,
    }).catch(() => {
      throw new SyncthingUnavailable("Cannot reach the Syncthing Web GUI. Check its address and TLS certificate.");
    });
    if (response.status === 401 || response.status === 403) {
      throw new Error("Syncthing rejected the request. Check the API key and GUI access.");
    }
    if (response.status === 404) throw new Error("Check the Syncthing GUI address and folder ID.");
    if (response.status === 429 || [502, 503, 504].includes(response.status)) {
      throw new SyncthingUnavailable(`Syncthing temporarily unavailable (HTTP ${response.status}).`);
    }
    if (response.status !== 200 || /text\/html/i.test(Object.entries(response.headers).find(([name]) => name.toLowerCase() === "content-type")?.[1] ?? "")) {
      throw new Error(`Syncthing returned an unexpected response (HTTP ${response.status}). Check the GUI and folder status.`);
    }
    return response;
  }

  async checkFolder(): Promise<string> {
    const url = new URL(`rest/config/folders/${encodeURIComponent(this.folderId)}`, this.base);
    const response = await this.request("GET", url);
    let folder: unknown;
    try {
      folder = response.json;
    } catch {
      throw new Error("Syncthing returned invalid folder information. Check the GUI address.");
    }
    if (typeof folder !== "object" || folder === null || !("id" in folder) || folder.id !== this.folderId ||
        !("path" in folder) || typeof folder.path !== "string" || !folder.path) {
      throw new Error("Syncthing did not return the configured folder. Check the folder ID.");
    }
    if ("paused" in folder && folder.paused === true) throw new Error("Resume this folder in Syncthing first.");
    return folder.path;
  }

  async scan(): Promise<void> {
    const url = new URL("rest/db/scan", this.base);
    url.searchParams.set("folder", this.folderId);
    const response = await this.request("POST", url);
    if (response.text.trim()) throw new Error("Unexpected scan response. Check the Syncthing GUI address.");
  }
}
