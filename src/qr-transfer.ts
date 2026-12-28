import { deflateSync, Inflate } from "fflate";

export const MAX_SETTINGS_BYTES = 2 * 1024 * 1024;
const PART_LENGTH = 1150;
const MAX_PARTS = 128;
const FRAME = /^OCS1:([a-f0-9-]{36}):([1-9]\d{0,2}):([1-9]\d{0,2}):([A-Za-z0-9_-]+)$/;

function encodeBytes(bytes: Uint8Array): string {
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
  }
  return btoa(chunks.join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeSettings(encoded: string): string {
  const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
  const compressed = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunks: string[] = [];
  let decodedBytes = 0;
  const inflate = new Inflate((bytes, final) => {
    decodedBytes += bytes.length;
    if (decodedBytes > MAX_SETTINGS_BYTES) throw new Error("The QR settings export is too large.");
    chunks.push(decoder.decode(bytes, { stream: !final }));
  });
  for (let offset = 0; offset < compressed.length; offset += 256) {
    inflate.push(compressed.subarray(offset, offset + 256), offset + 256 >= compressed.length);
  }
  return chunks.join("");
}

export function makeSettingsQrFrames(settings: string, transferId = crypto.randomUUID()): string[] {
  const bytes = new TextEncoder().encode(settings);
  if (bytes.length > MAX_SETTINGS_BYTES) throw new Error("The settings export is too large.");
  const encoded = encodeBytes(deflateSync(bytes));
  const total = Math.ceil(encoded.length / PART_LENGTH);
  if (total > MAX_PARTS) throw new Error("These settings are too large for QR transfer. Use the JSON export instead.");
  return Array.from({ length: total }, (_, index) =>
    `OCS1:${transferId}:${index + 1}:${total}:${encoded.slice(index * PART_LENGTH, (index + 1) * PART_LENGTH)}`);
}

export class SettingsQrReader {
  private transferId?: string;
  private total = 0;
  private readonly parts = new Map<number, string>();

  clear(): void {
    this.transferId = undefined;
    this.total = 0;
    this.parts.clear();
  }

  accept(frame: string): { received: number; total: number; settings?: string } {
    if (frame.length > PART_LENGTH + 54) throw new Error("This QR code is too large.");
    const match = FRAME.exec(frame);
    if (!match) throw new Error("This QR code is not an OCloudSync settings export.");
    const [, transferId, indexText, totalText, data] = match;
    const index = Number(indexText);
    const total = Number(totalText);
    if (total > MAX_PARTS || index > total || data.length > PART_LENGTH) {
      throw new Error("This QR code has an invalid part number or size.");
    }
    if (this.transferId && (this.transferId !== transferId || this.total !== total)) {
      throw new Error("This QR code belongs to another export. Close the scanner to start over.");
    }
    if (this.parts.has(index) && this.parts.get(index) !== data) {
      throw new Error("This QR code conflicts with a part already scanned. Close the scanner to start over.");
    }

    this.transferId = transferId;
    this.total = total;
    this.parts.set(index, data);
    if (this.parts.size < total) return { received: this.parts.size, total };

    const encoded = Array.from({ length: total }, (_, offset) => this.parts.get(offset + 1)).join("");
    return { received: total, total, settings: decodeSettings(encoded) };
  }
}
