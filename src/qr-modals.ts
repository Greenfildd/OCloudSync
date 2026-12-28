import { App, Modal } from "obsidian";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { SettingsQrReader } from "./qr-transfer";

export class ShowSettingsQrModal extends Modal {
  constructor(app: App, private readonly frames: string[]) {
    super(app);
  }

  onOpen(): void {
    this.setTitle("Transfer OCloudSync settings");
    const { contentEl } = this;
    contentEl.createEl("p", { text: "On the phone, open OCloudSync → Export → Scan QR code. These codes contain your cloud credentials and encryption password. Keep them private." });
    const canvas = contentEl.createEl("canvas", { cls: "ocs-transfer-qr", attr: { role: "img", "aria-label": "Settings transfer QR code" } });
    const status = contentEl.createEl("p", { cls: "ocs-qr-status", attr: { role: "status" } });
    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    let index = 0;
    const render = () => {
      previous.disabled = index === 0;
      next.disabled = index === this.frames.length - 1;
      status.textContent = this.frames.length > 1 ? `QR code ${index + 1} of ${this.frames.length}` : "";
      void QRCode.toCanvas(canvas, this.frames[index], { errorCorrectionLevel: "M", scale: 6 }).catch(() => {
        status.textContent = "Could not display the QR code. Use the JSON export instead.";
      });
    };
    const previous = buttons.createEl("button", { text: "Previous" });
    const next = buttons.createEl("button", { text: "Next", cls: "mod-cta" });
    const close = buttons.createEl("button", { text: "Close" });
    previous.onclick = () => { index--; render(); };
    next.onclick = () => { index++; render(); };
    close.onclick = () => this.close();
    if (this.frames.length === 1) {
      previous.hidden = true;
      next.hidden = true;
    }
    render();
  }

  onClose(): void {
    this.frames.length = 0;
    this.contentEl.empty();
  }
}

export class ScanSettingsQrModal extends Modal {
  private readonly reader = new SettingsQrReader();
  private stream?: MediaStream;
  private timer?: number;
  private closed = false;
  private lastFrame?: string;

  constructor(app: App, private readonly onSettings: (settings: string) => void) {
    super(app);
  }

  onOpen(): void {
    this.setTitle("Scan OCloudSync settings");
    const { contentEl } = this;
    const status = contentEl.createEl("p", { text: "Scan the QR code shown on the other device.", attr: { role: "status" } });
    const video = contentEl.createEl("video", { cls: "ocs-qr-video", attr: { playsinline: "", "aria-label": "Camera preview" } });
    video.muted = true;
    video.hidden = true;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    const start = buttons.createEl("button", { text: "Start camera", cls: "mod-cta" });
    const photo = buttons.createEl("button", { text: "Scan photo" });
    const input = contentEl.createEl("input", { cls: "ocs-hidden-file-input", attr: { type: "file", accept: "image/*" } });
    photo.onclick = () => input.click();

    const scan = (source: HTMLVideoElement | HTMLImageElement, width: number, height: number, maxSide: number) => {
      if (!context || !width || !height || this.closed) return false;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(pixels.data, pixels.width, pixels.height, { inversionAttempts: "dontInvert" });
      if (!code) return false;
      if (code.data === this.lastFrame) return true;
      this.lastFrame = code.data;
      try {
        const result = this.reader.accept(code.data);
        if (result.settings !== undefined) {
          this.close();
          this.onSettings(result.settings);
        } else {
          status.textContent = `Scanned ${result.received} of ${result.total}. Show the next code on the other device.`;
        }
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : "Could not read the settings code.";
      }
      return true;
    };

    start.onclick = async () => {
      start.disabled = true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" } } });
        if (this.closed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        this.stream = stream;
        video.srcObject = stream;
        video.hidden = false;
        await video.play();
        if (this.closed) return;
        this.timer = window.setInterval(() => {
          if (video.readyState >= 2) scan(video, video.videoWidth, video.videoHeight, 1000);
        }, 220);
      } catch {
        this.stopCamera();
        video.srcObject = null;
        video.hidden = true;
        start.disabled = false;
        if (!this.closed) status.textContent = "Camera unavailable. Allow camera access or choose a photo of the QR code.";
      }
    };

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        this.lastFrame = undefined;
        if (!scan(image, image.naturalWidth, image.naturalHeight, 1600) && !this.closed) {
          status.textContent = "No QR code found. Try a clear photo with the whole code visible.";
        }
      } catch {
        if (!this.closed) status.textContent = "Could not read the selected photo.";
      } finally {
        URL.revokeObjectURL(url);
        input.value = "";
      }
    };
  }

  private stopCamera(): void {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
  }

  onClose(): void {
    this.closed = true;
    this.reader.clear();
    this.lastFrame = undefined;
    this.stopCamera();
    const video = this.contentEl.querySelector("video");
    if (video) video.srcObject = null;
    this.contentEl.empty();
  }
}
