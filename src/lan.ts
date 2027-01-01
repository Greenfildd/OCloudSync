import { LowBatteryError } from "./battery";
import type { FileEntry } from "./types";

export const LAN_LIMIT = 16 * 1024 * 1024;
const WIRE_LIMIT = 24 * 1024 * 1024;
export interface LanStore {
  pending?(): boolean;
  list(): Promise<FileEntry[]>;
  read(path: string, expected: FileEntry): Promise<ArrayBuffer>;
  write(path: string, data: ArrayBuffer, mtime: number, expected?: FileEntry): Promise<void>;
}
export function lanPath(path: string): boolean {
  return !!path && !path.includes("\\") && !path.includes(":") && !/[\x00-\x1f]/.test(path) &&
    path.split("/").every(part => !!part && part !== ".." && !part.startsWith("."));
}
function encode(data: ArrayBuffer): string {
  let text = "";
  const bytes = new Uint8Array(data);
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}
function decode(text: string): ArrayBuffer {
  return Uint8Array.from(atob(text), char => char.charCodeAt(0)).buffer;
}
type Direction = "request" | "response";
type LanPost = (address: string, body: ArrayBuffer) => Promise<{ status: number; arrayBuffer: ArrayBuffer }>;

async function pairingKey(secret: string) {
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function seal(value: unknown, key: CryptoKey, direction: Direction): Promise<ArrayBuffer> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const additionalData = new TextEncoder().encode(direction);
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData }, key,
    new TextEncoder().encode(JSON.stringify(value)));
  const packet = new Uint8Array(12 + encrypted.byteLength);
  packet.set(iv);
  packet.set(new Uint8Array(encrypted), 12);
  return packet.buffer;
}
async function open(data: ArrayBuffer, key: CryptoKey, direction: Direction): Promise<Record<string, unknown>> {
  if (data.byteLength < 28 || data.byteLength > WIRE_LIMIT) throw new Error("Invalid LAN packet.");
  const additionalData = new TextEncoder().encode(direction);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(0, 12), additionalData }, key, data.slice(12));
  const value: unknown = JSON.parse(new TextDecoder().decode(plain));
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid LAN message.");
  return value as Record<string, unknown>;
}
export class LanClient {
  private snapshot = new Map<string, FileEntry>();
  private key: Promise<CryptoKey>;
  constructor(private address: string, key: string, private post: LanPost) {
    if (!address) throw new Error("Enter the receiving computer address.");
    const url = new URL(address);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash ||
        !/^(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(url.hostname)) {
      throw new Error("Enter the computer's private IPv4 LAN address.");
    }
    if (key.length < 32) throw new Error("Copy the full pairing key from the receiving computer.");
    this.key = pairingKey(key);
    this.address = url.origin + "/ocloudsync";
  }
  private async request(action: string, fields: Record<string, unknown> = {}) {
    const id = crypto.randomUUID();
    const key = await this.key;
    const result = await this.post(this.address, await seal({ id, time: Date.now(), action, ...fields }, key, "request"));
    if (result.status !== 200) throw new Error(`LAN connection failed (HTTP ${result.status}). Check the host and pairing key.`);
    const value = await open(result.arrayBuffer, key, "response");
    if (value.id !== id) throw new Error("Invalid LAN response.");
    if (value.lowBattery === true) throw new LowBatteryError(true);
    if (typeof value.error === "string") throw new Error(value.error);
    return value;
  }
  async probe(timeout = 2500): Promise<{ pending: boolean } | undefined> {
    let cancelTimer: (() => void) | undefined;
    try {
      return await Promise.race([
        this.request("ping").then(reply => ({ pending: reply.pending === true })),
        new Promise<undefined>(resolve => {
          const timer = setTimeout(() => resolve(undefined), timeout);
          cancelTimer = () => clearTimeout(timer);
        }),
      ]);
    } catch {
      return undefined;
    } finally {
      cancelTimer?.();
    }
  }

  async list(): Promise<FileEntry[]> {
    const value = await this.request("list");
    if (!Array.isArray(value.files)) throw new Error("Invalid LAN file list.");
    const files = value.files as FileEntry[];
    if (files.some(file => !lanPath(file.path) || !Number.isFinite(file.mtime) || !Number.isFinite(file.size) || file.size < 0 || file.size > LAN_LIMIT)) {
      throw new Error("Invalid LAN file metadata.");
    }
    this.snapshot = new Map(files.map(file => [file.path, file]));
    return files;
  }
  async read(path: string): Promise<ArrayBuffer> {
    const value = await this.request("read", { path, expected: this.snapshot.get(path) });
    if (typeof value.data !== "string") throw new Error("Invalid LAN file.");
    const data = decode(value.data);
    if (data.byteLength !== this.snapshot.get(path)?.size) throw new Error("LAN file size changed.");
    return data;
  }
  async write(path: string, data: ArrayBuffer, mtime: number): Promise<void> {
    if (data.byteLength > LAN_LIMIT) throw new Error("LAN files must be at most 16 MiB.");
    await this.request("write", { path, data: encode(data), mtime, expected: this.snapshot.get(path) });
  }
}
export class LanServer {
  private generation = 0;
  private server?: import("node:http").Server;
  get running(): boolean { return !!this.server; }
  async start(key: string, store: LanStore, bind: "127.0.0.1" | "0.0.0.0" = "0.0.0.0", port = 0): Promise<number> {
    if (this.server) throw new Error("LAN receiver already running.");
    if (key.length < 32) throw new Error("Generate a pairing key first.");
    const { createServer } = require("node:http") as typeof import("node:http");
    const generation = ++this.generation;
    const session = await pairingKey(key);
    const seen = new Map<string, number>();
    let busy = false;
    const server = createServer(async (req, res) => {
      const peer = (req.socket.remoteAddress ?? "").replace(/^::ffff:/, "");
      if (!/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(peer) ||
          req.method !== "POST" || req.url !== "/ocloudsync" || busy) {
        res.writeHead(503).end(); return;
      }
      busy = true;
      try {
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > WIRE_LIMIT) throw new Error("LAN message too large.");
          chunks.push(chunk);
        }
        const packet = Uint8Array.from(Buffer.concat(chunks)).buffer;
        const value = await open(packet, session, "request");
        if (generation !== this.generation) throw new Error("Receiver stopped.");
        const now = Date.now();
        for (const [id, time] of seen) if (now - time > 120_000) seen.delete(id);
        if (typeof value.id !== "string" || typeof value.time !== "number" || Math.abs(now - value.time) > 60_000 || seen.has(value.id)) {
          throw new Error("Expired LAN request.");
        }
        seen.set(value.id, now);
        let result: Record<string, unknown>;
        try {
          if (value.action === "ping") result = { pending: store.pending?.() ?? false };
          else if (value.action === "list") result = { files: await store.list() };
          else {
            if (typeof value.path !== "string" || !lanPath(value.path)) throw new Error("Invalid vault path.");
            if (value.action === "read") result = { data: encode(await store.read(value.path, value.expected as FileEntry)) };
            else if (value.action === "write" && typeof value.data === "string" && typeof value.mtime === "number" &&
                Number.isFinite(value.mtime) && value.mtime > 0) {
              const data = decode(value.data);
              if (data.byteLength > LAN_LIMIT) throw new Error("LAN file too large.");
              await store.write(value.path, data, value.mtime, value.expected as FileEntry | undefined);
              result = {};
            } else throw new Error("Unsupported LAN action.");
          }
        } catch (error) {
          result = error instanceof LowBatteryError ? { lowBattery: true } :
            { error: error instanceof Error ? error.message : "LAN operation failed." };
        }
        const encrypted = await seal({ id: value.id, ...result }, session, "response");
        res.writeHead(200, { "Content-Type": "application/octet-stream" }).end(Buffer.from(encrypted));
      } catch {
        res.writeHead(400).end();
      } finally { busy = false; }
    });
    server.requestTimeout = 30_000;
    server.headersTimeout = 10_000;
    server.timeout = 30_000;
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(port, bind, () => { server.removeListener("error", reject); resolve(); });
    });
    if (generation !== this.generation) {
      server.close();
      throw new Error("LAN receiver startup cancelled.");
    }
    server.on("error", () => { if (this.server === server) this.stop(); });
    this.server = server;
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("No LAN port.");
    return address.port;
  }
  stop(): void {
    this.generation++;
    this.server?.close();
    this.server?.closeAllConnections?.();
    this.server = undefined;
  }
}
