import { PackView } from "./pack-view";
import { PACK_PATH, syncPack } from "./pack-sync";
import { BATTERY_THRESHOLDS, batteryIsLow, LowBatteryError, readBatteryStatus, type BatteryStatus } from "./battery";
import { LanClient, LanServer, LAN_LIMIT, lanPath } from "./lan";
import { ENGINE_SETUP, EngineRunner, type EngineKind } from "./external-engines";
import { isNamedS3Provider, NAMED_S3_SETUP } from "./named-s3";
import { NAMED_S3_PROVIDERS, type NamedS3Provider, type S3Connection } from "./types";
import { highlightUnlabeledCode } from "./code-highlighting";
import { guardRemoteMutations, RemoteRevisionChanged } from "./revision-guard";
import { DIRECTORY, discoverLegacyVault, discoverVault, registerVault } from "./vault-discovery";
import { DistributedProvider } from "./distributed-provider";
import {
  requestUrl,
  Notice,
  MarkdownView,
  Modal,
  Plugin,
  PluginSettingTab,
  Platform,
  Setting,
  TFile,
  FileSystemAdapter,
} from "obsidian";
import { DropboxRevisionChanged, connectBox, connectDropbox, connectGoogleDrive, connectOneDrive, createProvider } from "./providers";
import { CloudStorageFullError, internetConnection, internetIsWeak, isTransientNetworkError, networkIsOffline, WeakInternetError } from "./cloud-errors";
import { GitHubGitCache, GitHubGitProvider } from "./github-git";
import { GitBranchChangedError, GitHubMobileGitProvider } from "./github";
import { LocalEditDuringSync, sameSignature, shouldPropagateDeletion, synchronize, type LocalFile } from "./sync";
import { decryptFile, decryptPath, encryptFileWithMethod, encryptPath, exceedsEncryptedFolderNameLimit } from "./encryption";
import { createCrdtSeed, mergeCrdtText } from "./crdt";
import { BACKUP_FOLDER, BACKUP_INTERVALS, createVaultBackup, isBackupPath, nextBackupAt, validBackupInterval, validBackupTimestamp } from "./backup";
import { ScanSettingsQrModal, ShowSettingsQrModal } from "./qr-modals";
import { isNamedWebDavProvider, NAMED_WEBDAV_SETUP } from "./named-webdav";
import { PROVIDER_SETUP } from "./provider-setup";
import { makeSettingsQrFrames, MAX_SETTINGS_BYTES } from "./qr-transfer";
import { formatShareOfFreeSpace, formatStorageBytes } from "./storage-usage";
import { DEFAULT_SYNCTHING_CONNECTION, SyncthingClient, SyncthingUnavailable, type SyncthingConnection } from "./syncthing";
import { DEFAULT_SETTINGS, NAMED_WEBDAV_PROVIDERS, PROVIDER_KINDS, type NamedWebDavProvider, type CloudProvider, type EncryptionMethod, type PluginSettings, type ProviderKind, type StorageQuota } from "./types";

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

const PACK_LIMITS = {
  packSizeKiB: { label: "Package size limit", unit: " KiB", min: 16, max: 4096 },
  packEditsPerFile: { label: "Changes per file", unit: "", min: 1, max: 1000 },
  packIntervalMinutes: { label: "PackSync timer", unit: " min", min: 1, max: 1440 },
} as const;

type PackLimit = keyof typeof PACK_LIMITS;

function validPackLimit(key: PackLimit, value: unknown): number {
  const { min, max } = PACK_LIMITS[key];
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max
    ? value : DEFAULT_SETTINGS[key];
}

const MAX_PATH_SEGMENT_BYTES = 100;
const MAX_NOTE_EDIT_IDLE_SECONDS = 15;
const BACKUP_RETRY_DELAY = 10 * 60_000;
const LARGE_SYNC_FILE_COUNT = 20;
const LARGE_SYNC_DELETION_COUNT = 5;
const utf8Encoder = new TextEncoder();
const SYNCTHING_CONNECTION_KEY = "ocloudsync:syncthing-connection";

function pathHasOverlongSegment(path: string): boolean {
  return path.split("/").some((segment) => utf8Encoder.encode(segment).byteLength > MAX_PATH_SEGMENT_BYTES);
}

function validEncryptedFolderNameLimit(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function vaultFolderExceedsEncryptionLimit(path: string, method: EncryptionMethod, limit: number): boolean {
  if (path.startsWith(".ocs-system/") || path.startsWith(".my-cloud-sync-crdt/")) return false;
  return exceedsEncryptedFolderNameLimit(path, method, limit);
}

function isValidNoteEditIdleSeconds(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_NOTE_EDIT_IDLE_SECONDS;
}

function validDeletionThreshold(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : DEFAULT_SETTINGS.deletionConfirmationThreshold;
}

function parsePluginIds(value: string): Set<string> {
  return new Set(value.toLowerCase().split(/[\s,]+/).filter(Boolean));
}

function readSettingsExport(content: string): Record<string, unknown> {
  const payload = JSON.parse(content) as { format?: unknown; formatVersion?: unknown; settings?: unknown };
  if (payload?.format !== "OCloudSync settings" || payload.formatVersion !== 1) {
    throw new Error("This is not a supported OCloudSync settings export.");
  }
  if (!payload.settings || typeof payload.settings !== "object" || Array.isArray(payload.settings)) {
    throw new Error("The export does not contain a valid settings object.");
  }
  return payload.settings as Record<string, unknown>;
}

interface RemoteStorageUsage {
  quota?: StorageQuota;
  status?: string;
}

class ProviderSyncError extends Error {
  readonly storageFull: boolean;
  readonly transient: boolean;

  constructor(error: unknown) {
    super(error instanceof Error ? error.message : String(error));
    this.storageFull = error instanceof CloudStorageFullError;
    this.transient = !this.storageFull && (networkIsOffline() || isTransientNetworkError(error));
  }
}

function trackProviderErrors(provider: CloudProvider, checkConnection: () => void = () => {}): CloudProvider {
  const request = async <T>(operation: () => Promise<T>): Promise<T> => {
    checkConnection();
    try {
      if (networkIsOffline()) throw new Error("Network error: offline.");
      return await operation();
    } catch (error) {
      if (error instanceof GitBranchChangedError || error instanceof DropboxRevisionChanged || error instanceof RemoteRevisionChanged) throw error;
      throw new ProviderSyncError(error);
    }
  };

  return {
    list: (create) => request(() => provider.list(create)),
    read: (path) => request(() => provider.read(path)),
    write: (path, data, mtime) => request(() => provider.write(path, data, mtime)),
    delete: (path) => request(() => provider.delete(path)),
    commit: provider.commit ? () => request(() => provider.commit!()) : undefined,
  };
}

export default class MyCloudSyncPlugin extends Plugin {
  settings!: PluginSettings;
  readonly lanServer = new LanServer();
  readonly engineRunner = new EngineRunner();
  lanPort = 0;

  deviceOptions(): Record<string, string> {
    const key = "ocloudsync:local-transports:" + this.settings.deviceId;
    try {
      return JSON.parse(window.localStorage.getItem(key) ?? "{}") as Record<string, string>;
    } catch { return {}; }
  }

  saveDeviceOption(key: string, value: string): void {
    window.localStorage.setItem("ocloudsync:local-transports:" + this.settings.deviceId, JSON.stringify({ ...this.deviceOptions(), [key]: value }));
  }

  private lanAllowed(path: string, size: number): boolean {
    const config = this.app.vault.configDir.toLowerCase();
    return lanPath(path) && size <= LAN_LIMIT && this.shouldSync(path, size) &&
      path.toLowerCase() !== config && !path.toLowerCase().startsWith(config + "/");
  }

  private async lanFiles() {
    return (await this.getLocalFiles()).filter(file => this.lanAllowed(file.path, file.size));
  }

  get hybridEnabled(): boolean {
    return this.settings.syncMode === "cloud" && this.settings.hybridSync;
  }

  private pendingLanRequest?: (accepted: boolean) => void;
  private pollingLan = false;
  private receivingUntil = 0;

  private lanClient(): LanClient {
    const options = this.deviceOptions();
    return new LanClient(options.lanAddress?.trim() ?? "", options.lanKey?.trim() ?? "", (url, body) =>
      requestUrl({ url, body, method: "POST", contentType: "application/octet-stream", throw: false }));
  }

  private async pollReceiver(): Promise<void> {
    if (!this.hybridEnabled || this.lanServer.running || this.isSyncing || this.pollingLan || this.unloading || this.batteryPauseActive) return;
    const options = this.deviceOptions();
    if (!options.lanAddress || !options.lanKey) return;
    this.pollingLan = true;
    try {
      const status = await this.lanClient().probe();
      if (status?.pending && this.hybridEnabled && !this.isSyncing && !this.lanServer.running && !this.unloading) {
        await this.syncNow(false, !!this.networkRetry, true);
      }
    } catch { /* Partial address or key while editing settings. */ }
    finally { this.pollingLan = false; }
  }

  private requestLanSync(): Promise<boolean> {
    return new Promise(resolve => {
      const timer = window.setTimeout(() => this.pendingLanRequest?.(false), 5500);
      this.pendingLanRequest = accepted => {
        window.clearTimeout(timer);
        this.pendingLanRequest = undefined;
        resolve(accepted);
      };
    });
  }

  stopReceiver(): void {
    this.pendingLanRequest?.(false);
    this.lanServer.stop();
    this.receivingUntil = 0;
    this.saveDeviceOption("resumeHybrid", "no");
  }

  async startLanReceiver(): Promise<void> {
    if (Platform.isMobile) throw new Error("Start the LAN receiver on a computer. Mobile devices can connect to it.");
    if ((this.settings.syncMode !== "lan" && !this.hybridEnabled) || this.isSyncing) throw new Error("Select LAN mode and finish the current sync first.");
    let key = this.deviceOptions().lanHostKey;
    if (!key) {
      key = crypto.randomUUID() + crypto.randomUUID();
      this.saveDeviceOption("lanHostKey", key);
    }
    const files = () => this.lanFiles();
    const preferredPort = this.hybridEnabled ? Number(this.deviceOptions().hybridPort) || 0 : 0;
    const receiving = () => {
      this.checkBattery();
      if (!this.hybridEnabled) return;
      if (this.encryptionConversionInProgress || (this.isSyncing && !this.pendingLanRequest)) throw new Error("Receiver is syncing. Retry shortly.");
      this.receivingUntil = Date.now() + 12000;
      this.pendingLanRequest?.(true);
    };
    this.lanPort = await this.lanServer.start(key, {
      pending: () => {
        if (!this.pendingLanRequest) return false;
        receiving();
        return true;
      },
      list: async () => {
        if (this.settings.lowBatteryThreshold) await this.loadBatteryStatus();
        receiving();
        return files();
      },
      read: async (path, expected) => {
        if (this.settings.lowBatteryThreshold) await this.loadBatteryStatus();
        receiving();
        const check = () => {
          const file = this.app.vault.getAbstractFileByPath(path);
          if (!expected || !(file instanceof TFile) || !sameSignature(file.stat, expected) ||
              !this.lanAllowed(path, file.stat.size) || this.notesAwaitingSave.has(path)) {
            throw new Error("File changed or unavailable. Sync again.");
          }
        };
        check();
        const data = await this.readLocal(path);
        check();
        return data;
      },
      write: async (path, data, mtime, expected) => {
        if (this.settings.lowBatteryThreshold) await this.loadBatteryStatus();
        receiving();
        if (this.isSyncing || this.editingDelay > 0) throw new Error("Receiving device is busy or editing a note. Retry after editing.");
        const check = () => {
          this.checkBattery();
          if (!this.lanAllowed(path, data.byteLength) || !this.lanServer.running || (this.settings.syncMode !== "lan" && !this.hybridEnabled) || this.notesAwaitingSave.has(path) || this.editingDelay > 0) {
            throw new Error("Receiver stopped or editing a note.");
          }
          const current = this.app.vault.getAbstractFileByPath(path);
          if (expected ? !(current instanceof TFile) || !sameSignature(current.stat, expected) : current !== null) {
            throw new Error("File changed on the receiving device. Sync again.");
          }
        };
        check();
        if (expected) await createVaultBackup(this.app.vault.adapter, [{ path }], "before-sync", () => this.unloading);
        await this.applySyncChange(path, () => this.writeLocal(path, data, check, mtime));
      },
    }, "0.0.0.0", preferredPort);
    if (this.hybridEnabled) {
      this.saveDeviceOption("hybridPort", String(this.lanPort));
      this.saveDeviceOption("resumeHybrid", "yes");
    }
  }

  private async syncLan(quiet: boolean, client = this.lanClient()): Promise<void> {
    if (this.lanServer.running) throw new Error("Start synchronization on the connecting device.");
    const list = () => this.lanFiles();
    const local = await list();
    const expected = new Map(local.map(file => [file.path, file]));
    const check = (path: string) => {
      this.checkBattery();
      const current = this.app.vault.getAbstractFileByPath(path);
      const old = expected.get(path);
      if (this.editedDuringSync.has(path) || this.notesAwaitingSave.has(path) ||
          (old ? !(current instanceof TFile) || !sameSignature(current.stat, old) : current !== null)) throw new LocalEditDuringSync(path);
    };
    const remote = (await client.list()).filter(file => this.lanAllowed(file.path, file.size));
    const remoteByPath = new Map(remote.map(file => [file.path, file]));
    const result = await synchronize(local, remote, {},
      path => { this.checkBattery(); return client.read(path); },
      async path => { check(path); const data = await this.readLocal(path); check(path); return data; },
      async (path, data, mtime) => { check(path); await client.write(path, data, mtime); },
      async (path, data) => {
        check(path);
        if (expected.has(path)) await createVaultBackup(this.app.vault.adapter, [{ path }], "before-sync", () => this.cancelSyncRequested);
        await this.applySyncChange(path, () => this.writeLocal(path, data, () => check(path), remoteByPath.get(path)?.mtime));
      },
      async () => ({ localFiles: await list(), remoteFiles: await client.list() }),
      "keep-newer",
      undefined, undefined, false, () => {
        if (this.cancelSyncRequested) return true;
        this.checkBattery();
        return false;
      }, 1,
      path => this.editedDuringSync.has(path) || this.notesAwaitingSave.has(path));
    const summary = `LAN sync complete: ${result.uploaded} uploaded, ${result.downloaded} downloaded, ${result.conflicts.length} conflicts.`;
    if (quiet) this.addLog(summary); else this.notify(summary);
  }

  private async syncExternal(quiet: boolean): Promise<void> {
    if (Platform.isMobile || !(this.app.vault.adapter instanceof FileSystemAdapter)) throw new Error("External engines require desktop Obsidian.");
    const options = this.deviceOptions();
    const kind = (options.engine || "mutagen") as EngineKind;
    if (!(Object.prototype.hasOwnProperty.call(ENGINE_SETUP, kind))) throw new Error("Select and configure an external engine.");
    this.addLog(`Starting ${ENGINE_SETUP[kind].name}.`);
    await this.engineRunner.run(kind, options.executable ?? "", options.profile ?? "", this.app.vault.adapter.getBasePath(),
      message => this.addLog(message, "WARN"), () => this.checkBattery());
    const summary = `${ENGINE_SETUP[kind].name} finished. See its log for file details.`;
    if (quiet) this.addLog(summary); else this.notify(summary);
  }

  private isSyncing = false;
  private isChangingEncryption = false;
  private storageUsageRequest?: { provider: ProviderKind; folder: string; task: Promise<RemoteStorageUsage> };
  private settingsTab?: MyCloudSyncSettingTab;
  private readonly githubGitCache = new GitHubGitCache();
  private settingsQrModal?: Modal;
  private syncConfirmation?: ConfirmModal;
  private syncToggleButton?: {
    setButtonText: (text: string) => unknown;
    setCta: () => unknown;
    removeCta: () => unknown;
  };
  private cancelSyncRequested = false;
  private syncPending = false;
  private activeSync?: Promise<void>;
  private quitSync?: Promise<void>;
  private quitting = false;
  private networkRetry?: { manual: boolean; quiet: boolean; failures: number; lowBattery?: boolean };
  private battery?: BatteryStatus;
  private batteryStatus?: Promise<void>;
  private networkRetryTimer: number | null = null;
  private readonly editedDuringSync = new Set<string>();
  private readonly notesAwaitingSave = new Set<string>();
  private readonly queuedNoteUploads = new Set<string>();
  private readonly applyingMarkdown = new Map<string, string>();
  private readonly applyingSyncPaths = new Set<string>();
  private syncDebounceId: number | null = null;
  private lastNoteEditAt?: number;
  private editingRetry?: { manual: boolean; resumingNetworkRetry: boolean; quiet: boolean };
  private editingRetryTimer: number | null = null;
  private packTimer?: number;
  private disablePackTimer?: number;
  private packPollRunning = false;
  private checkPackState = false;
  private packPollTimer?: number;
  private unchangedPolls = 0;
  private incomingPack?: ArrayBuffer;
  private lastPack?: {
    path: string;
    bytes: ArrayBuffer;
    folder: string;
    provider: ProviderKind;
    paths: string[];
    bases: Map<string, ArrayBuffer>;
  };
  private nextFullSync = 0;
  private packDue = false;
  private scheduledSyncId: number | null = null;
  private scheduledBackup?: Promise<void>;
  private backupRetryAt = 0;
  private unloading = false;
  private logPersistTimeout: number | null = null;
  private logTextArea?: HTMLTextAreaElement;

  async onload(): Promise<void> {
    this.registerMarkdownPostProcessor(highlightUnlabeledCode);
    const stored: unknown = await this.loadData();
    const saved =
      stored && typeof stored === "object"
        ? (stored as Partial<PluginSettings>)
        : {};
    this.settings = {
      ...DEFAULT_SETTINGS,
      ...saved,
      packSizeKiB: validPackLimit("packSizeKiB", saved.packSizeKiB),
      packEditsPerFile: validPackLimit("packEditsPerFile", saved.packEditsPerFile),
      packIntervalMinutes: validPackLimit("packIntervalMinutes", saved.packIntervalMinutes),
      syncMode: ["syncthing", "lan", "external"].includes(saved.syncMode ?? "") ? saved.syncMode! : "cloud",
      remoteFolder:
        typeof saved.remoteFolder === "string"
          ? saved.remoteFolder
          : `Obsidian/${this.app.vault.getName()}`,
      baseline:
        saved.baseline && typeof saved.baseline === "object"
          ? saved.baseline
          : {},
      githubSyncMode: saved.githubSyncMode === "git" ? "git" : "api",
      syncOnSave: saved.syncOnSave !== false,
      syncOnQuit: saved.syncOnQuit !== false,
      noteEditIdleSeconds: isValidNoteEditIdleSeconds(saved.noteEditIdleSeconds) ? saved.noteEditIdleSeconds : DEFAULT_SETTINGS.noteEditIdleSeconds,
      showStorageUsage: saved.showStorageUsage === true,
      autoConnectVault: saved.autoConnectVault === true,
      autoProviderFailover: saved.autoProviderFailover === true,
      scheduledSync: saved.scheduledSync === true,
      scheduledSyncMinutes: this.validInterval(saved.scheduledSyncMinutes),
      backupIntervalDays: validBackupInterval(saved.backupIntervalDays),
      backupBeforeLargeSync: saved.backupBeforeLargeSync === true,
      lastScheduledBackupAt: validBackupTimestamp(saved.lastScheduledBackupAt),
      maxFileSizeMb: this.validMaxSize(saved.maxFileSizeMb),
      ignorePatterns: typeof saved.ignorePatterns === "string" ? saved.ignorePatterns : "",
      includeUnderscorePaths: saved.includeUnderscorePaths === true,
      syncConfigFolder: saved.syncConfigFolder === true,
      syncBookmarks: saved.syncBookmarks === true,
      syncPlugins: saved.syncPlugins === true,
      syncPluginSettings: saved.syncPluginSettings === true,
      excludedPluginIds: typeof saved.excludedPluginIds === "string" ? saved.excludedPluginIds : "",
      conflictAction: saved.conflictAction === "keep-newer-local-tie" || saved.conflictAction === "keep-larger" || saved.conflictAction === "keep-both" || saved.conflictAction === "merge-markdown" || saved.conflictAction === "crdt" || saved.conflictAction === "prefer-local" ? saved.conflictAction : "keep-newer",
      pendingLocalFiles: saved.pendingLocalFiles ?? {},
      deviceId: typeof saved.deviceId === "string" && saved.deviceId ? saved.deviceId : crypto.randomUUID(),
      oneDriveFullAccess: saved.oneDriveFullAccess === true,
      encryptionMigrationPending: saved.encryptionMigrationPending === true,
      encryptionPassword: typeof saved.encryptionPassword === "string" ? saved.encryptionPassword : "",
      encryptionMethod: saved.encryptionMethod === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm",
      encryptedFolderNameLimit: validEncryptedFolderNameLimit(saved.encryptedFolderNameLimit),
      encryptionMethodTarget: saved.encryptionMethodTarget === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm",
      syncDeletions: saved.syncDeletions !== false,
      confirmMassDeletions: saved.confirmMassDeletions === true,
      deletionConfirmationThreshold: validDeletionThreshold(saved.deletionConfirmationThreshold),
      syncDeleteLocation: saved.syncDeleteLocation === "system" ? "system" : "obsidian",
      syncConcurrency: this.validConcurrency(saved.syncConcurrency, Platform.isMobile ? 2 : 5),
      syncRecoveryPending: saved.syncRecoveryPending === true,
      ribbonAction: saved.ribbonAction === "settings" ? "settings" : "sync",
      logText: typeof saved.logText === "string" ? saved.logText.split("\n").slice(-500).join("\n") : "",
    };

    this.addCommand({
      id: "sync-now",
      name: "Sync now",
      callback: () => this.syncNow(true),
    });
    this.addCommand({
      id: "toggle-auto-sync",
      name: "Toggle automatic sync",
      callback: async () => {
        const enabled = !this.settings.autoSync;
        try {
          await this.setAutoSync(enabled);
          this.notify(enabled ? "Automatic sync enabled." : "Automatic sync disabled.");
        } catch {
          this.notify("Could not save the automatic sync setting.", "ERROR");
        }
      },
    });
    this.addCommand({ id: "cancel-sync", name: "Cancel sync", callback: () => this.cancelSync() });
    this.addCommand({ id: "emergency-stop-sync", name: "Emergency stop sync", callback: () => this.cancelSync() });
    this.addRibbonIcon("cloud", "OCloudSync", () => {
      if (this.settings.ribbonAction === "settings") this.openPluginSettings();
      else void this.syncNow(true);
    });
    this.settingsTab = new MyCloudSyncSettingTab(this.app, this);
    this.addSettingTab(this.settingsTab);
    this.registerEvent(this.app.workspace.on("editor-change", (editor, info) => {
      const file = info.file;
      if (!file || file.extension.toLowerCase() !== "md") return;
      const appliedText = this.applyingMarkdown.get(file.path);
      if (appliedText !== undefined && appliedText === editor.getValue()) return;
      this.lastNoteEditAt = Date.now();
      this.scheduleEditingRetry();
      if (this.settings.syncMode === "syncthing" || !this.isSyncing || !this.shouldSync(file.path, file.stat.size)) return;
      this.notesAwaitingSave.add(file.path);
      this.editedDuringSync.add(file.path);
    }));
    this.registerEvent(this.app.vault.on("create", (file) => this.onVaultChange(file.path)));
    this.registerEvent(this.app.vault.on("modify", (file) => {
      if (file instanceof TFile && (this.settings.syncMode === "syncthing" || this.shouldSync(file.path, file.stat.size))) {
        this.onVaultChange(file.path, this.settings.syncOnSave, file.extension === "md");
      }
    }));
    this.registerEvent(this.app.vault.on("delete", (file) => {
      this.recordLocalDeletion(file.path);
      this.notesAwaitingSave.delete(file.path);
      this.queuedNoteUploads.delete(file.path);
      this.onVaultChange(file.path);
    }));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      this.recordLocalDeletion(oldPath);
      if (this.notesAwaitingSave.delete(oldPath)) this.notesAwaitingSave.add(file.path);
      if (this.queuedNoteUploads.delete(oldPath)) this.queuedNoteUploads.add(file.path);
      this.onVaultChange(oldPath);
      this.onVaultChange(file.path);
    }));
    if (!Platform.isMobile) {
      this.registerEvent(this.app.workspace.on("quit", tasks => {
        if ((this.settings.syncOnQuit || (this.settings.packSync && this.settings.syncMode === "cloud")) && this.settings.syncMode !== "external") {
          tasks.add(() => this.syncBeforeQuit());
        }
      }));
    }
    this.registerDomEvent(window, "online", () => this.scheduleNetworkRetry(true));
    const connection = internetConnection();
    if (connection) {
      const connectionChanged = () => {
        if (this.settings.pauseOnWeakInternet && !internetIsWeak(connection)) this.scheduleNetworkRetry(true);
      };
      connection.addEventListener("change", connectionChanged);
      this.register(() => connection.removeEventListener("change", connectionChanged));
    }
    this.registerDomEvent(window, "offline", () => {
      if (this.settings.syncMode === "cloud" && !this.hybridEnabled) this.clearNetworkRetryTimer();
    });
    this.register(() => {
      this.unloading = true;
      window.clearTimeout(this.disablePackTimer);
      window.clearTimeout(this.packPollTimer);
      window.clearTimeout(this.packTimer);
      this.pendingLanRequest?.(false);
      this.lanServer.stop();
      this.engineRunner.cancel();
      this.clearNetworkRetryTimer();
      this.clearEditingRetry();
      this.cancelSyncRequested = true;
      this.syncConfirmation?.close();
      this.settingsQrModal?.close();
      this.closeGitCacheOnUnload();
      if (this.syncDebounceId !== null) {
        window.clearTimeout(this.syncDebounceId);
      }
      if (this.scheduledSyncId !== null) window.clearInterval(this.scheduledSyncId);
      if (this.logPersistTimeout !== null) window.clearTimeout(this.logPersistTimeout);
      void this.saveSettings();
    });
    this.refreshScheduledSync();
    this.registerInterval(window.setInterval(() => void this.pollReceiver(), 3500));
    const wakePack = () => this.schedulePackPoll(true);
    this.registerDomEvent(window, "online", wakePack);
    this.registerDomEvent(window, "focus", wakePack);
    this.registerDomEvent(document, "visibilitychange", () => this.schedulePackPoll(!document.hidden));
    if (this.hybridEnabled && !Platform.isMobile && this.deviceOptions().resumeHybrid === "yes") {
      void this.startLanReceiver().catch(error => this.addLog("LAN receiver unavailable: " + String(error), "WARN"));
    }
    this.app.workspace.onLayoutReady(() => {
      if (this.unloading) return;
      this.schedulePackPoll(true);
      this.schedulePackShutdown();
      this.registerInterval(window.setInterval(() => this.checkScheduledBackup(), 60_000));
      this.checkScheduledBackup();
    });
    if (this.settings.encryptionMigrationPending) {
      this.notify("Cloud encryption conversion is unfinished. Apply the same password and format again to continue.");
    } else if (this.settings.syncRecoveryPending) {
      this.notify("An interrupted sync was found. Resuming sync…");
      window.setTimeout(() => void this.syncNow(), 1200);
    }
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  getSyncthingConnection(): SyncthingConnection {
    // The vault-scoped API was added in Obsidian 1.8.7.
    const stored = (typeof this.app.loadLocalStorage === "function"
      ? this.app.loadLocalStorage(SYNCTHING_CONNECTION_KEY)
      : JSON.parse(window.localStorage.getItem(`${SYNCTHING_CONNECTION_KEY}:${this.settings.deviceId}`) ?? "null")) as Partial<SyncthingConnection> | null;
    return {
      address: typeof stored?.address === "string" ? stored.address : DEFAULT_SYNCTHING_CONNECTION.address,
      folderId: typeof stored?.folderId === "string" ? stored.folderId : DEFAULT_SYNCTHING_CONNECTION.folderId,
      apiKey: typeof stored?.apiKey === "string" ? stored.apiKey : DEFAULT_SYNCTHING_CONNECTION.apiKey,
    };
  }

  setSyncthingField(key: keyof SyncthingConnection, value: string): void {
    const connection = { ...this.getSyncthingConnection(), [key]: value.trim() };
    if (typeof this.app.saveLocalStorage === "function") {
      this.app.saveLocalStorage(SYNCTHING_CONNECTION_KEY, connection);
    } else {
      window.localStorage.setItem(`${SYNCTHING_CONNECTION_KEY}:${this.settings.deviceId}`, JSON.stringify(connection));
    }
  }

  async setSyncMode(mode: PluginSettings["syncMode"]): Promise<void> {
    if (mode === this.settings.syncMode) return;
    if (this.isSyncing || this.encryptionConversionInProgress) {
      throw new Error("Finish the current sync or encryption conversion before switching modes.");
    }
    if (this.syncDebounceId !== null) window.clearTimeout(this.syncDebounceId);
    this.syncDebounceId = null;
    this.clearEditingRetry();
    this.clearNetworkRetryTimer();
    this.networkRetry = undefined;
    this.notesAwaitingSave.clear();
    this.queuedNoteUploads.clear();
    this.editedDuringSync.clear();
    this.lanServer.stop();
    this.resetPackSchedule();
    this.settings.syncMode = mode;
    this.schedulePackShutdown();
    this.schedulePackPoll(true);
    this.settings.syncRecoveryPending = false;
    await this.saveSettings();
  }

  private settingsExportPayload() {
    return {
      format: "OCloudSync settings",
      formatVersion: 1,
      pluginVersion: this.manifest.version,
      exportedAt: new Date().toISOString(),
      settings: {
        ...this.settings,
        deviceId: "",
        packDisableAt: 0,
        packEnableRequested: false,
        pendingLocalFiles: {},
        baseline: {},
        logText: "",
        syncRecoveryPending: false,
        encryptionMigrationPending: false,
        lastScheduledBackupAt: 0,
      },
    };
  }

  showSettingsQr(): void {
    if (this.encryptionConversionInProgress) throw new Error("Finish the encryption conversion before sharing settings.");
    const frames = makeSettingsQrFrames(JSON.stringify(this.settingsExportPayload()));
    this.settingsQrModal?.close();
    this.settingsQrModal = new ShowSettingsQrModal(this.app, frames);
    this.settingsQrModal.open();
  }

  scanSettingsQr(): void {
    this.settingsQrModal?.close();
    this.settingsQrModal = new ScanSettingsQrModal(this.app, (content) => this.confirmQrImport(content));
    this.settingsQrModal.open();
  }

  private confirmQrImport(content: string): void {
    try {
      const source = readSettingsExport(content);
      const syncthing = source.syncMode !== undefined && source.syncMode !== "cloud";
      const provider = PROVIDER_KINDS.find((kind) => kind === source.provider);
      if (!provider) throw new Error("The QR export contains an unsupported cloud provider.");
      const folder = typeof source.remoteFolder === "string" && source.remoteFolder ? ` / ${source.remoteFolder.slice(0, 100)}` : "";
      const receivingRole = source.conflictAction === "prefer-local"
        ? " This device will use Keep newer for conflicts. The original device remains primary."
        : "";
      const message = syncthing
        ? "Import these settings? Configure the selected local transport on this device before starting synchronization."
        : `Replace this vault's OCloudSync settings with the scanned settings and start syncing with ${provider}${folder}? Only connect to a QR code you generated yourself.${receivingRole}`;
      this.settingsQrModal = new ConfirmModal(this, message, async () => {
        this.settingsQrModal = undefined;
        try {
          await this.importSettings(source, "QR transfer", true);
          if (syncthing) {
            this.notify("Settings imported. Open Main to configure the local transport.");
            return;
          }
          this.notify("Settings connected. Starting the first cloud sync.");
          await this.syncNow(true);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          this.notify(`QR settings import failed: ${message}`, "ERROR");
        }
      }, () => { this.settingsQrModal = undefined; }, syncthing ? "Import settings" : "Connect and sync");
      this.settingsQrModal.open();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.notify(`QR settings import failed: ${message}`, "ERROR");
    }
  }

  async exportSettingsFile(): Promise<void> {
    const content = JSON.stringify(this.settingsExportPayload(), null, 2);
    const safeVaultName = this.app.vault.getName().replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || "vault";
    const date = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `OCloudSync-${safeVaultName}-settings-${date}.json`;
    const file = new File([content], fileName, { type: "application/json" });

    if (Platform.isMobile && navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "OCloudSync settings export" });
    } else {
      const url = URL.createObjectURL(file);
      const anchor = document.body.createEl("a");
      anchor.href = url;
      anchor.download = fileName;
      anchor.addClass("ocs-hidden-download");
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    }
    this.addLog("Settings exported to a JSON file.");
  }

  async importSettingsFile(file: File): Promise<void> {
    if (file.size > MAX_SETTINGS_BYTES) throw new Error("The settings file is unexpectedly large (over 2 MB).");
    await this.importSettings(readSettingsExport(await file.text()), file.name);
  }

  private async importSettings(source: Record<string, unknown>, sourceName: string, pairedDevice = false): Promise<void> {
    if (this.isSyncing || this.scheduledBackup || this.encryptionConversionInProgress) {
      throw new Error("Finish the current sync, backup, or encryption conversion before importing settings.");
    }
    const imported = { ...DEFAULT_SETTINGS };
    const target = imported as unknown as Record<string, unknown>;
    for (const [key, defaultValue] of Object.entries(DEFAULT_SETTINGS)) {
      if (["baseline", "logText", "packDisableAt", "packEnableRequested", "syncRecoveryPending", "encryptionMigrationPending", "lastScheduledBackupAt", "deviceId"].includes(key)) continue;
      const value = source[key];
      if (typeof defaultValue === "string" && typeof value === "string") target[key] = value;
      else if (typeof defaultValue === "number" && typeof value === "number" && Number.isFinite(value)) target[key] = value;
      else if (typeof defaultValue === "boolean" && typeof value === "boolean") target[key] = value;
    }
    const conflictActions = ["keep-newer", "keep-newer-local-tie", "keep-larger", "keep-both", "merge-markdown", "crdt", "prefer-local"];
    imported.provider = PROVIDER_KINDS.find((kind) => kind === source.provider) ?? DEFAULT_SETTINGS.provider;
    imported.syncMode = ["syncthing", "lan", "external"].includes(String(source.syncMode)) ? source.syncMode as PluginSettings["syncMode"] : "cloud";
    for (const key of Object.keys(PACK_LIMITS) as PackLimit[]) imported[key] = validPackLimit(key, source[key]);
    imported.deviceId = this.settings.deviceId;
    imported.githubSyncMode = source.githubSyncMode === "git" ? "git" : "api";
    imported.conflictAction = conflictActions.includes(String(source.conflictAction)) ? source.conflictAction as PluginSettings["conflictAction"] : DEFAULT_SETTINGS.conflictAction;
    if (pairedDevice && imported.conflictAction === "prefer-local") imported.conflictAction = "keep-newer";
    imported.encryptionMethod = source.encryptionMethod === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm";
    imported.encryptedFolderNameLimit = validEncryptedFolderNameLimit(source.encryptedFolderNameLimit);
    imported.encryptionMethodTarget = source.encryptionMethodTarget === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm";
    imported.pcloudRegion = source.pcloudRegion === "eu" ? "eu" : "us";
    imported.noteEditIdleSeconds = isValidNoteEditIdleSeconds(source.noteEditIdleSeconds)
      ? source.noteEditIdleSeconds
      : DEFAULT_SETTINGS.noteEditIdleSeconds;
    imported.deletionConfirmationThreshold = validDeletionThreshold(source.deletionConfirmationThreshold);
    imported.syncDeleteLocation = source.syncDeleteLocation === "system" ? "system" : "obsidian";
    imported.ribbonAction = source.ribbonAction === "settings" ? "settings" : "sync";
    imported.scheduledSyncMinutes = this.validInterval(source.scheduledSyncMinutes);
    imported.backupIntervalDays = validBackupInterval(source.backupIntervalDays);
    imported.lastScheduledBackupAt = this.settings.lastScheduledBackupAt;
    imported.maxFileSizeMb = this.validMaxSize(source.maxFileSizeMb);
    imported.syncConcurrency = this.validConcurrency(source.syncConcurrency, Platform.isMobile ? 2 : 5);
    imported.baseline = {};
    imported.logText = this.settings.logText;
    imported.syncRecoveryPending = false;

    const previous = this.settings;
    this.lanServer.stop();
    this.resetPackSchedule();
    this.settings = imported;
    this.schedulePackShutdown();
    this.schedulePackPoll(true);
    try {
      await this.saveSettings();
    } catch (error) {
      this.settings = previous;
      throw error;
    }
    this.clearEditingRetry();
    this.networkRetry = undefined;
    this.clearNetworkRetryTimer();
    this.refreshScheduledSync();
    this.addLog(`Settings imported from ${sourceName}; sync history was reset.`);
    this.checkScheduledBackup();
  }

  addLog(message: string, level: "INFO" | "WARN" | "ERROR" = "INFO"): void {
    const cleanMessage = message.replace(/[\r\n]+/g, " ").trim();
    const line = `[${new Date().toLocaleString()}] [${level}] ${cleanMessage}`;
    this.settings.logText = [...this.settings.logText.split("\n").filter(Boolean), line].slice(-500).join("\n");
    if (this.logTextArea?.isConnected) {
      this.logTextArea.value = this.settings.logText;
      this.logTextArea.scrollTop = this.logTextArea.scrollHeight;
    }
    if (this.logPersistTimeout !== null) window.clearTimeout(this.logPersistTimeout);
    this.logPersistTimeout = window.setTimeout(() => {
      this.logPersistTimeout = null;
      void this.saveSettings().catch((error) => console.error("Could not persist plugin log", error));
    }, 800);
  }

  notify(message: string, level: "INFO" | "WARN" | "ERROR" = "INFO", duration?: number): void {
    this.addLog(message, level);
    new Notice(message, duration);
  }

  setLogView(textarea?: HTMLTextAreaElement): void {
    this.logTextArea = textarea;
  }

  validInterval(value: unknown): number {
    const options = [2, 5, 10, 20, 30];
    if (typeof value !== "number" || !Number.isFinite(value)) return 30;
    return options.reduce((closest, option) => Math.abs(option - value) < Math.abs(closest - value) ? option : closest, options[0]);
  }

  validMaxSize(value: unknown): number {
    return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(102400, value)) : 0;
  }

  validConcurrency(value: unknown, fallback = 5): number {
    return typeof value === "number" && Number.isFinite(value)
      ? Math.max(1, Math.min(20, Math.floor(value)))
      : fallback;
  }

  refreshScheduledSync(): void {
    if (this.scheduledSyncId !== null) window.clearInterval(this.scheduledSyncId);
    this.scheduledSyncId = null;
    if (this.settings.scheduledSync) {
      this.scheduledSyncId = window.setInterval(() => {
        if (!this.isSyncing) void this.syncNow();
      }, this.settings.scheduledSyncMinutes * 60_000);
    }
  }

  checkScheduledBackup(): void {
    const { backupIntervalDays, lastScheduledBackupAt } = this.settings;
    if (!backupIntervalDays || this.isSyncing || this.scheduledBackup || this.unloading) return;
    if (Date.now() < Math.max(this.backupRetryAt, nextBackupAt(lastScheduledBackupAt, backupIntervalDays))) return;

    this.scheduledBackup = this.runScheduledBackup().finally(() => {
      this.scheduledBackup = undefined;
    });
  }

  private async runScheduledBackup(): Promise<void> {
    try {
      const { vault } = this.app;
      const path = await createVaultBackup(vault.adapter, vault.getFiles(), "scheduled", () => this.unloading);
      this.settings.lastScheduledBackupAt = Date.now();
      await this.saveSettings();
      this.backupRetryAt = 0;
      if (this.unloading) return;
      this.addLog(`Scheduled backup saved to ${path}.`);
      this.notify("OCloudSync backup completed.");
    } catch (error) {
      if (this.unloading) return;
      this.backupRetryAt = Date.now() + BACKUP_RETRY_DELAY;
      const message = error instanceof Error ? error.message : String(error);
      this.notify(`OCloudSync backup failed: ${message}`, "ERROR");
    }
  }

  private get pluginsFolder(): string {
    return `${this.app.vault.configDir}/plugins`;
  }

  private isPluginFile(path: string): boolean {
    const prefix = `${this.pluginsFolder}/`;
    if (!path.startsWith(prefix)) return false;
    const [id, file, extra] = path.slice(prefix.length).split("/");
    return extra === undefined && /^[a-z0-9][a-z0-9_-]*$/i.test(id) &&
      id.toLowerCase() !== this.manifest.id.toLowerCase() &&
      (file === "manifest.json" || file === "main.js" || file === "styles.css" || file === "data.json");
  }

  private isExcludedPluginFile(path: string): boolean {
    if (!this.isPluginFile(path)) return false;
    const id = path.slice(this.pluginsFolder.length + 1).split("/")[0].toLowerCase();
    return parsePluginIds(this.settings.excludedPluginIds ?? "").has(id);
  }

  private async getPluginFolders(): Promise<string[]> {
    const { adapter } = this.app.vault;
    if (!(await adapter.exists(this.pluginsFolder))) return [];
    const { folders } = await adapter.list(this.pluginsFolder);
    return folders.filter((folder) => this.isPluginFile(`${folder}/manifest.json`));
  }

  async listInstalledPlugins(): Promise<{ id: string; name: string }[]> {
    const { adapter } = this.app.vault;
    const plugins = [];
    for (const folder of await this.getPluginFolders()) {
      const id = folder.slice(this.pluginsFolder.length + 1);
      let name = id;
      try {
        const manifest = JSON.parse(await adapter.read(`${folder}/manifest.json`)) as { name?: unknown };
        if (typeof manifest.name === "string" && manifest.name.trim()) name = manifest.name.trim();
      } catch {
        // Keep the folder ID available even if the manifest cannot be read.
      }
      plugins.push({ id, name });
    }
    return plugins.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  }

  private async getPluginFiles(): Promise<LocalFile[]> {
    if (!this.settings.syncPlugins && !this.settings.syncPluginSettings) return [];
    const { adapter } = this.app.vault;
    const folders = await this.getPluginFolders();
    const files: LocalFile[] = [];
    for (const folder of folders) {
      for (const filename of ["manifest.json", "main.js", "styles.css", "data.json"]) {
        const path = `${folder}/${filename}`;
        if (!this.shouldSyncPluginFile(path)) continue;
        const stat = await adapter.stat(path);
        if (stat?.type === "file" && this.shouldSync(path, stat.size)) {
          files.push({ path, size: stat.size, mtime: stat.mtime, isFolder: false });
        }
      }
    }
    return files;
  }

  private async createPluginFolders(path: string): Promise<void> {
    const { adapter } = this.app.vault;
    const parent = path.slice(0, path.lastIndexOf("/"));
    for (const folder of [this.app.vault.configDir, this.pluginsFolder, parent]) {
      if (await adapter.exists(folder)) continue;
      try {
        await adapter.mkdir(folder);
      } catch (error) {
        if ((await adapter.stat(folder))?.type !== "folder") throw error;
      }
    }
  }

  private shouldSyncPluginFile(path: string): boolean {
    if (!this.isPluginFile(path) || this.isExcludedPluginFile(path)) return false;
    return path.endsWith("/data.json") ? this.settings.syncPluginSettings : this.settings.syncPlugins;
  }

  private shouldSync(path: string, size: number): boolean {
    // Apply the same limit to file names and every folder name in the path.
    // This leaves room for the plugin's encrypted-name encoding on providers.
    if (isBackupPath(path) || pathHasOverlongSegment(path)) return false;
    if (path.startsWith(".trash/") || path === ".trash") return false;
    const configDir = this.app.vault.configDir;
    if (path === this.pluginsFolder || path.startsWith(`${this.pluginsFolder}/`)) {
      if (!this.shouldSyncPluginFile(path)) return false;
    } else {
      if (path === `${configDir}/bookmarks.json`) return this.settings.syncBookmarks;
      if (path.startsWith(`${configDir}/`) || path === configDir) return this.settings.syncConfigFolder;
      if (path.split("/").some((part) => part.startsWith("."))) return false;
    }
    if (!this.settings.includeUnderscorePaths && path.split("/").some((part) => part.startsWith("_"))) return false;
    const limit = this.settings.maxFileSizeMb * 1024 * 1024;
    const encryptionOverhead = this.settings.encryptionPassword ? 48 : 0;
    if (limit > 0 && size > limit + encryptionOverhead) return false;
    for (const raw of this.settings.ignorePatterns.split(/\r?\n/)) {
      const pattern = raw.trim();
      if (!pattern) continue;
      try {
        if (new RegExp(pattern).test(path)) return false;
      } catch (error) {
        console.warn(`Ignoring invalid sync exclusion pattern: ${pattern}`, error);
      }
    }
    return true;
  }

  async setAutoSync(enabled: boolean): Promise<void> {
    this.settings.autoSync = enabled;
    if (!enabled) {
      this.syncPending = false;
      if (this.syncDebounceId !== null) {
        window.clearTimeout(this.syncDebounceId);
        this.syncDebounceId = null;
      }
    }
    await this.saveSettings();
  }

  private recordLocalDeletion(path: string): void {
    if (this.settings.syncMode !== "cloud") return;
    const entry = this.settings.baseline[path];
    if (!entry || !this.settings.syncDeletions || this.applyingSyncPaths.has(path)) return;
    entry.deletedOnDevice = this.settings.deviceId;
    void this.saveSettings().catch(() => this.addLog("Could not save local deletion history.", "WARN"));
  }

  private onVaultChange(path: string, force = false, savedNote = false): void {
    if (isBackupPath(path) || this.applyingSyncPaths.has(path)) return;
    if (this.settings.syncMode === "external" && this.isSyncing) return;
    if (this.settings.syncMode === "lan" && this.lanServer.running) {
      if (savedNote) this.notesAwaitingSave.delete(path);
      return;
    }
    if (this.settings.syncMode === "syncthing") {
      const configDir = this.app.vault.configDir;
      if (path !== configDir && !path.startsWith(`${configDir}/`)) this.scheduleSync(force);
      return;
    }
    const queuedSave = savedNote && (this.notesAwaitingSave.delete(path) || this.isSyncing);
    if (queuedSave && this.settings.syncMode === "cloud") this.queuedNoteUploads.add(path);
    if (this.isSyncing) {
      this.editedDuringSync.add(path);
      this.syncPending = true;
      return;
    }
    this.scheduleSync(this.editedDuringSync.delete(path) || queuedSave || force);
  }

  private async applySyncChange(path: string, operation: () => Promise<unknown>): Promise<void> {
    this.applyingSyncPaths.add(path);
    try {
      await operation();
    } finally {
      this.applyingSyncPaths.delete(path);
      this.applyingMarkdown.delete(path);
    }
  }

  private scheduleSync(force = false): void {
    if (this.quitting || (!this.settings.autoSync && !force)) {
      return;
    }
    if (this.isSyncing) {
      this.syncPending = true;
      return;
    }
    if (this.syncDebounceId !== null) {
      window.clearTimeout(this.syncDebounceId);
    }
    this.syncDebounceId = window.setTimeout(() => {
      this.syncDebounceId = null;
      void this.syncNow(false, false, true);
    }, 250);
  }

  private async getLocalFiles(): Promise<LocalFile[]> {
    const indexed: LocalFile[] = this.app.vault
      .getFiles()
      .filter((file) => !this.isPluginFile(file.path) && this.shouldSync(file.path, file.stat.size))
      .map((file) => ({
        path: file.path,
        mtime: file.stat.mtime,
        size: file.stat.size,
        isFolder: false,
      }));
    return [...indexed, ...await this.getPluginFiles()];
  }

  private async readLocal(path: string): Promise<ArrayBuffer> {
    if (this.isPluginFile(path)) return this.app.vault.adapter.readBinary(path);
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) {
      throw new Error(`Local file disappeared during sync: ${path}`);
    }
    return this.app.vault.readBinary(file);
  }

  private async writeLocal(path: string, data: ArrayBuffer, checkUnedited: () => void, mtime?: number): Promise<void> {
    if (
      path.startsWith("/") ||
      path.split("/").some((segment) => segment === "." || segment === "..") ||
      !this.shouldSync(path, data.byteLength)
    ) {
      throw new Error(`Refusing to write an unsafe vault path: ${path}`);
    }
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof TFile) {
      checkUnedited();
      if (existing.extension === "md") {
        const content = new TextDecoder("utf-8", { fatal: true }).decode(data);
        await this.app.vault.process(existing, (current) => {
          checkUnedited();
          const unsaved = this.app.workspace.getLeavesOfType("markdown").some(({ view }) =>
            view instanceof MarkdownView && view.file === existing && view.getMode() === "source" &&
            view.editor.getValue().replace(/\r\n/g, "\n") !== current.replace(/\r\n/g, "\n"));
          if (unsaved) {
            this.notesAwaitingSave.add(path);
            this.editedDuringSync.add(path);
            throw new LocalEditDuringSync(path);
          }
          this.applyingMarkdown.set(path, content);
          return content;
        }, { mtime });
      } else {
        await this.app.vault.modifyBinary(existing, data, { mtime });
      }
    } else if (existing) {
      throw new Error(`A folder already exists at the remote file path: ${path}`);
    } else {
      const segments = path.split("/");
      let folderPath = "";
      for (const segment of segments.slice(0, -1)) {
        folderPath = folderPath ? `${folderPath}/${segment}` : segment;
        if (!this.app.vault.getAbstractFileByPath(folderPath)) {
          await this.app.vault.createFolder(folderPath);
        }
      }
      checkUnedited();
      await this.app.vault.createBinary(path, data, { mtime });
    }
  }

  async getStorageUsage(): Promise<RemoteStorageUsage & { localBytes: number }> {
    const localBytes = this.app.vault.getFiles().reduce((total, file) => total + file.stat.size, 0);
    if (networkIsOffline()) return { localBytes, status: "Cloud storage information is unavailable offline." };
    if (this.isSyncing || this.encryptionConversionInProgress) {
      return { localBytes, status: "Refresh after the current cloud operation." };
    }

    const { provider, remoteFolder } = this.settings;
    const pending = this.storageUsageRequest;
    if (pending) {
      if (pending.provider !== provider || pending.folder !== remoteFolder) {
        await pending.task;
        return this.getStorageUsage();
      }
      return { localBytes, ...await pending.task };
    }
    const task = this.readRemoteStorageUsage().finally(() => { this.storageUsageRequest = undefined; });
    this.storageUsageRequest = { provider, folder: remoteFolder, task };
    return { localBytes, ...await task };
  }

  private async readRemoteStorageUsage(): Promise<RemoteStorageUsage> {
    const settings = this.settings;
    let provider: CloudProvider;
    try {
      provider = createProvider(settings);
    } catch {
      return { status: "Connect a cloud provider to check storage." };
    }

    const refreshTokens = [settings.boxRefreshToken, settings.oneDriveRefreshToken];
    if (!provider.storageQuota) return { status: "Quota API unavailable" };

    let quota: StorageQuota | undefined;
    let status: string | undefined;
    try {
      quota = await provider.storageQuota();
      if (quota.remaining === undefined) status = "Quota not reported";
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const httpStatus = message.match(/\(HTTP (\d{3})\)/)?.[1];
      if (settings.provider === "dropbox" && message.startsWith("Dropbox requires ")) {
        status = "Enable account_info.read and reconnect Dropbox";
      } else if (settings.provider === "onedrive" && !settings.oneDriveFullAccess && httpStatus === "403") {
        status = "OneDrive app-folder access cannot read drive quota";
      } else {
        status = httpStatus ? `Quota request failed (HTTP ${httpStatus})` : "Quota request failed";
      }
    }
    if (settings === this.settings &&
        (refreshTokens[0] !== settings.boxRefreshToken || refreshTokens[1] !== settings.oneDriveRefreshToken)) {
      await this.saveSettings().catch((error) => console.error("Could not save refreshed cloud credentials", error));
    }
    return { quota, status };
  }

  private get editingDelay(): number {
    const idleMs = this.settings.noteEditIdleSeconds * 1000;
    return this.lastNoteEditAt === undefined ? 0 : Math.max(0, idleMs - (Date.now() - this.lastNoteEditAt));
  }

  async setNoteEditIdleSeconds(seconds: number): Promise<void> {
    if (!isValidNoteEditIdleSeconds(seconds)) return;
    this.settings.noteEditIdleSeconds = seconds;
    await this.saveSettings();
    this.scheduleEditingRetry();
  }

  private clearEditingRetry(): void {
    if (this.editingRetryTimer !== null) window.clearTimeout(this.editingRetryTimer);
    this.editingRetryTimer = null;
    this.editingRetry = undefined;
  }

  private scheduleEditingRetry(): void {
    const retry = this.editingRetry;
    if (!retry || this.isSyncing || this.quitting || this.unloading || this.encryptionConversionInProgress) return;
    if (this.editingRetryTimer !== null) window.clearTimeout(this.editingRetryTimer);
    this.editingRetryTimer = window.setTimeout(() => {
      this.editingRetryTimer = null;
      if (this.editingRetry === retry) void this.syncNow(retry.manual, retry.resumingNetworkRetry, retry.quiet);
    }, this.editingDelay);
  }

  private queueUntilEditingStops(manual: boolean, resumingNetworkRetry: boolean, quiet: boolean): void {
    const existing = this.editingRetry;
    this.editingRetry = {
      manual: manual || !!existing?.manual,
      resumingNetworkRetry: resumingNetworkRetry || !!existing?.resumingNetworkRetry,
      quiet,
    };
    this.updateSyncToggleButton();
    this.scheduleEditingRetry();
    if (manual && !existing?.manual && !resumingNetworkRetry) this.notify("Sync will start after you pause editing.");
  }

  private clearNetworkRetryTimer(): void {
    if (this.networkRetryTimer === null) return;
    window.clearTimeout(this.networkRetryTimer);
    this.networkRetryTimer = null;
  }

  private loadBatteryStatus(): Promise<void> {
    return this.batteryStatus ??= readBatteryStatus().then(battery => {
      if (!battery || this.unloading) return;
      this.battery = battery;
      const onLevelChange = () => this.resumeAfterBatteryPause();
      battery.addEventListener("levelchange", onLevelChange);
      this.register(() => battery.removeEventListener("levelchange", onLevelChange));
    });
  }

  private get batteryPauseActive(): boolean {
    return batteryIsLow(this.battery?.level, this.settings.lowBatteryThreshold);
  }

  private checkBattery(): void {
    if (this.batteryPauseActive) throw new LowBatteryError();
  }

  private resumeAfterBatteryPause(): void {
    if (this.networkRetry?.lowBattery && !this.batteryPauseActive) this.scheduleNetworkRetry(true);
  }

  async setBatteryThreshold(threshold: number): Promise<void> {
    this.settings.lowBatteryThreshold = threshold;
    if (threshold) await this.loadBatteryStatus();
    this.resumeAfterBatteryPause();
    await this.saveSettings();
  }

  private checkCloudConnection = (): void => {
    this.checkBattery();
    if (this.settings.pauseOnWeakInternet && !networkIsOffline() && internetIsWeak()) {
      throw new WeakInternetError();
    }
  };

  private scheduleNetworkRetry(reconnected = false): void {
    const retry = this.networkRetry;
    const needsInternet = this.settings.syncMode === "cloud" && !this.hybridEnabled;
    if (retry?.lowBattery && this.batteryPauseActive) return;
    if (!retry || this.isSyncing || this.quitting || this.unloading || this.encryptionConversionInProgress || (needsInternet && networkIsOffline())) return;
    this.clearNetworkRetryTimer();
    const delay = reconnected ? 250 : Math.min(300_000, 2_000 * 2 ** Math.min(retry.failures - 1, 8));
    this.networkRetryTimer = window.setTimeout(() => {
      this.networkRetryTimer = null;
      if (this.networkRetry === retry && (!needsInternet || !networkIsOffline())) void this.syncNow(retry.manual, true, retry.quiet);
    }, delay);
  }

  private syncBeforeQuit(): Promise<void> {
    if (this.quitSync) return this.quitSync;
    this.quitting = true;
    const active = this.activeSync;
    this.clearNetworkRetryTimer();
    this.clearEditingRetry();
    if (this.syncDebounceId !== null) window.clearTimeout(this.syncDebounceId);
    this.syncDebounceId = null;
    this.syncConfirmation?.close();

    let expired = false;
    let timeout: number | undefined;
    const deadline = new Promise<void>(resolve => {
      timeout = window.setTimeout(() => {
        expired = true;
        this.cancelSyncRequested = true;
        this.pendingLanRequest?.(false);
        this.syncConfirmation?.close();
        this.addLog("Sync on quit reached its time limit. Closing Obsidian.", "WARN");
        resolve();
      }, 20_000);
    });
    const finish = async () => {
      await active;
      while (!expired && !this.unloading && this.editingDelay > 0) {
        await new Promise<void>(resolve => window.setTimeout(resolve, this.editingDelay));
      }
      if (!expired && !this.unloading) await this.runSync(false, true, true);
    };
    this.quitSync = Promise.race([finish(), deadline]).finally(() => window.clearTimeout(timeout));
    return this.quitSync;
  }

  syncNow(manual = false, resumingNetworkRetry = false, quiet = false): Promise<void> {
    if (this.quitting) return Promise.resolve();
    if (this.activeSync) {
      if (manual) this.notify("A sync request is already running.", "WARN");
      return this.activeSync;
    }
    const sync = this.runSync(manual, resumingNetworkRetry, quiet).finally(() => {
      if (this.activeSync === sync) this.activeSync = undefined;
    });
    this.activeSync = sync;
    return sync;
  }

  private async runSync(manual: boolean, resumingNetworkRetry: boolean, quiet: boolean): Promise<void> {
    if (this.unloading || (this.networkRetry && !resumingNetworkRetry && !this.hybridEnabled)) return;
    if (this.settings.syncMode === "cloud" && this.settings.packDisableAt > Date.now()) return;
    if (this.hybridEnabled && !this.settings.packDisableAt && this.lanServer.running && Date.now() < this.receivingUntil) {
      if (manual) this.notify("LAN receiver recently active. Retry in a few seconds.");
      else if (this.syncDebounceId === null) this.syncDebounceId = window.setTimeout(() => {
        this.syncDebounceId = null;
        void this.syncNow(false, resumingNetworkRetry, quiet);
      }, this.receivingUntil - Date.now() + 50);
      return;
    }
    if (!manual && this.settings.syncMode === "lan") {
      const options = this.deviceOptions();
      if (this.lanServer.running || !options.lanAddress || !options.lanKey) return;
    }
    if (!manual && this.settings.syncMode === "external" && (Platform.isMobile || this.deviceOptions().autoEngine !== "yes" || this.isSyncing)) return;
    if (this.encryptionConversionInProgress) {
      if (manual) this.notify("Finish the cloud encryption conversion before syncing.", "WARN");
      return;
    }
    if (this.isSyncing) {
      this.notify("A sync request is already running.", "WARN");
      return;
    }
    manual ||= this.editingRetry?.manual === true;
    quiet = !manual && (quiet || this.editingRetry?.quiet === true);
    let useLocalTransport = this.settings.syncMode !== "cloud";
    const connection = this.settings.syncMode === "syncthing" ? this.getSyncthingConnection() : undefined;
    if (connection && !manual && (!connection.address || !connection.folderId || !connection.apiKey)) return;
    if (this.editingDelay > 0) {
      this.queueUntilEditingStops(manual, resumingNetworkRetry, quiet);
      return;
    }
    const received = this.syncDebounceId === null && !this.editingRetry && !manual ? this.incomingPack : undefined;
    this.clearEditingRetry();
    this.cancelSyncRequested = false;
    if (this.syncDebounceId !== null) {
      window.clearTimeout(this.syncDebounceId);
      this.syncDebounceId = null;
    }
    this.editedDuringSync.clear();
    this.isSyncing = true;
    this.updateSyncToggleButton();

    let completed = false;
    let waitingForNetwork = false;
    try {
      if (this.settings.lowBatteryThreshold) await this.loadBatteryStatus();
      this.checkBattery();
      await this.scheduledBackup;
      await this.storageUsageRequest?.task;
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      this.checkBattery();
      if (received && await this.applyIncomingPack(received)) {
        completed = true;
        return;
      }
      if (this.hybridEnabled && !this.checkPackState && !this.settings.packDisableAt && !this.settings.packEnableRequested && !this.packDue && !(this.quitting && this.settings.packSync)) {
        let client: LanClient | undefined;
        if (this.lanServer.running) {
          const accepted = await this.requestLanSync();
          if (accepted) {
            this.addLog("Hybrid Sync: paired device accepted the LAN request.");
            return;
          }
        } else {
          try { client = this.lanClient(); } catch { /* LAN pairing is optional. */ }
          if (client && await client.probe()) {
            useLocalTransport = true;
            if (this.cancelSyncRequested || this.unloading) throw new Error("SYNC_CANCELLED");
            if (this.editingDelay > 0) {
              this.queueUntilEditingStops(manual, resumingNetworkRetry, quiet);
              return;
            }
            this.addLog("Hybrid Sync: using paired LAN device.");
            await this.syncLan(quiet, client);
            completed = true;
            return;
          }
        }
        if (this.cancelSyncRequested || this.unloading) throw new Error("SYNC_CANCELLED");
        this.addLog("Hybrid Sync: LAN peer unavailable. Using cloud provider.");
      }
      if (!useLocalTransport) {
        if (networkIsOffline()) throw new ProviderSyncError(new Error("Network error: offline."));
        this.checkCloudConnection();
        this.settings.syncRecoveryPending = true;
        await this.saveSettings();
      }
      if (this.editingDelay > 0) {
        this.queueUntilEditingStops(manual, resumingNetworkRetry, quiet);
        return;
      }
      this.checkBattery();
      if (this.settings.syncMode === "lan" || this.settings.syncMode === "external") {
        if (this.settings.syncMode === "lan") await this.syncLan(quiet);
        else await this.syncExternal(quiet);
        completed = true;
        return;
      }
      if (connection) {
        await new SyncthingClient(connection).scan();
        if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
        if (manual) this.notify("Syncthing scanned the folder. Check Syncthing for device transfer status.");
        completed = true;
        return;
      }
      const started = `Cloud sync started${manual ? " (manual)" : " (automatic)"}.`;
      if (quiet || resumingNetworkRetry) this.addLog(started);
      else this.notify(started);
      const directory = this.settings.autoConnectVault ? await this.connectVault(this.settings.encryptionPassword) : undefined;
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      const { result, switched } = await this.syncWithAvailableProvider(manual);
      if (directory && !switched) {
        const { remoteFolder, encryptionPassword, encryptionMethod } = this.settings;
        const registry = this.discoveryProvider(DIRECTORY);
        await registry.list();
        await registerVault(registry, remoteFolder, encryptionPassword, encryptionMethod);
        this.addLog("Registered the vault for automatic connection.");
      }
      if (switched) {
        this.settingsTab?.refreshProviderSettings();
        this.notify(`Switched cloud provider to ${this.settings.provider}.`);
      }
      const conflictSummary = result.conflicts.length
        ? `; conflicts left untouched: ${result.conflicts.join(", ")}`
        : "";
      const summary = `Cloud sync complete: ${result.uploaded} uploaded, ${result.downloaded} downloaded${conflictSummary}`;
      if (quiet) this.addLog(summary);
      else this.notify(summary);
      completed = true;
    } catch (error) {
      if (!this.cancelSyncRequested && (error instanceof LowBatteryError || error instanceof WeakInternetError || error instanceof SyncthingUnavailable || (error instanceof ProviderSyncError && error.transient))) {
        const firstTry = !this.networkRetry;
        this.networkRetry = {
          manual, quiet, failures: (this.networkRetry?.failures ?? 0) + 1,
          lowBattery: error instanceof LowBatteryError,
        };
        waitingForNetwork = true;
        this.syncPending = false;
        const message = error instanceof LowBatteryError
          ? `${error.message} Sync will retry automatically.`
          : error instanceof WeakInternetError
          ? "Cloud sync paused. It will resume when the connection improves."
          : useLocalTransport
          ? "Syncthing is unavailable. OCloudSync will retry the scan."
          : networkIsOffline()
          ? "Sync queued. It will resume when the device reconnects."
          : "Cloud connection temporarily unavailable. Sync will retry automatically.";
        if (!(error instanceof LowBatteryError)) this.addLog(`Network detail: ${error.message}`, "WARN");
        if (firstTry) this.notify(message, "WARN");
        return;
      }
      console.error("OCloudSync failed", error);
      const message = error instanceof Error ? error.message : String(error);
      if (message === "SYNC_CANCELLED") {
        this.settings.syncRecoveryPending = false;
        this.notify(useLocalTransport ? "Local sync stopped." : "Sync paused. Run Sync now to continue.", "WARN");
      }
      else if (error instanceof ProviderSyncError && error.storageFull) {
        this.syncPending = false;
        this.notify(message, "WARN", 10_000);
      }
      else if (message === "SYNC_DELETION_DECLINED") {
        this.settings.syncRecoveryPending = false;
        this.syncPending = false;
        this.notify("Sync cancelled. No planned deletions were applied.", "WARN");
      }
      else if (message === "SYNC_PROTECTED") {
        this.settings.syncRecoveryPending = false;
        this.notify("Sync stopped because it would change many files. Start it manually and confirm to continue.", "WARN");
      }
      else if (message === "SYNC_INCOMPLETE_REMOTE") {
        this.settings.syncRecoveryPending = false;
        this.notify("Cloud sync is incomplete on another device. Complete sync there before syncing here.", "WARN");
      }
      else {
        this.notify(`${useLocalTransport ? "Local sync" : "Cloud sync"} failed: ${message}`, "ERROR");
      }
    } finally {
      try {
        if (!useLocalTransport) {
          if (completed) this.settings.syncRecoveryPending = false;
          await this.saveSettings();
        }
      } catch (error) {
        console.error("Could not save OCloudSync settings", error);
      }
      this.isSyncing = false;
      if (waitingForNetwork) this.scheduleNetworkRetry();
      else if (!this.editingRetry) {
        this.networkRetry = undefined;
        this.clearNetworkRetryTimer();
      }
      this.scheduleEditingRetry();
      this.closeGitCacheOnUnload();
      this.updateSyncToggleButton();
      if (!this.quitting) {
        if (!received) void this.settingsTab?.refreshStorageUsage?.();
        this.checkScheduledBackup();
      }
      if (this.syncPending && !waitingForNetwork && !this.unloading && !this.cancelSyncRequested) {
        this.syncPending = false;
        this.scheduleSync(true);
      } else {
        this.syncPending = false;
      }
    }
  }

  private closeGitCacheOnUnload(): void {
    if (this.unloading && !this.isSyncing && !this.isChangingEncryption) {
      void this.githubGitCache.close().catch((error) => console.error("Could not remove the temporary OCloudSync Git repository", error));
    }
  }

  private discoveryProvider(folder: string): CloudProvider {
    // Forward OAuth token rotation to the live settings without changing the vault path.
    const settings = new Proxy(this.settings, {
      get(target, key) {
        return key === "remoteFolder" ? folder : Reflect.get(target, key);
      },
    });
    return trackProviderErrors(this.createGuardedProvider(settings, settings.provider));
  }

  private async connectVault(password: string, applyingPassword = false): Promise<CloudProvider | undefined> {
    const settings = this.settings;
    const { provider, baseline, remoteFolder } = settings;
    const folder = remoteFolder.replace(/\\/g, "/").split("/").filter(Boolean).join("/");
    const directory = this.discoveryProvider(DIRECTORY);
    const registered = await discoverVault(directory, folder, password);
    const vault = registered ?? await discoverLegacyVault(this.discoveryProvider("Obsidian"), folder, password);
    if (settings !== this.settings || settings.provider !== provider || settings.remoteFolder !== remoteFolder ||
        settings.baseline !== baseline || !settings.autoConnectVault) throw new Error("Cloud settings changed during discovery.");
    if (!vault) {
      settings.remoteFolder = folder;
      return directory;
    }
    const changed = folder !== vault.folder;
    if (changed && Object.keys(baseline).length) {
      throw new Error("This device already syncs another folder. Check Remote folder before changing vaults.");
    }
    if (!vault.method && password && !applyingPassword) {
      throw new Error("The discovered vault is unencrypted. Check your password settings before connecting.");
    }
    if (changed) {
      settings.remoteFolder = vault.folder;
      settings.baseline = {};
      this.addLog(`Connected to the existing vault on ${provider}.`);
    }
    if (vault.method) {
      settings.encryptionPassword = password;
      settings.encryptionMethod = vault.method;
      settings.encryptionMethodTarget = vault.method;
    }
    if (changed || (applyingPassword && vault.method)) {
      await this.saveSettings();
      this.settingsTab?.refreshProviderSettings();
    }
    return registered ? undefined : directory;
  }

  private createSyncProvider(kind: ProviderKind): CloudProvider {
    if (kind === "github" && this.settings.githubSyncMode === "git") {
      return Platform.isMobile
        ? new GitHubMobileGitProvider(this.settings)
        : new GitHubGitProvider(this.settings, this.githubGitCache);
    }
    return this.createGuardedProvider(this.settings, kind);
  }

  private createGuardedProvider(settings: PluginSettings, kind: ProviderKind): CloudProvider {
    const provider = createProvider(settings, kind);
    // Dropbox and GitHub already send the expected revision with each mutation.
    return kind === "dropbox" || kind === "github" || kind === "gitlab" ? provider : guardRemoteMutations(provider);
  }

  private async syncWithAvailableProvider(manual: boolean) {
    const { provider: selected, baseline: savedBaseline, remoteFolder } = this.settings;
    const sameDestination = () => this.settings.provider === selected
      && this.settings.remoteFolder === remoteFolder
      && this.settings.baseline === savedBaseline;
    if (this.settings.distributeFiles || this.settings.distributionMembers) {
      const members = this.settings.distributionMembers.split(",").filter(Boolean);
      const providers = new Map<ProviderKind, CloudProvider>();
      for (const kind of PROVIDER_KINDS) {
        if (!this.settings.distributeFiles && !members.includes(kind) && kind !== selected) continue;
        try {
          providers.set(kind, this.createGuardedProvider(this.settings, kind));
        } catch (error) {
          if (kind === selected || members.includes(kind)) throw error;
        }
      }
      if (members.some((kind) => ![...providers.keys()].some((key) => key === kind))) {
        throw new Error("Reconnect all distributed providers before syncing.");
      }
      if (this.settings.distributeFiles && providers.size < 2) throw new Error("Connect at least two providers for distributed sync.");
      const password = this.settings.encryptionPassword;
      const group = new DistributedProvider(selected, providers, this.settings.distributeFiles, async (file) => {
        // Never import an entire secondary account when no vault folder is configured.
        if (!remoteFolder.split("/").some((part) => part.trim() && part !== ".")) return false;
        const path = password ? await decryptPath(file.path, password) : file.path;
        return this.shouldSync(path, file.size);
      });
      this.settings.distributionMembers = [...providers.keys()].join(",");
      await this.saveSettings();
      this.addLog(`Cloud distribution: ${this.settings.distributionMembers}. Primary: ${selected}.`);
      const baseline = { ...savedBaseline };
      const result = await this.syncProvider(trackProviderErrors(group, this.checkCloudConnection), baseline, manual, group);
      if (sameDestination()) {
        this.settings.baseline = baseline;
        if (!this.settings.distributeFiles) this.settings.distributionMembers = "";
      }
      return { result, switched: false };
    }
    const candidates = [selected, ...PROVIDER_KINDS.filter((kind) => kind !== selected)];
    let lastFailure: ProviderSyncError | undefined;
    let transientFailure: ProviderSyncError | undefined;
    let fullProvider: { kind: ProviderKind; error: ProviderSyncError } | undefined;

    for (const kind of candidates) {
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      const switched = kind !== selected;
      if (switched && (this.settings.packDisableAt || this.settings.packEnableRequested || !this.settings.autoProviderFailover || !sameDestination())) break;

      let provider: CloudProvider;
      try {
        provider = trackProviderErrors(this.createSyncProvider(kind), this.checkCloudConnection);
      } catch (error) {
        if (switched) continue; // Providers without valid connection settings cannot serve as fallbacks.
        lastFailure = new ProviderSyncError(error);
        this.addLog(`Cloud provider ${kind} could not start: ${lastFailure.message}`, "WARN");
        continue;
      }

      if (switched) this.addLog(`Trying fallback cloud provider ${kind}.`, "WARN");
      const baseline = switched ? {} : { ...savedBaseline };
      try {
        const result = await this.syncProvider(provider, baseline, manual);
        if (sameDestination()) {
          this.settings.provider = kind;
          this.settings.baseline = baseline;
          if (switched) this.addLog(`Switched cloud provider from ${selected} to ${kind}.`);
          return { result, switched };
        }
        return { result, switched: false };
      } catch (error) {
        if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
        if (!(error instanceof ProviderSyncError)) throw error;
        lastFailure = error;
        if (networkIsOffline() && error.transient) throw error;
        if (error.transient) transientFailure ??= error;
        if (error.storageFull) fullProvider ??= { kind, error };
        this.addLog(`Cloud provider ${kind} failed: ${error.message}`, "WARN");
      }
    }

    if (transientFailure) throw transientFailure;
    if (fullProvider) {
      fullProvider.error.message = `${fullProvider.kind}: ${fullProvider.error.message}`;
      throw fullProvider.error;
    }
    throw lastFailure ?? new Error("No cloud provider available.");
  }

  async setPackSync(enabled: boolean): Promise<void> {
    this.resetPackSchedule();
    this.settings.packSync = enabled;
    this.settings.packDisableAt = enabled ? 0 : Date.now() + 5000;
    this.settings.packEnableRequested = enabled;
    this.schedulePackShutdown();
    this.schedulePackPoll(true);
    await this.saveSettings();
  }

  private schedulePackShutdown(): void {
    window.clearTimeout(this.disablePackTimer);
    const deadline = this.settings.packDisableAt;
    if (!deadline || this.settings.packSync || this.settings.syncMode !== "cloud" || this.unloading) return;
    this.disablePackTimer = window.setTimeout(async () => {
      await this.activeSync;
      if (this.settings.packDisableAt !== deadline || this.settings.packSync || this.settings.syncMode !== "cloud" ||
          this.unloading || this.quitting) return;
      await this.syncNow(true, true);
    }, Math.max(0, deadline - Date.now()));
  }

  resetPackSchedule(): void {
    window.clearTimeout(this.packPollTimer);
    this.unchangedPolls = 0;
    this.incomingPack = undefined;
    this.checkPackState = false;
    window.clearTimeout(this.packTimer);
    this.lastPack = undefined;
    this.nextFullSync = 0;
    this.packDue = false;
  }

  schedulePackPoll(immediate = false): void {
    window.clearTimeout(this.packPollTimer);
    if (!this.settings.packSync || this.settings.syncMode !== "cloud" || this.unloading || this.quitting) return;
    if (immediate) this.unchangedPolls = 0;
    const delay = document.hidden ? 60_000 : Math.min(30_000, 5000 * 2 ** this.unchangedPolls);
    this.packPollTimer = window.setTimeout(async () => {
      try {
        await this.pollPack();
      } catch (error) {
        this.addLog(`PackSync check failed: ${String(error)}`, "WARN");
      } finally {
        this.schedulePackPoll();
      }
    }, immediate ? 150 : delay);
  }

  private async applyIncomingPack(bytes: ArrayBuffer): Promise<boolean> {
    const previous = this.lastPack;
    if (!previous || !this.settings.packSync || this.packDue || Date.now() >= this.nextFullSync ||
        previous.provider !== this.settings.provider || previous.folder !== this.settings.remoteFolder ||
        this.settings.syncRecoveryPending || this.queuedNoteUploads.size || this.editingDelay > 0) return false;
    const password = this.settings.encryptionPassword;
    const packet = password ? await decryptFile(bytes, password) : bytes;
    const view = await PackView.open([], async () => { throw new Error("Missing PackSync base."); }, packet);
    const files = view.list();
    // Removals, conflicts and large batches go through the normal confirmation and backup checks.
    if (view.shouldFlush(this.settings.packIntervalMinutes, this.settings.packSizeKiB, this.settings.packEditsPerFile) || files.length !== view.paths.length ||
        files.length >= LARGE_SYNC_FILE_COUNT) return false;
    const baseline = this.settings.baseline;
    const paths = new Set(view.paths);
    if (previous.paths.some(path => !paths.has(path))) return false;
    const bases = new Map(previous.bases);
    let cachedBytes = [...bases.values()].reduce((total, data) => total + data.byteLength, 0);
    const updates = [];
    for (const remote of files) {
      const path = remote.path;
      const before = baseline[path];
      if (before && sameSignature(before.remote, remote)) continue;
      if (before?.deletedOnDevice || this.settings.pendingLocalFiles[path]) return false;
      if (!this.shouldSync(path, remote.size) || this.isPluginFile(path) || !path.toLowerCase().endsWith(".md")) return false;
      const current = this.app.vault.getAbstractFileByPath(path);
      if (before ? !(current instanceof TFile) || !sameSignature(before.local, current.stat) : current !== null) return false;
      if (this.editedDuringSync.has(path) || this.notesAwaitingSave.has(path)) return false;
      let data: ArrayBuffer;
      try {
        data = await view.read(path, current ? async () => {
          const cached = bases.get(path);
          if (cached) return cached;
          const original = await this.readLocal(path);
          if (cachedBytes + original.byteLength <= 2 * 1024 * 1024) {
            bases.set(path, original);
            cachedBytes += original.byteLength;
          }
          return original;
        } : undefined);
      } catch {
        // A cumulative patch may require the original cloud file after missed edits.
        return false;
      }
      updates.push({ path, before, remote, data });
    }
    for (const { path, before, remote, data } of updates) {
      const check = () => {
        if (this.cancelSyncRequested || this.unloading || baseline !== this.settings.baseline) throw new Error("SYNC_CANCELLED");
        const current = this.app.vault.getAbstractFileByPath(path);
        if (this.editedDuringSync.has(path) || this.notesAwaitingSave.has(path) ||
            (before ? !(current instanceof TFile) || !sameSignature(current.stat, before.local) : current !== null)) {
          throw new LocalEditDuringSync(path);
        }
      };
      try {
        check();
        await this.applySyncChange(path, () => this.writeLocal(path, data, check, remote.mtime));
      } catch (error) {
        if (error instanceof LocalEditDuringSync) {
          this.syncPending = true;
          return false;
        }
        throw error;
      }
      const saved = this.app.vault.getAbstractFileByPath(path);
      if (!(saved instanceof TFile)) return false;
      baseline[path] = { local: { mtime: saved.stat.mtime, size: saved.stat.size }, remote };
    }
    this.lastPack = { ...previous, bytes, paths: view.paths, bases };
    if (updates.length) this.addLog(`PackSync applied ${updates.length} local note updates.`);
    return true;
  }

  private async pollPack(): Promise<void> {
    if (!this.settings.packSync || this.settings.syncMode !== "cloud" || this.settings.distributeFiles || this.settings.distributionMembers ||
        this.settings.conflictAction !== "keep-newer" || this.quitting || this.unloading || this.isSyncing ||
        this.syncQueued || this.packPollRunning || this.editingDelay > 0 || this.encryptionConversionInProgress ||
        this.batteryPauseActive || networkIsOffline() || (this.settings.pauseOnWeakInternet && internetIsWeak())) return;
    this.packPollRunning = true;
    try {
      const previous = this.lastPack;
      if (!previous) this.checkPackState = true;
      if (previous && previous.folder === this.settings.remoteFolder && previous.provider === this.settings.provider &&
          Date.now() < this.nextFullSync) {
        const bytes = await this.createSyncProvider(previous.provider).read(previous.path);
        const old = new Uint8Array(previous.bytes);
        if (this.lastPack !== previous || this.isSyncing || this.activeSync || this.unloading || this.quitting) return;
        if (bytes.byteLength === old.length && new Uint8Array(bytes).every((byte, index) => byte === old[index])) {
          this.unchangedPolls = Math.min(3, this.unchangedPolls + 1);
          return;
        }
        this.unchangedPolls = 0;
        this.incomingPack = bytes;
      }
    } catch {
      // A failed read requires checking the state, not forcing a package flush.
      this.checkPackState = true;
    } finally {
      this.packPollRunning = false;
    }
    try {
      if (!this.isSyncing && this.settings.packSync && this.settings.syncMode === "cloud") await this.syncNow(false, false, true);
    } finally {
      this.incomingPack = undefined;
    }
  }

  private async syncProvider(
    provider: CloudProvider,
    baseline: PluginSettings["baseline"],
    manual: boolean,
    group?: DistributedProvider,
  ): Promise<{ uploaded: number; downloaded: number; conflicts: string[] }> {
    const { encryptionPassword: password, encryptionMethod: method, encryptedFolderNameLimit: folderLimit } = this.settings;
    const originalBaseline = this.settings.baseline;
    const folderTooLong = (path: string) => !!password && vaultFolderExceedsEncryptionLimit(path, method, folderLimit);
    const getEligibleLocalFiles = async () => (await this.getLocalFiles()).filter((file) => !folderTooLong(file.path));
    const queuedUploads = new Set(this.queuedNoteUploads);
    const deferred = (path: string) => this.editedDuringSync.has(path) || this.notesAwaitingSave.has(path);
    const existingRemotePaths = new Map<string, string>();
    let remoteChanged = false;
    const remotePath = (path: string) => password ? encryptPath(path, password, method) : Promise.resolve(path);
    const listRemote = async () => {
      const files = await provider.list();
      const mapped = await Promise.all(files.map(async (file) => {
        const path = password ? await decryptPath(file.path, password) : file.path;
        existingRemotePaths.set(path, file.path);
        return { ...file, path };
      }));
      return mapped;
    };
    const readPhysical = async (path: string) => {
      const remoteData = await provider.read(existingRemotePaths.get(path) ?? await remotePath(path));
      return password ? decryptFile(remoteData, password) : remoteData;
    };
    let rawPacket: ArrayBuffer | undefined;
    const writePhysical = async (path: string, data: ArrayBuffer, mtime: number) => {
      const oldPath = existingRemotePaths.get(path);
      const encryptedPath = path === PACK_PATH && oldPath ? oldPath : await remotePath(path);
      const content = password ? await encryptFileWithMethod(data, password, method) : data;
      if (deferred(path)) throw new LocalEditDuringSync(path);
      await provider.write(encryptedPath, content, mtime);
      if (path === PACK_PATH) rawPacket = content;
      if (password && oldPath && oldPath !== encryptedPath) await provider.delete(oldPath);
      existingRemotePaths.set(path, encryptedPath);
      remoteChanged = true;
    };
    const deletePhysical = async (path: string) => {
      await provider.delete(existingRemotePaths.get(path) ?? await remotePath(path));
      remoteChanged = true;
    };
    let localFiles = await getEligibleLocalFiles();
    let allRemoteFiles = await listRemote();
    if (this.settings.autoConnectVault && !password && allRemoteFiles.some(file => /^(~mcs1~|~ossl~)/.test(file.path))) {
      throw new Error("Encrypted files found. Enter the password from the first device before syncing.");
    }
    if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
    const allPaths = new Set([
      ...this.app.vault.getFiles().map((file) => file.path),
      ...allRemoteFiles.map((file) => file.path),
    ]);
    const overlongPaths = [...allPaths].filter(pathHasOverlongSegment);
    if (overlongPaths.length > 0) {
      this.notify(`Skipped ${overlongPaths.length} file(s): a file or folder name exceeds ${MAX_PATH_SEGMENT_BYTES} UTF-8 bytes.`);
    }
    const skippedFolderPaths = [...allPaths].filter(folderTooLong);
    if (skippedFolderPaths.length > 0) {
      const message = `Skipped ${skippedFolderPaths.length} file(s): an encrypted folder name would exceed ${folderLimit} characters.`;
      this.notify(message, "WARN");
    }
    // A durable cloud marker lets another device distinguish a complete
    // vault from a listing left behind by an interrupted upload/download.
    const syncStatePath = ".ocs-system/sync-state.json";
    const syncStateRemotePath = existingRemotePaths.get(syncStatePath) ?? await remotePath(syncStatePath);
    group?.pin(syncStateRemotePath);
    let interruptedRemoteSync = false;
    let packDisabled = false;
    const existingSyncState = allRemoteFiles.find((file) => file.path === syncStatePath);
    if (existingSyncState) {
      try {
        const encoded = await provider.read(existingRemotePaths.get(syncStatePath) ?? syncStateRemotePath);
        const plain = password ? await decryptFile(encoded, password) : encoded;
        const state = JSON.parse(new TextDecoder().decode(plain)) as { status?: unknown; deviceId?: unknown; distribution?: string; packDisabled?: boolean };
        packDisabled = state.packDisabled === true;
        if (state.distribution && (!group || state.distribution.split(",").some((kind) => !this.settings.distributionMembers.split(",").includes(kind)))) {
          throw new ProviderSyncError(new Error("Connect all distributed providers and enable file distribution on this device."));
        }
        interruptedRemoteSync = state.status === "in-progress";
        if (interruptedRemoteSync && state.deviceId !== this.settings.deviceId) {
          throw new Error("SYNC_INCOMPLETE_REMOTE");
        }
      } catch (error) {
        if (error instanceof LowBatteryError || error instanceof WeakInternetError || error instanceof ProviderSyncError || (error instanceof Error && error.message === "SYNC_INCOMPLETE_REMOTE")) throw error;
        throw new Error("Cannot verify the cloud sync state. Resolve .ocs-system/sync-state.json before syncing.");
      }
    }
    this.checkPackState = false;
    const disabling = !this.settings.packSync && this.settings.packDisableAt > 0;
    const enabling = this.settings.packSync && this.settings.packEnableRequested;
    if (disabling) packDisabled = true;
    if (enabling) packDisabled = false;
    const peerDisabled = packDisabled && this.settings.packSync && !existingRemotePaths.has(PACK_PATH);
    if (peerDisabled) {
      this.settings.packSync = false;
      this.resetPackSchedule();
      await this.saveSettings();
      this.settingsTab?.refreshPackSettings();
      this.addLog("PackSync was disabled on another device. Running normal cloud sync.");
    }
    const writeSyncState = async (status: "in-progress" | "complete") => {
      const data = toArrayBuffer(new TextEncoder().encode(JSON.stringify({
        status,
        packDisabled: packDisabled || undefined,
        deviceId: this.settings.deviceId,
        distribution: group && (this.settings.distributeFiles || status === "in-progress") ? this.settings.distributionMembers : undefined,
        updatedAt: Date.now(),
      })));
      await provider.write(syncStateRemotePath, password ? await encryptFileWithMethod(data, password, method) : data, Date.now());
    };
    const removePackage = async () => {
      // Publish an explicit shutdown before the package vanishes. Routine flushes also remove it.
      if (disabling && !provider.commit) await writeSyncState("in-progress");
      await deletePhysical(PACK_PATH);
    };
    if (enabling && !interruptedRemoteSync) await writeSyncState("complete");
    const packEnabled = this.settings.packSync && !group && this.settings.conflictAction === "keep-newer" && !interruptedRemoteSync;
    const { packIntervalMinutes: interval, packSizeKiB, packEditsPerFile } = this.settings;
    const packPath = existingRemotePaths.get(PACK_PATH);
    let packet: ArrayBuffer | undefined;
    if (packPath) {
      rawPacket = await provider.read(packPath);
      packet = password ? await decryptFile(rawPacket, password) : rawPacket;
    }
    const legacy = packet && JSON.parse(new TextDecoder().decode(packet)).version === 1;
    if (legacy) {
      await syncPack({
        baseline, local: localFiles, remote: allRemoteFiles, enabled: false, flush: true, interval,
        eligible: path => !folderTooLong(path) && this.shouldSync(path, 0),
        readLocal: path => this.readLocal(path), readRemote: readPhysical,
        writeLocal: async () => { throw new Error("Unexpected legacy PackSync download."); },
        writeRemote: writePhysical, removePack: removePackage, schedule: () => {},
      });
      allRemoteFiles = await listRemote();
      packet = undefined;
    }
    const view = packEnabled || packet ? await PackView.open(allRemoteFiles, readPhysical, packet) : undefined;
    if (view && view.paths.some(path => !this.shouldSync(path, 0) || folderTooLong(path))) {
      throw new Error("PackSync includes an excluded path. Apply it on the originating device first.");
    }
    if (packEnabled && view) {
      this.nextFullSync = Math.min(this.nextFullSync || Infinity, view.deadline(interval));
    }
    const fullPass = !packEnabled || this.quitting || this.packDue || Date.now() >= this.nextFullSync ||
      !!view?.shouldFlush(interval, packSizeKiB, packEditsPerFile) || !!legacy;
    const checkPack = () => {
      if (this.cancelSyncRequested || this.settings.baseline !== originalBaseline) throw new Error("SYNC_CANCELLED");
      this.checkCloudConnection();
    };
    const applyPack = async (pack: PackView) => {
      checkPack();
      await pack.apply(async (path, data, time) => {
        checkPack();
        await writePhysical(path, data, time);
      }, async path => {
        checkPack();
        await deletePhysical(path);
      });
      if (packet) await removePackage();
      this.lastPack = undefined;
      window.clearTimeout(this.packTimer);
      this.packDue = false;
      this.nextFullSync = Date.now() + interval * 60_000;
      this.addLog("PackSync applied. Synchronizing the entire vault.");
    };
    if (view && fullPass) {
      await applyPack(view);
      if (remoteChanged) {
        allRemoteFiles = await listRemote();
        const applied = new Map(view.list().map(file => [file.path, file]));
        for (const file of allRemoteFiles) {
          const previous = baseline[file.path];
          const virtual = applied.get(file.path);
          if (previous && virtual?.revision?.startsWith("pack:") && sameSignature(previous.remote, virtual)) {
            baseline[file.path] = { ...previous, remote: file };
          }
        }
      }
    }
    let staging = fullPass ? undefined : view;
    if (staging) {
      await staging.verifyDeletions();
      allRemoteFiles = staging.list();
    }
    const readRemoteData = (path: string) => {
      if (!staging) return readPhysical(path);
      const local = localByPath.has(path) ? () => readUnedited(path) : undefined;
      return staging.read(path, local);
    };
    const writeRemoteData = async (path: string, data: ArrayBuffer, mtime: number) => {
      if (!staging) return writePhysical(path, data, mtime);
      if (deferred(path)) throw new LocalEditDuringSync(path);
      await staging.stage(path, data, mtime);
    };
    const deleteRemoteData = async (path: string) => {
      if (!staging) return deletePhysical(path);
      await staging.stage(path, null, Date.now());
    };
    const eligibleRemote = (file: LocalFile) => !folderTooLong(file.path) && this.shouldSync(file.path, file.size);
    // A size filter can hide just one side of a pair. Never interpret that
    // as a deletion, or overwrite the excluded version from the other side.
    const skipped = new Set(allRemoteFiles.filter(file => !eligibleRemote(file)).map(file => file.path));
    for (const file of this.app.vault.getFiles()) {
      if (!this.shouldSync(file.path, file.stat.size)) skipped.add(file.path);
    }
    localFiles = localFiles.filter(file => !skipped.has(file.path));
    const remoteFiles = allRemoteFiles.filter(file => !skipped.has(file.path));
    // Upgrade old Dropbox snapshots without reporting the entire vault as
    // changed solely because the previous version did not store revisions.
    for (const file of remoteFiles) {
      const entry = baseline[file.path];
      if (entry && !entry.remote.revision && file.revision?.startsWith("dropbox:") &&
          entry.remote.mtime === file.mtime && entry.remote.size === file.size && !entry.deletedOnDevice) {
        baseline[file.path] = { ...entry, remote: { ...entry.remote, revision: file.revision } };
      }
    }
    const firstMobileJoin = Platform.isMobile && !Object.keys(baseline).length && remoteFiles.length > 0;
    const remotePaths = new Set(remoteFiles.map(file => file.path));
    const pending = { ...this.settings.pendingLocalFiles };
    if (firstMobileJoin && localFiles.length) {
      const backup = await createVaultBackup(this.app.vault.adapter, localFiles, "before-sync", () => this.cancelSyncRequested);
      this.addLog(`Saved the phone's files before joining the cloud vault: ${backup}.`);
      for (const file of localFiles) {
        if (!remotePaths.has(file.path)) pending[file.path] = { size: file.size, mtime: file.mtime };
      }
    }
    const held = new Set<string>();
    const joiningPaths = new Set<string>();
    for (const file of localFiles) {
      if (!Object.prototype.hasOwnProperty.call(pending, file.path)) continue;
      if (!sameSignature(file, pending[file.path])) delete pending[file.path];
      else if (remotePaths.has(file.path)) joiningPaths.add(file.path);
      else held.add(file.path);
    }
    if (held.size) {
      localFiles = localFiles.filter(file => !held.has(file.path));
      this.addLog(`Kept ${held.size} pre-existing phone files local until edited.`);
    }
    this.settings.pendingLocalFiles = pending;
    if (firstMobileJoin) await this.saveSettings();
    this.addLog(`Found ${localFiles.length} local and ${remoteFiles.length} remote files to compare.`);
    const localByPath = new Map(localFiles.map((file) => [file.path, file]));
    const checkUnedited = (path: string) => {
      const expected = localByPath.get(path);
      const current = this.app.vault.getAbstractFileByPath(path);
      if (deferred(path) || (expected && (!(current instanceof TFile) || !sameSignature(expected, current.stat))) ||
          (!expected && current instanceof TFile)) {
        if (!deferred(path)) this.syncPending = true;
        this.editedDuringSync.add(path);
        throw new LocalEditDuringSync(path);
      }
    };
    const checkPluginUnedited = async (path: string) => {
      const current = await this.app.vault.adapter.stat(path);
      const expected = localByPath.get(path);
      if (!this.shouldSyncPluginFile(path) || deferred(path) ||
          (current ? current.type !== "file" || !expected || !sameSignature(expected, current) : !!expected)) {
        this.editedDuringSync.add(path);
        this.syncPending = true;
        throw new LocalEditDuringSync(path);
      }
    };
    const readUnedited = async (path: string) => {
      if (this.isPluginFile(path)) await checkPluginUnedited(path);
      if (deferred(path)) throw new LocalEditDuringSync(path);
      const bytes = await this.readLocal(path);
      if (deferred(path)) throw new LocalEditDuringSync(path);
      return bytes;
    };
    const writeUnedited = (path: string, data: ArrayBuffer) =>
      this.applySyncChange(path, async () => {
        if (!this.isPluginFile(path)) {
          await this.writeLocal(path, data, () => checkUnedited(path), staging?.modifiedAt(path));
          return;
        }
        if (!this.shouldSync(path, data.byteLength)) throw new Error(`Refusing to write an excluded plugin file: ${path}`);
        await this.createPluginFolders(path);
        await checkPluginUnedited(path);
        await this.app.vault.adapter.writeBinary(path, data, { mtime: staging?.modifiedAt(path) });
      });
    const remoteByPath = new Map(remoteFiles.map((file) => [file.path, file]));
    const excludedFromBaseline = (path: string) => skipped.has(path) || folderTooLong(path) || (this.isPluginFile(path) && !this.shouldSyncPluginFile(path));
    const knownPaths = Object.keys(baseline).filter((path) => !excludedFromBaseline(path));
    const changedKnownPaths = knownPaths.filter((path) => {
      const previous = baseline[path];
      const local = localByPath.get(path);
      const remote = remoteByPath.get(path);
      if (!local && !remote) return false;
      if (!local || !remote) return true;
      return !sameSignature(local, previous.local) || !sameSignature(remote, previous.remote);
    });
    const changedKnownFiles = changedKnownPaths.length;
    const largeKnownChange = knownPaths.length > 0 && changedKnownFiles * 2 >= knownPaths.length;
    const otherChanges = changedKnownPaths.filter(path => {
      if (deferred(path) || (queuedUploads.has(path) && localByPath.has(path))) return false;
      // A flushed package replaces virtual revisions with physical provider revisions.
      // Compare both copies in synchronize, keeping deletion checks independent.
      if (peerDisabled && baseline[path].remote.revision?.startsWith("pack:") &&
          remoteByPath.has(path) && localByPath.has(path)) return false;
      return true;
    }).length;
    // A single note in a small vault can represent half or all of its contents.
    const singlePackEdit = (staging || peerDisabled || disabling) && changedKnownFiles === 1 &&
      localByPath.has(changedKnownPaths[0]) && remoteByPath.has(changedKnownPaths[0]);
    const needsMassChangeConfirmation = !singlePackEdit && otherChanges > 0 && otherChanges * 2 >= knownPaths.length;
    const { syncDeletions, confirmMassDeletions, deletionConfirmationThreshold } = this.settings;
    const canDeleteRemote = (path: string) => baseline[path]?.deletedOnDevice === this.settings.deviceId;
    const localDeletions = localFiles.filter((file) => !deferred(file.path) && !queuedUploads.has(file.path) && !remoteByPath.has(file.path) &&
      shouldPropagateDeletion(file, baseline[file.path]?.local, syncDeletions)).length;
    const remoteDeletions = new Set(remoteFiles.filter((file) => !deferred(file.path) && !localByPath.has(file.path) && canDeleteRemote(file.path) &&
      shouldPropagateDeletion(file, baseline[file.path]?.remote, syncDeletions)).map((file) => file.path));
    const deletions = localDeletions + remoteDeletions.size;
    const effectiveLimit = confirmMassDeletions ? deletionConfirmationThreshold : LARGE_SYNC_DELETION_COUNT - 1;
    const exceedsDeletionLimit = deletions > effectiveLimit;
    if (exceedsDeletionLimit || needsMassChangeConfirmation) {
      if (this.quitting || (!manual && !exceedsDeletionLimit)) throw new Error("SYNC_PROTECTED");
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");

      const warnings: string[] = [];
      if (exceedsDeletionLimit) {
        const fileCount = deletions === 1 ? "1 file" : `${deletions} files`;
        warnings.push(`This sync will delete ${fileCount} (${localDeletions} on this device and ${remoteDeletions.size} in the cloud), exceeding the safety limit of ${effectiveLimit}.`);
      }
      if (needsMassChangeConfirmation) {
        warnings.push(`This sync may change or remove ${otherChanges} of ${knownPaths.length} previously synced files.`);
      }
      const confirmed = await new Promise<boolean>((resolve) => {
        this.syncConfirmation = new ConfirmModal(this, warnings.join(" "), () => resolve(true), () => resolve(false),
          exceedsDeletionLimit ? "Confirm deletions" : "Continue");
        this.syncConfirmation.open();
      });
      this.syncConfirmation = undefined;
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      if (!confirmed) throw new Error(exceedsDeletionLimit ? "SYNC_DELETION_DECLINED" : "SYNC_PROTECTED");
    }
    if (this.settings.backupBeforeLargeSync) {
      let affectedFiles = changedKnownFiles;
      const remoteAtRisk: LocalFile[] = [];
      for (const file of localFiles) {
        if (!baseline[file.path]) affectedFiles++;
      }
      for (const file of remoteFiles) {
        const previous = baseline[file.path];
        const local = localByPath.get(file.path);
        if (!previous && !local) affectedFiles++;
        if (remoteDeletions.has(file.path)) {
          remoteAtRisk.push(file);
        } else if (local && (!previous || !sameSignature(file, previous.remote) || !sameSignature(local, previous.local))) {
          remoteAtRisk.push(file);
        }
      }
      if (largeKnownChange || affectedFiles >= LARGE_SYNC_FILE_COUNT || deletions >= LARGE_SYNC_DELETION_COUNT) {
        try {
          const { vault } = this.app;
          const localBackupFiles = new Map(vault.getFiles().map((file) => [file.path, { path: file.path }]));
          for (const file of localFiles.filter((file) => this.isPluginFile(file.path))) {
            localBackupFiles.set(file.path, file);
          }
          const path = await createVaultBackup(vault.adapter, [...localBackupFiles.values()], "before-sync",
            () => this.cancelSyncRequested, remoteAtRisk, readRemoteData);
          this.addLog(`Pre-sync backup saved to ${path}.`);
          this.notify("OCloudSync saved a backup before syncing.");
        } catch (error) {
          if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
          if (error instanceof LowBatteryError || error instanceof WeakInternetError || (error instanceof ProviderSyncError && error.transient)) throw error;
          const message = error instanceof Error ? error.message : String(error);
          throw new Error(`Sync stopped because the pre-sync backup failed: ${message}`);
        }
      }
    }
    if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
    if (!firstMobileJoin && this.settings.conflictAction === "prefer-local") {
      const primaryPath = ".ocs-system/primary-device.json";
      const markerExists = allRemoteFiles.some((file) => file.path === primaryPath);
      let primary: { deviceId?: unknown } | undefined;
      if (markerExists) {
        try {
          const remoteData = await provider.read(existingRemotePaths.get(primaryPath) ?? await remotePath(primaryPath));
          const markerData = password ? await decryptFile(remoteData, password) : remoteData;
          primary = JSON.parse(new TextDecoder().decode(markerData)) as { deviceId?: unknown };
        } catch (error) {
          if (error instanceof LowBatteryError || error instanceof WeakInternetError || error instanceof ProviderSyncError) throw error;
          throw new Error("Cannot verify the primary device marker. Resolve the cloud marker before using Prefer this device.");
        }
        if (primary.deviceId !== this.settings.deviceId) {
          throw new Error("Another device is already designated as primary. Only that device may use Prefer this device.");
        }
      } else {
        const marker = new TextEncoder().encode(JSON.stringify({ deviceId: this.settings.deviceId, claimedAt: Date.now() }));
        const markerBuffer = toArrayBuffer(marker);
        const encryptedMarker = password ? await encryptFileWithMethod(markerBuffer, password, method) : markerBuffer;
        const primaryRemotePath = await remotePath(primaryPath);
        await provider.write(primaryRemotePath, encryptedMarker, Date.now());
        remoteChanged = true;
        const verificationData = await provider.read(primaryRemotePath);
        const plainVerification = password ? await decryptFile(verificationData, password) : verificationData;
        primary = JSON.parse(new TextDecoder().decode(plainVerification)) as { deviceId?: unknown };
        if (primary.deviceId !== this.settings.deviceId) {
          throw new Error("Another device claimed primary status at the same time. This device is not primary.");
        }
      }
    }
    if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
    if (!staging && (!disabling || !packPath) && (!provider.commit || group)) await writeSyncState("in-progress");
    const crdtPrefix = async (path: string) => {
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(path)));
      let binary = "";
      for (const byte of digest) binary += String.fromCharCode(byte);
      const hash = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
      return `.my-cloud-sync-crdt/${hash}/`;
    };
    const crdtManagedPaths = new Set<string>();
    for (const remote of remoteFiles) {
      const path = remote.path;
      if (firstMobileJoin || this.settings.conflictAction !== "crdt" || !path.toLowerCase().endsWith(".md") || !localByPath.has(path)) continue;
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      if (deferred(path)) continue;
      // Applying a stale local text to the latest Yjs document would undo
      // incoming edits. Let the file synchronizer pull or three-way merge them.
      const previous = baseline[path];
      if (!previous || !sameSignature(previous.remote, remote) ||
          sameSignature(previous.local, localByPath.get(path)!)) continue;
      try {
        const prefix = await crdtPrefix(path);
        let stateFiles = allRemoteFiles.filter((file) => file.path.startsWith(prefix));
        const localText = new TextDecoder("utf-8", { fatal: true }).decode(await readUnedited(path));
        if (!stateFiles.length) {
          const remoteText = new TextDecoder("utf-8", { fatal: true }).decode(await readRemoteData(path));
          const seedPath = `${prefix}${crypto.randomUUID()}.yjs`;
          await writeRemoteData(seedPath, createCrdtSeed(remoteText), Date.now());
          existingRemotePaths.set(seedPath, await remotePath(seedPath));
          stateFiles = [{ path: seedPath, size: 0, mtime: Date.now(), isFolder: false }];
        }
        const updates = await Promise.all(stateFiles.map(async (stateFile) => {
          const encryptedUpdate = await provider.read(existingRemotePaths.get(stateFile.path) ?? await remotePath(stateFile.path));
          return password ? decryptFile(encryptedUpdate, password) : encryptedUpdate;
        }));
        const merged = mergeCrdtText(updates, localText);
        checkUnedited(path);
        if (merged.update.byteLength > 2) {
          const updatePath = `${prefix}${crypto.randomUUID()}.yjs`;
          await writeRemoteData(updatePath, merged.update, Date.now());
        }
        const mergedBytes = new TextEncoder().encode(merged.text);
        const mergedBuffer = toArrayBuffer(mergedBytes);
        if (merged.text !== localText) await writeUnedited(path, mergedBuffer);
        const remoteText = new TextDecoder("utf-8", { fatal: true }).decode(await readRemoteData(path));
        if (merged.text !== remoteText) await writeRemoteData(path, mergedBuffer, Date.now());
        crdtManagedPaths.add(path);
      } catch (error) {
        if (!(error instanceof LocalEditDuringSync)) throw error;
      }
    }
    const excludedBaseline = Object.entries(baseline).filter(([path]) => excludedFromBaseline(path));
    const result = await synchronize(
      localFiles.filter((file) => !crdtManagedPaths.has(file.path)),
      remoteFiles.filter((file) => !crdtManagedPaths.has(file.path)),
      baseline,
      readRemoteData,
      readUnedited,
      writeRemoteData,
      writeUnedited,
      async () => {
        if (staging?.shouldFlush(interval, packSizeKiB, packEditsPerFile)) {
          await applyPack(staging);
          staging = undefined;
        }
        return {
          localFiles: (await getEligibleLocalFiles()).filter(file => !skipped.has(file.path)),
          remoteFiles: (staging ? staging.list() : await listRemote()).filter(file => !skipped.has(file.path) && eligibleRemote(file)),
        };
      },
      this.settings.conflictAction,
      async (path) => {
        if (this.isPluginFile(path)) await checkPluginUnedited(path);
        else checkUnedited(path);
        await deleteRemoteData(path);
      },
      async (path) => {
        if (this.isPluginFile(path)) {
          await this.applySyncChange(path, async () => {
            await checkPluginUnedited(path);
            const { adapter } = this.app.vault;
            if (this.settings.syncDeleteLocation === "system" && await adapter.trashSystem(path)) return;
            await adapter.trashLocal(path);
          });
          return;
        }
        const file = this.app.vault.getAbstractFileByPath(path);
        if (!(file instanceof TFile)) return;
        checkUnedited(path);
        await this.applySyncChange(path, () => this.app.fileManager.trashFile(file));
      },
      syncDeletions,
      () => {
        if (this.cancelSyncRequested) return true;
        this.checkCloudConnection();
        return false;
      },
      Platform.isMobile ? Math.min(this.settings.syncConcurrency, 3) : this.settings.syncConcurrency,
      deferred,
      (path) => queuedUploads.has(path),
      (path) => !this.isPluginFile(path),
      canDeleteRemote,
      firstMobileJoin,
      crdtManagedPaths,
      joiningPaths,
    );
    if (this.settings.conflictAction === "crdt") {
      // Bootstrap CRDT state only for Markdown files that have converged to an
      // identical local and remote value. Other file types keep file-level sync.
      const refreshedRemote = await listRemote();
      const refreshedRemoteFiles = refreshedRemote.filter(file => !skipped.has(file.path) && eligibleRemote(file));
      const refreshedLocalFiles = await getEligibleLocalFiles();
      const refreshedLocalByPath = new Map(refreshedLocalFiles.map((file) => [file.path, file]));
      for (const remote of refreshedRemoteFiles) {
        const path = remote.path;
        if (deferred(path) || !path.toLowerCase().endsWith(".md") || !refreshedLocalByPath.has(path)) continue;
        const prefix = await crdtPrefix(path);
        if (refreshedRemote.some((file) => file.path.startsWith(prefix))) continue;
        if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
        const localData = await this.readLocal(path);
        const remoteData = await readRemoteData(path);
        if (deferred(path)) continue;
        const localBytes = new Uint8Array(localData);
        const remoteBytes = new Uint8Array(remoteData);
        if (localBytes.length !== remoteBytes.length || !localBytes.every((byte, index) => byte === remoteBytes[index])) continue;
        const text = new TextDecoder("utf-8", { fatal: true }).decode(localData);
        await writeRemoteData(`${prefix}${crypto.randomUUID()}.yjs`, createCrdtSeed(text), Date.now());
      }
    }
    if (staging) {
      checkPack();
      if (staging.dirty || !packet || enabling) {
        this.unchangedPolls = 0;
        this.schedulePackPoll();
        const bytes = staging.serialize();
        await writePhysical(PACK_PATH, bytes, Date.now());
        await provider.commit?.();
      }
      const path = existingRemotePaths.get(PACK_PATH);
      this.lastPack = path && rawPacket && !this.editedDuringSync.size && !result.conflicts.length
        ? { path, bytes: rawPacket, folder: this.settings.remoteFolder, provider: this.settings.provider, paths: staging.paths, bases: new Map() }
        : undefined;
      window.clearTimeout(this.packTimer);
      this.packTimer = window.setTimeout(() => {
        this.packDue = true;
        if (this.isSyncing) this.syncPending = true;
        else void this.syncNow(false, true, true);
      }, Math.max(0, this.nextFullSync - Date.now()));
    } else if (group) {
      const moved = await group.rebalance(() => {
        if (this.cancelSyncRequested || this.settings.baseline !== originalBaseline) throw new Error("SYNC_CANCELLED");
        this.checkCloudConnection();
      }, async (file) => {
        if (!this.settings.distributeFiles) return true;
        const path = password ? await decryptPath(file.path, password) : file.path;
        return path.startsWith(".my-cloud-sync-crdt/") || eligibleRemote({ ...file, path });
      }).catch((error) => {
        if (error instanceof LowBatteryError || error instanceof WeakInternetError || error instanceof RemoteRevisionChanged || error instanceof DropboxRevisionChanged) throw error;
        throw new ProviderSyncError(error);
      });
      for (const { before, after } of moved) {
        const path = password ? await decryptPath(after.path, password) : after.path;
        const entry = baseline[path];
        if (entry && sameSignature(entry.remote, before)) {
          entry.remote = { size: after.size, mtime: after.mtime, revision: after.revision };
        }
      }
      if (moved.length) this.addLog(`Relocated and verified ${moved.length} cloud files.`);
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      await writeSyncState("complete");
    } else if (provider.commit) {
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      if (remoteChanged || interruptedRemoteSync || disabling || enabling) await writeSyncState("complete");
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      await provider.commit();
    } else {
      await writeSyncState("complete");
    }
    if (disabling) {
      this.settings.packDisableAt = 0;
      this.addLog("PackSync disabled. Full cloud sync finished.");
    }
    if (enabling) this.settings.packEnableRequested = false;
    for (const [path, entry] of excludedBaseline) baseline[path] = entry;
    for (const path of joiningPaths) {
      if (baseline[path] && !deferred(path)) delete pending[path];
    }
    for (const path of queuedUploads) {
      if (!deferred(path)) this.queuedNoteUploads.delete(path);
    }
    if (this.editedDuringSync.size > 0) this.addLog("Local edits made during sync were kept for the next sync.");
    return result;
  }

  cancelSync(): void {
    if (!this.isSyncing && this.syncQueued) {
      this.clearEditingRetry();
      this.networkRetry = undefined;
      this.clearNetworkRetryTimer();
      if (this.syncDebounceId !== null) {
        window.clearTimeout(this.syncDebounceId);
        this.syncDebounceId = null;
      }
      this.settings.syncRecoveryPending = false;
      this.updateSyncToggleButton();
      void this.saveSettings().catch((error) => console.error("Could not save cancellation", error));
      this.notify("Queued sync cancelled.");
      return;
    }
    if (!this.isSyncing) {
      this.notify("No sync is running.");
      return;
    }
    this.clearEditingRetry();
    this.cancelSyncRequested = true;
    this.pendingLanRequest?.(false);
    this.engineRunner.cancel();
    this.syncConfirmation?.close();
    this.syncPending = false;
    if (this.syncDebounceId !== null) {
      window.clearTimeout(this.syncDebounceId);
      this.syncDebounceId = null;
    }
    this.notify(this.settings.syncMode === "syncthing"
      ? "Queued requests cancelled. Syncthing may finish the scan already sent."
      : "Stopping after the current file operations finish…");
  }

  get encryptionConversionInProgress(): boolean {
    return this.isChangingEncryption || this.settings.encryptionMigrationPending;
  }

  get syncRunning(): boolean { return this.isSyncing; }

  get syncWaitingForNetwork(): boolean { return this.networkRetry !== undefined; }

  get syncQueued(): boolean { return this.syncWaitingForNetwork || this.editingRetry !== undefined; }

  private openPluginSettings(): void {
    const settingManager = (this.app as typeof this.app & {
      setting?: { open: () => void; openTabById: (id: string) => void };
    }).setting;
    if (!settingManager) {
      this.notify("Could not open plugin settings.", "ERROR");
      return;
    }
    settingManager.open();
    settingManager.openTabById(this.manifest.id);
  }

  bindSyncToggleButton(button: { setButtonText: (text: string) => unknown; setCta: () => unknown; removeCta: () => unknown }): void {
    this.syncToggleButton = button;
    this.updateSyncToggleButton();
  }

  private updateSyncToggleButton(): void {
    if (!this.syncToggleButton) return;
    this.syncToggleButton.setButtonText(this.isSyncing ? "Cancel sync" : this.syncQueued ? "Cancel queued sync" : "Start sync");
    if (this.isSyncing || this.syncQueued) this.syncToggleButton.removeCta();
    else this.syncToggleButton.setCta();
  }

  async encryptRemoteStorage(newPassword: string): Promise<"complete" | "cancelled" | "unchanged"> {
    if (this.settings.syncMode !== "cloud") throw new Error("Cloud encryption applies in Cloud provider mode.");
    if (this.settings.distributionMembers || this.settings.distributeFiles) {
      throw new Error("Turn off distribution and sync to the primary cloud before changing encryption.");
    }
    if (this.isChangingEncryption) return "cancelled";
    this.isChangingEncryption = true;
    try {
      while (this.isSyncing) await new Promise((resolve) => window.setTimeout(resolve, 100));
      await this.storageUsageRequest?.task;
      const settings = this.settings;
      if (settings.autoConnectVault && !settings.encryptionPassword && newPassword && !settings.encryptionMigrationPending) {
        await this.connectVault(newPassword, true);
        if (settings.encryptionPassword === newPassword) return "complete";
      }
      const {
        encryptionPassword: oldPassword,
        encryptionMethod: oldMethod,
        encryptionMethodTarget: targetMethod,
        encryptionMigrationPending: wasPending,
        encryptedFolderNameLimit: folderLimit,
        provider: providerKind,
        remoteFolder,
        baseline,
      } = settings;
      if (!wasPending && oldPassword === newPassword && oldMethod === targetMethod) return "unchanged";

      if (oldPassword || newPassword || wasPending) {
        const provider = this.createSyncProvider(providerKind);
        const files = await provider.list();
        if (files.length > 0) {
          const message = oldPassword === newPassword
            ? `Rewrite ${files.length} cloud file(s) using the selected encryption format?`
            : newPassword
              ? `${oldPassword ? "Re-encrypt" : "Encrypt"} ${files.length} cloud file(s) and their names with the new password?`
              : `Decrypt ${files.length} cloud file(s) and their names to remove the encryption password?`;
          const confirmed = await new Promise<boolean>((resolve) => {
            new ConfirmModal(this, message, () => resolve(true), () => resolve(false), "Yes", "No").open();
          });
          if (!confirmed) return "cancelled";
          if (settings.provider !== providerKind || settings.remoteFolder !== remoteFolder ||
              settings.baseline !== baseline || settings.encryptionMethodTarget !== targetMethod) {
            throw new Error("Cloud storage or encryption settings changed. Apply the password again.");
          }
          await this.reencryptCloudFiles(provider, files, oldPassword, newPassword, targetMethod, folderLimit);
          await provider.commit?.();
        }
        if (settings.autoConnectVault) {
          const directory = this.discoveryProvider(DIRECTORY);
          await directory.list();
          await registerVault(directory, remoteFolder, newPassword, targetMethod);
        }
      }

      const migrationPending = settings.encryptionMigrationPending;
      settings.encryptionPassword = newPassword;
      settings.encryptionMethod = targetMethod;
      settings.encryptionMigrationPending = false;
      settings.baseline = {};
      try {
        await this.saveSettings();
      } catch (error) {
        settings.encryptionPassword = oldPassword;
        settings.encryptionMethod = oldMethod;
        settings.encryptionMigrationPending = migrationPending;
        settings.baseline = baseline;
        throw error;
      }
      return "complete";
    } finally {
      this.isChangingEncryption = false;
      this.scheduleNetworkRetry();
      this.scheduleEditingRetry();
      this.closeGitCacheOnUnload();
    }
  }

  private async reencryptCloudFiles(
    provider: CloudProvider,
    files: LocalFile[],
    oldPassword: string,
    newPassword: string,
    targetMethod: EncryptionMethod,
    folderLimit: number,
  ): Promise<void> {
    const paths = [];
    for (const file of files) {
      let logicalPath: string;
      try { logicalPath = await decryptPath(file.path, oldPassword); }
      catch { logicalPath = await decryptPath(file.path, newPassword); }
      if (newPassword && vaultFolderExceedsEncryptionLimit(logicalPath, targetMethod, folderLimit)) {
        throw new Error(`The encrypted folder name in "${logicalPath}" would exceed ${folderLimit} characters. Increase the limit before converting remote storage.`);
      }
      paths.push({ file, logicalPath });
    }

    this.notify("Converting remote storage encryption…");
    const wasPending = this.settings.encryptionMigrationPending;
    this.settings.encryptionMigrationPending = true;
    try {
      await this.saveSettings();
    } catch (error) {
      this.settings.encryptionMigrationPending = wasPending;
      throw error;
    }
    for (const { file, logicalPath } of paths) {
      const data = await provider.read(file.path);
      let plain: ArrayBuffer;
      try { plain = await decryptFile(data, oldPassword || newPassword); }
      catch { plain = await decryptFile(data, newPassword); }
      const newRemotePath = newPassword ? await encryptPath(logicalPath, newPassword, targetMethod) : logicalPath;
      const output = newPassword ? await encryptFileWithMethod(plain, newPassword, targetMethod) : plain;
      await provider.write(newRemotePath, output, file.mtime);
      if (newRemotePath !== file.path) await provider.delete(file.path);
    }
  }
}

class ConfirmModal extends Modal {
  private settled = false;
  constructor(
    private readonly plugin: MyCloudSyncPlugin,
    private readonly message: string,
    private readonly confirm: () => void | Promise<void>,
    private readonly cancel: () => void = () => {},
    private readonly confirmLabel = "OK",
    private readonly cancelLabel = "Cancel",
  ) {
    super(plugin.app);
  }

  onOpen(): void {
    this.plugin.addLog(this.message, "WARN");
    this.contentEl.createEl("p", { text: this.message });
    const buttons = this.contentEl.createDiv({ cls: "modal-button-container" });
    const cancel = buttons.createEl("button", { text: this.cancelLabel });
    cancel.addEventListener("click", () => {
      this.settled = true;
      this.close();
      this.cancel();
    });
    const ok = buttons.createEl("button", { text: this.confirmLabel, cls: "mod-cta" });
    ok.addEventListener("click", () => {
      this.settled = true;
      this.close();
      void this.confirm();
    });
  }

  onClose(): void {
    if (!this.settled) this.cancel();
    this.contentEl.empty();
  }
}

class PluginExclusionsModal extends Modal {
  private closed = false;

  constructor(
    app: Plugin["app"],
    private readonly plugin: MyCloudSyncPlugin,
    private readonly onSaved: () => void,
  ) {
    super(app);
  }

  onOpen(): void {
    this.setTitle("Excluded community plugins");
    const toggles = new Map<string, import("obsidian").ToggleComponent>();
    let ids = parsePluginIds(this.plugin.settings.excludedPluginIds);
    let updateText = (_value: string) => {};
    new Setting(this.contentEl)
      .setName("Plugin IDs")
      .setDesc("Select plugins below or enter their IDs one per line.")
      .addTextArea((text) => {
        updateText = (value) => { text.setValue(value); };
        text.setValue([...ids].join("\n")).onChange((value) => {
          ids = parsePluginIds(value);
          for (const [id, toggle] of toggles) toggle.setValue(ids.has(id));
        });
      });

    const list = this.contentEl.createDiv();
    const status = list.createEl("p", { text: "Loading installed plugins…" });
    const buttons = this.contentEl.createDiv({ cls: "modal-button-container" });
    const cancel = buttons.createEl("button", { text: "Cancel" });
    const save = buttons.createEl("button", { text: "Save exclusions", cls: "mod-cta" });
    cancel.onclick = () => this.close();
    save.onclick = async () => {
      save.disabled = true;
      cancel.disabled = true;
      const previous = this.plugin.settings.excludedPluginIds;
      this.plugin.settings.excludedPluginIds = [...ids].join("\n");
      try {
        await this.plugin.saveSettings();
        this.onSaved();
        if (!this.closed) this.close();
      } catch {
        this.plugin.settings.excludedPluginIds = previous;
        this.plugin.notify("Could not save plugin exclusions.", "ERROR");
        save.disabled = false;
        cancel.disabled = false;
      }
    };

    void this.plugin.listInstalledPlugins().then((plugins) => {
      if (this.closed) return;
      if (!plugins.length) {
        status.textContent = "No installed community plugins found.";
        return;
      }
      status.remove();
      for (const { id, name } of plugins) {
        const key = id.toLowerCase();
        new Setting(list).setName(name).setDesc(id).addToggle((toggle) => {
          toggles.set(key, toggle);
          toggle.setTooltip(`Exclude ${name} from sync`).setValue(ids.has(key)).onChange((excluded) => {
            if (excluded) ids.add(key);
            else ids.delete(key);
            updateText([...ids].join("\n"));
          });
        });
      }
    }).catch(() => {
      if (!this.closed) status.textContent = "Could not read the installed plugins. Enter their IDs above.";
    });
  }

  onClose(): void {
    this.closed = true;
    this.contentEl.empty();
  }
}

class MyCloudSyncSettingTab extends PluginSettingTab {
  private readonly plugin: MyCloudSyncPlugin;
  private currentPage: "main" | "pro" | "log" | "export" = "main";

  constructor(app: Plugin["app"], plugin: MyCloudSyncPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  refreshPackSettings(): void {
    if (this.currentPage === "pro" && this.containerEl.isShown()) this.display();
  }

  refreshProviderSettings(): void {
    if (this.currentPage === "main" && this.containerEl.isShown()) this.display();
  }

  display(): void {
    const { containerEl } = this;
    containerEl.addClass("ocs-settings");
    this.plugin.setLogView();
    containerEl.empty();
    new Setting(containerEl).setName(this.plugin.manifest.name).setHeading();
    const pageNav = new Setting(containerEl);
    pageNav.settingEl.addClass("ocs-page-nav");
    pageNav.infoEl.hide();
    pageNav
      .addButton((button) => {
        button.setButtonText("Main");
        if (this.currentPage === "main") button.setCta();
        else button.removeCta();
        return button
        .onClick(() => {
          this.currentPage = "main";
          this.display();
        });
      })
      .addButton((button) => {
        button.setButtonText("Pro settings");
        if (this.currentPage === "pro") button.setCta();
        else button.removeCta();
        return button.onClick(() => {
          this.currentPage = "pro";
          this.display();
        });
      })
      .addButton((button) => {
        button.setButtonText("Log");
        if (this.currentPage === "log") button.setCta();
        else button.removeCta();
        return button.onClick(() => {
          this.currentPage = "log";
          this.display();
        });
      })
      .addButton((button) => {
        button.setButtonText("Export");
        if (this.currentPage === "export") button.setCta();
        else button.removeCta();
        return button.onClick(() => {
          this.currentPage = "export";
          this.display();
        });
      });

    if (this.currentPage === "log") {
      this.displayLog(containerEl);
      return;
    }

    if (this.currentPage === "pro") {
      this.displayProSettings(containerEl);
      return;
    }

    if (this.currentPage === "export") {
      this.displayExport(containerEl);
      return;
    }


    new Setting(containerEl)
      .setName("Sync mode")
      .addDropdown((dropdown) => dropdown
        .addOption("cloud", "Cloud provider")
        .addOption("syncthing", "Syncthing")
        .addOption("lan", "Local network (direct)")
        .addOption("external", "External sync engine (desktop)")
        .setValue(this.plugin.settings.syncMode)
        .onChange(async (value) => {
          try {
            await this.plugin.setSyncMode(value as PluginSettings["syncMode"]);
          } catch (error) {
            this.plugin.notify(error instanceof Error ? error.message : String(error), "ERROR");
          }
          this.display();
        }));

    if (this.plugin.settings.syncMode === "lan" || this.plugin.settings.syncMode === "external") {
      this.displayLocalTransport(containerEl);
      this.displaySyncTriggers(containerEl);
      this.displaySyncSetting(containerEl);
      return;
    }
    if (this.plugin.settings.syncMode === "syncthing") {
      this.displaySyncthingSettings(containerEl);
      this.displaySyncTriggers(containerEl);
      this.displaySyncSetting(containerEl);
      return;
    }

    new Setting(containerEl)
      .setName("Cloud provider")
      .setDesc("Choose a connected cloud service for this vault.")
      .addDropdown((dropdown) =>
        dropdown
          .addOption("webdav", "WebDAV (custom server)")
          .addOption("google-drive", "Google Drive")
          .addOption("s3", "S3-compatible storage (AWS, Cloudflare R2, MinIO, etc.)")
          .addOption("azure-blob", "Azure Blob Storage")
          .addOption("dropbox", "Dropbox")
          .addOption("onedrive", "OneDrive Personal (app folder)")
          .addOption("yandex-disk", "Yandex Disk")
          .addOption("pcloud", "pCloud")
          .addOption("webdis", "Webdis (Redis HTTP gateway)")
          .addOption("box", "Box")
          .addOption("github", "GitHub")
          .addOption("gitlab", "GitLab")
          .addOptions(Object.fromEntries(NAMED_WEBDAV_PROVIDERS.map((kind) => [kind, NAMED_WEBDAV_SETUP[kind].name])))
          .addOptions(Object.fromEntries(NAMED_S3_PROVIDERS.map(kind => [kind, NAMED_S3_SETUP[kind].name])))
          .setValue(this.plugin.settings.provider)
          .onChange(async (value) => {
            if (this.plugin.settings.distributionMembers || this.plugin.encryptionConversionInProgress || this.plugin.syncRunning) {
              dropdown.setValue(this.plugin.settings.provider);
              this.plugin.notify("Finish sync, encryption and consolidation before changing the primary provider.", "WARN");
              return;
            }
            const kind = PROVIDER_KINDS.find((provider) => provider === value);
            if (!kind) throw new Error(`Unsupported cloud provider: ${value}`);
            this.plugin.settings.provider = kind;
            this.plugin.settings.baseline = {};
            await this.plugin.saveSettings();
            this.display();
          })
      );

    new Setting(containerEl)
      .setName("Automatically switch cloud provider")
      .setDesc("If the active provider fails, try other configured providers. A successful provider becomes active.")
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.autoProviderFailover)
        .onChange(async (enabled) => {
          this.plugin.settings.autoProviderFailover = enabled;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName("Auto-connect to an existing vault")
      .setDesc("Before each sync, look for a vault on the selected account. Enable this on both devices. Enter the same password for an encrypted vault. If several vaults are found, specify Remote folder.")
      .addToggle((toggle) => toggle.setValue(this.plugin.settings.autoConnectVault).onChange(async (enabled) => {
        if (this.plugin.syncRunning || this.plugin.encryptionConversionInProgress) {
          toggle.setValue(this.plugin.settings.autoConnectVault);
          this.plugin.notify("Finish the current operation before changing automatic connection.", "WARN");
          return;
        }
        this.plugin.settings.autoConnectVault = enabled;
        await this.plugin.saveSettings();
      }));

    new Setting(containerEl)
      .setName("Remote folder")
      .setDesc("Use the same cloud folder on every device. A new vault initially uses a folder based on its local vault name.")
      .addText((text) =>
        text
          .setPlaceholder("Obsidian")
          .setValue(this.plugin.settings.remoteFolder)
          .onChange(async (value) => {
            if (this.plugin.settings.distributionMembers || this.plugin.encryptionConversionInProgress || this.plugin.syncRunning) {
              text.setValue(this.plugin.settings.remoteFolder);
              this.plugin.notify("Finish sync, encryption and consolidation before changing the remote folder.", "WARN");
              return;
            }
            const nextFolder = value.trim();
            if (nextFolder !== this.plugin.settings.remoteFolder) {
              this.plugin.settings.baseline = {};
            }
            this.plugin.settings.remoteFolder = nextFolder;
            await this.plugin.saveSettings();
          })
      );

    this.displaySyncTriggers(containerEl);

    new Setting(containerEl)
      .setName("Excluded path patterns")
      .setDesc(`One JavaScript regular expression per line. Matching paths are skipped. File and folder names longer than ${MAX_PATH_SEGMENT_BYTES} UTF-8 bytes are also skipped.`)
      .addTextArea((text) => text
        .setPlaceholder("^Private/\\n\\.secret")
        .setValue(this.plugin.settings.ignorePatterns)
        .onChange(async (value) => {
          this.plugin.settings.ignorePatterns = value;
          await this.plugin.saveSettings();
        }));

    const pathSyncGroup = containerEl.createDiv();
    pathSyncGroup.addClass("ocs-settings-group");

    for (const [key, title, description] of [
      ["includeUnderscorePaths", "Sync underscore paths", "Include files and folders whose names start with underscore."],
      ["syncConfigFolder", "Sync Obsidian configuration folder", `Experimental: sync all of ${this.app.vault.configDir}. Changes may vary between devices.`],
      ["syncBookmarks", "Sync bookmarks", `Sync ${this.app.vault.configDir}/bookmarks.json without syncing the rest of the configuration folder.`],
    ] as const) {
      new Setting(pathSyncGroup)
        .setName(title)
        .setDesc(description)
        .addToggle((toggle) => toggle
          .setValue(this.plugin.settings[key])
          .onChange(async (value) => {
            this.plugin.settings[key] = value;
            await this.plugin.saveSettings();
          }));
    }

    const pluginExclusions = pathSyncGroup.createDiv();
    for (const [key, title, description] of [
      ["syncPlugins", "Sync community plugins", "Sync installed plugin files (manifest.json, main.js, styles.css). Restart Obsidian to load changes."],
      ["syncPluginSettings", "Sync community plugin settings", "Sync data.json files independently of plugin installation. These files can contain credentials. Restart Obsidian to load downloaded settings."],
    ] as const) {
      new Setting(pathSyncGroup)
        .setName(title)
        .setDesc(description)
        .addToggle(toggle => toggle
          .setValue(this.plugin.settings[key])
          .onChange(async enabled => {
            if (this.plugin.syncRunning) {
              toggle.setValue(this.plugin.settings[key]);
              this.plugin.notify("Finish the current sync before changing plugin sync settings.", "WARN");
              return;
            }
            this.plugin.settings[key] = enabled;
            this.displayPluginExclusions(pluginExclusions);
            await this.plugin.saveSettings();
          }));
    }
    pathSyncGroup.appendChild(pluginExclusions);
    this.displayPluginExclusions(pluginExclusions);

    new Setting(containerEl)
      .setName("Conflict choice")
      .setDesc("Choose how conflicting changes are handled. CRDT merges concurrent Markdown edits; other files use the selected file-level policy.")
      .addDropdown((dropdown) => dropdown
        .addOption("keep-newer", "Keep newer")
        .addOption("keep-newer-local-tie", "Keep newer (local on tie)")
        .addOption("keep-larger", "Keep larger")
        .addOption("keep-both", "Keep both copies")
        .addOption("merge-markdown", "Merge Markdown; keep both if edits overlap")
        .addOption("crdt", "CRDT merge (Markdown)")
        .addOption("prefer-local", "Prefer this device (local changes win)")
        .setValue(this.plugin.settings.conflictAction)
        .onChange(async (value) => {
          if (value === "keep-newer" || value === "keep-newer-local-tie" || value === "keep-larger" || value === "keep-both" || value === "merge-markdown" || value === "crdt" || value === "prefer-local") {
            this.plugin.settings.conflictAction = value;
            await this.plugin.saveSettings();
          }
        }));

    new Setting(containerEl)
      .setName("End-to-end encryption password")
      .setDesc("Vault file contents and remote file/folder names are encrypted before upload with the method selected in Pro settings. Use the same password and method on every device.")
      .addText((text) => {
        text.inputEl.type = "password";
        text.setPlaceholder("Leave empty to disable encryption");
        text.setValue(this.plugin.settings.encryptionPassword);
        this.passwordInput = text.inputEl;
        text.inputEl.addEventListener("change", () => void this.applyEncryptionPassword());
        text.inputEl.addEventListener("keydown", (event) => {
          if (event.key === "Enter" && !event.isComposing) {
            event.preventDefault();
            void this.applyEncryptionPassword();
          }
        });
      })
      .addExtraButton((button) => button
        .setIcon("eye")
        .setTooltip("Show password")
        .onClick(() => {
          const input = this.passwordInput;
          if (!input) return;
          const showPassword = input.type === "password";
          input.type = showPassword ? "text" : "password";
          button.setIcon(showPassword ? "eye-off" : "eye");
          button.setTooltip(showPassword ? "Hide password" : "Show password");
        }))
      .addButton((button) => button
        .setButtonText("Apply password")
        .onClick(() => this.applyEncryptionPassword()));

    this.displayProviderSetup(containerEl, this.plugin.settings.provider);

    const provider = this.plugin.settings.provider;
    if (provider === "webdav" || isNamedWebDavProvider(provider)) {
      this.displayWebDavSettings(containerEl, provider);
    } else if (this.plugin.settings.provider === "google-drive") {
      this.displayGoogleSettings(containerEl);
    } else if (provider === "s3" || isNamedS3Provider(provider)) {
      this.displayS3Settings(containerEl, provider);
    } else if (this.plugin.settings.provider === "azure-blob") {
      this.displayAzureSettings(containerEl);
    } else if (this.plugin.settings.provider === "dropbox") {
      this.displayDropboxSettings(containerEl);
    } else if (this.plugin.settings.provider === "onedrive") {
      this.displayOneDriveSettings(containerEl);
    } else if (this.plugin.settings.provider === "yandex-disk") {
      this.displayYandexDiskSettings(containerEl);
    } else if (this.plugin.settings.provider === "pcloud") {
      this.displayPCloudSettings(containerEl);
    } else if (this.plugin.settings.provider === "webdis") {
      this.displayWebdisSettings(containerEl);
    } else if (this.plugin.settings.provider === "github") {
      this.displayGitHubSettings(containerEl);
    } else if (this.plugin.settings.provider === "gitlab") {
      this.displayGitLabSettings(containerEl);
    } else {
      this.displayBoxSettings(containerEl);
    }

    this.displaySyncSetting(containerEl);
  }

  private displayLocalTransport(container: HTMLElement): void {
    const options = this.plugin.deviceOptions();
    const field = (key: string, title: string, secret = false) => new Setting(container).setName(title).addText(text => {
      if (secret) text.inputEl.type = "password";
      text.setValue(options[key] ?? "").onChange(value => this.plugin.saveDeviceOption(key, value));
    });
    if (this.plugin.settings.syncMode === "lan" || this.plugin.hybridEnabled) {
      new Setting(container).setName("Direct LAN synchronization").setDesc("Connect to a receiving computer on the same network. Files up to 16 MiB are copied in both directions. Hidden paths are excluded. Deletions stay local. Overwritten files are backed up. Equal-time conflicts remain untouched. Pairing keys encrypt the transferred data.");
      if (!Platform.isMobile) {
        new Setting(container).setName("Receive connections").addButton(button => button
          .setButtonText(this.plugin.lanServer.running ? "Stop receiver" : "Start receiver")
          .onClick(async () => {
            try {
              if (this.plugin.lanServer.running) this.plugin.stopReceiver();
              else await this.plugin.startLanReceiver();
              this.display();
            } catch (error) { this.plugin.notify(String(error), "ERROR"); }
          }));
        if (this.plugin.lanServer.running) {
          const { networkInterfaces } = require("node:os") as typeof import("node:os");
          const addresses = Object.values(networkInterfaces()).flatMap(entries => entries ?? [])
            .filter(entry => entry.family === "IPv4" && !entry.internal)
            .map(entry => `http://${entry.address}:${this.plugin.lanPort}`);
          new Setting(container).setName("Receiver addresses").setDesc(addresses.join("   "));
          new Setting(container).setName("Pairing key").setDesc("Copy to the connecting device. Keep Obsidian open on this computer.")
            .addText(text => { text.setValue(this.plugin.deviceOptions().lanHostKey ?? ""); text.inputEl.readOnly = true; });
        }
      }
      field("lanAddress", "Receiving computer address");
      field("lanKey", "Pairing key", true);
    } else {
      new Setting(container).setName("External engine").setDesc("Install and configure the engine first. Its configuration controls direction, deletion, conflicts and exclusions. These commands run on this computer and may change files. Keep engine configurations outside synchronized folders.")
        .addDropdown(dropdown => dropdown.addOptions(Object.fromEntries(Object.entries(ENGINE_SETUP).map(([id, setup]) => [id, setup.name])))
          .setValue(options.engine ?? "mutagen").onChange(value => {
            this.plugin.saveDeviceOption("autoEngine", "no");
            this.plugin.saveDeviceOption("engine", value);
            this.plugin.saveDeviceOption("executable", "");
            this.plugin.saveDeviceOption("profile", "");
            this.display();
          }));
      const kind = (Object.prototype.hasOwnProperty.call(ENGINE_SETUP, options.engine) ? options.engine : "mutagen") as EngineKind;
      const setup = ENGINE_SETUP[kind];
      new Setting(container).setName("Engine setup").setDesc(setup.hint).descEl.createEl("a", {
        text: " Documentation", attr: { href: setup.url, target: "_blank", rel: "noopener noreferrer" },
      });
      field("executable", `Executable path (default ${setup.executable})`);
      field("profile", "Profile, configuration, or remote");
      if (!Platform.isMobile) new Setting(container).setName("Allow automatic engine runs")
        .setDesc("Enable after testing the profile with Sync now.")
        .addToggle(toggle => toggle.setValue(options.autoEngine === "yes").onChange(value => this.plugin.saveDeviceOption("autoEngine", value ? "yes" : "no")));
      if (Platform.isMobile) new Setting(container).setDesc("External programs can be launched only by desktop Obsidian.");
    }
  }

  private displaySyncthingSettings(container: HTMLElement): void {
    const connection = this.plugin.getSyncthingConnection();
    const setup = new Setting(container).setName("Syncthing connection")
      .setDesc(`In Syncthing, share the local vault folder with your devices. Use Syncthing's Ignore Patterns to keep ${this.app.vault.configDir}/plugins/${this.plugin.manifest.id}/data.json and ${BACKUP_FOLDER}/ local. Enter the GUI address, folder ID and API key for this device.`);
    setup.descEl.createDiv({ cls: "ocs-provider-setup-links" }).createEl("a", {
      text: "Syncthing getting started",
      attr: { href: "https://docs.syncthing.net/intro/getting-started.html", target: "_blank", rel: "noopener noreferrer" },
    });

    for (const [key, name, description] of [
      ["address", "Syncthing GUI address", "Use the local GUI URL or a trusted HTTPS address."],
      ["folderId", "Folder ID", "Copy the Folder ID from Syncthing for the folder that points to this vault."],
      ["apiKey", "API key", "Copy the API key from Syncthing → Actions → Settings → GUI."],
    ] as const) {
      new Setting(container).setName(name).setDesc(description).addText((text) => {
        if (key === "apiKey") text.inputEl.type = "password";
        if (key === "address") text.setPlaceholder(DEFAULT_SYNCTHING_CONNECTION.address);
        text.setValue(connection[key]).onChange((value) => this.plugin.setSyncthingField(key, value));
      });
    }

    new Setting(container).setName("Check connection").addButton((button) => button
      .setButtonText("Test Syncthing")
      .onClick(async () => {
        button.setDisabled(true);
        try {
          const path = await new SyncthingClient(this.plugin.getSyncthingConnection()).checkFolder();
          this.plugin.notify(`Syncthing folder found at "${path}". Confirm this is the vault folder on that device.`);
        } catch (error) {
          this.plugin.notify(`Syncthing connection failed: ${error instanceof Error ? error.message : String(error)}`, "ERROR");
        } finally {
          button.setDisabled(false);
        }
      }));
  }

  private displaySyncTriggers(containerEl: HTMLElement): void {
    new Setting(containerEl)
      .setName("Automatic sync")
      .setDesc("Debounce vault changes and sync automatically.")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoSync)
          .onChange((enabled) => this.plugin.setAutoSync(enabled))
      );

    new Setting(containerEl)
      .setName("Sync on file save")
      .setDesc("Start a debounced sync after a vault file is modified.")
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.syncOnSave)
        .onChange(async (enabled) => {
          this.plugin.settings.syncOnSave = enabled;
          await this.plugin.saveSettings();
        }));

    if (!Platform.isMobile && this.plugin.settings.syncMode !== "external") {
      new Setting(containerEl)
        .setName("Sync before quitting Obsidian")
        .setDesc("Wait up to 20 seconds for sync during a normal quit. Changes requiring confirmation can be synced manually before quitting.")
        .addToggle(toggle => toggle.setValue(this.plugin.settings.syncOnQuit).onChange(async enabled => {
          this.plugin.settings.syncOnQuit = enabled;
          await this.plugin.saveSettings();
        }));
    }

    const scheduledSyncGroup = containerEl.createDiv();
    scheduledSyncGroup.addClass("ocs-settings-group");

    new Setting(scheduledSyncGroup)
      .setName("Scheduled sync")
      .setDesc("Run a sync at a regular interval while Obsidian is open.")
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.scheduledSync)
        .onChange(async (enabled) => {
          this.plugin.settings.scheduledSync = enabled;
          this.plugin.refreshScheduledSync();
          await this.plugin.saveSettings();
          this.display();
        }));

    if (this.plugin.settings.scheduledSync) {
      new Setting(scheduledSyncGroup)
        .setName("Sync interval (minutes)")
        .setDesc("Choose how often scheduled sync runs.")
        .addDropdown((dropdown) => dropdown
          .addOption("2", "2 min")
          .addOption("5", "5 min")
          .addOption("10", "10 min")
          .addOption("20", "20 min")
          .addOption("30", "30 min")
          .setValue(String(this.plugin.settings.scheduledSyncMinutes))
          .onChange(async (value) => {
            this.plugin.settings.scheduledSyncMinutes = this.plugin.validInterval(Number(value));
            this.plugin.refreshScheduledSync();
            await this.plugin.saveSettings();
          }));
    }
  }

  refreshStorageUsage?: () => Promise<void>;

  private displaySyncSetting(container: HTMLElement): void {
    const useLocalTransport = this.plugin.settings.syncMode !== "cloud";
    const setting = new Setting(container)
      .setName("Sync now")
      .setDesc(useLocalTransport
        ? "Start the configured local transport. External engines use their own conflict, deletion and exclusion settings."
        : "Only changed files are transferred. Markdown files use CRDT updates to merge concurrent edits; cloud providers still store each changed Markdown file as a whole object.");
    this.refreshStorageUsage = !useLocalTransport && this.plugin.settings.showStorageUsage ? this.displayStorageUsage(container) : undefined;
    setting.addButton((button) => {
      this.plugin.bindSyncToggleButton(button);
      button.onClick(async () => {
        if (this.plugin.syncRunning) {
          this.plugin.cancelSync();
          button.setButtonText("Stopping…");
          button.removeCta();
          return;
        }
        if (this.plugin.syncQueued) {
          this.plugin.cancelSync();
          return;
        }
        await this.plugin.syncNow(true);
      });
    });
  }

  private displayStorageUsage(container: HTMLElement): () => Promise<void> {
    const label = "Obsidian Vault/ProviderFreespeace:";
    const line = container.createDiv({
      cls: "ocs-sync-storage",
      text: `${label} Loading…`,
      attr: { role: "status" },
    });
    let pending = false;
    const refresh = async () => {
      if (pending || !line.isConnected) return;
      pending = true;
      try {
        const { localBytes, quota, status } = await this.plugin.getStorageUsage();
        const free = quota?.remaining;
        const percentage = free !== undefined && free > 0
          ? ` (${formatShareOfFreeSpace(localBytes, free)})`
          : "";
        line.textContent = `${label} ${formatStorageBytes(localBytes)}${percentage} / ${free === undefined ? status ?? "Unavailable" : formatStorageBytes(free)}`;
      } catch {
        line.textContent = `${label} Unavailable / Unavailable`;
      } finally {
        pending = false;
      }
    };
    void refresh();
    return refresh;
  }

  private displayPluginExclusions(container: HTMLElement): void {
    container.empty();
    container.hidden = !this.plugin.settings.syncPlugins && !this.plugin.settings.syncPluginSettings;
    if (container.hidden) return;

    const setting = new Setting(container).setName("Excluded community plugins");
    const updateDescription = () => {
      const count = parsePluginIds(this.plugin.settings.excludedPluginIds).size;
      setting.setDesc(count === 0 ? "No plugins excluded." : `${count} plugin(s) excluded on this device.`);
    };
    updateDescription();
    setting.addButton((button) => button.setButtonText("Choose plugins").onClick(() => {
      new PluginExclusionsModal(this.app, this.plugin, updateDescription).open();
    }));
  }

  private passwordInput?: HTMLInputElement;
  private applyingEncryption = false;

  private async applyEncryptionPassword(): Promise<void> {
    const input = this.passwordInput;
    if (!input || this.applyingEncryption) return;
    this.applyingEncryption = true;
    const password = input.value;
    try {
      const result = await this.plugin.encryptRemoteStorage(password);
      if (result === "complete") this.plugin.notify("Encryption password saved.");
      if (result !== "unchanged") input.value = this.plugin.settings.encryptionPassword;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const resume = this.plugin.settings.encryptionMigrationPending ? " Apply the same password again after fixing the error." : "";
      this.plugin.notify(`Storage encryption stopped: ${message}${resume}`, "ERROR");
    } finally {
      this.applyingEncryption = false;
    }
  }

  private displayLog(containerEl: HTMLElement): void {
    new Setting(containerEl).setName("Extension log").setHeading();
    containerEl.createEl("p", { text: "Recent sync activity and errors. The log is stored in this vault's plugin settings and keeps the latest 500 lines." });
    const textarea = containerEl.createEl("textarea", { cls: "ocs-log-textarea", attr: { rows: Platform.isMobile ? "14" : "22", readonly: "true", spellcheck: "false" } });
    textarea.addClass("ocs-log-textarea");
    textarea.value = this.plugin.settings.logText;
    textarea.scrollTop = textarea.scrollHeight;
    this.plugin.setLogView(textarea);

    const actions = new Setting(containerEl);
    actions.infoEl.hide();
    actions
      .addButton((button) => button.setButtonText("Select log").onClick(() => {
        this.plugin.notify("Log selected. Use your device's copy command.");
        textarea.focus();
        textarea.select();
      }))
      .addButton((button) => button.setButtonText("Clear log").onClick(async () => {
        this.plugin.settings.logText = "";
        textarea.value = "";
        await this.plugin.saveSettings();
      }));
  }

  private displayExport(containerEl: HTMLElement): void {
    new Setting(containerEl).setName("Export and import").setHeading();
    containerEl.createEl("p", { text: "Download all OCloudSync settings as one JSON file. On mobile, the system share sheet lets you save the file to Files or another location." });
    const warning = containerEl.createEl("div", { cls: "ocs-export-warning" });
    warning.createEl("strong", { text: "Sensitive file" });
    warning.createEl("p", { text: "The export includes cloud passwords, OAuth tokens, access keys, and the encryption password. Anyone with this file can access those accounts and data. Store it securely and delete it when you no longer need it." });
    new Setting(containerEl)
      .setName("Connect another device")
      .setDesc("With OCloudSync installed on both devices, show the QR code here and scan it on the phone to copy the connection and start syncing.")
      .addButton((button) => button.setButtonText("Show QR code").onClick(() => {
        try {
          this.plugin.showSettingsQr();
        } catch (error) {
          this.plugin.notify(error instanceof Error ? error.message : "Could not create the settings QR code.", "ERROR");
        }
      }))
      .addButton((button) => button.setButtonText("Scan QR code").onClick(() => this.plugin.scanSettingsQr()));

    const fileInput = containerEl.createEl("input", { cls: "ocs-hidden-file-input", attr: { type: "file", accept: ".json,application/json" } });
    let importButton: { setDisabled: (disabled: boolean) => unknown };
    const importSetting = new Setting(containerEl)
      .setName("Settings import")
      .setDesc("Choose an OCloudSync JSON export. Sync history will be reset so the next sync can compare files afresh.")
      .addButton((button) => {
        importButton = button.setButtonText("Import settings file").onClick(() => fileInput.click());
        return importButton;
      });
    fileInput.addEventListener("change", () => {
      void (async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        importButton.setDisabled(true);
        try {
          await this.plugin.importSettingsFile(file);
          this.plugin.notify("Settings imported. Review the provider, then choose Sync now when ready.");
          this.display();
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          this.plugin.notify(`Settings import failed: ${message}`, "ERROR");
        } finally {
          fileInput.value = "";
          if (importSetting.settingEl.isConnected) importButton.setDisabled(false);
        }
      })();
    });
    new Setting(containerEl)
      .setName("Settings export")
      .setDesc("Creates one portable JSON file. Sync history and the log are left out.")
      .addButton((button) => button
        .setButtonText("Export settings file")
        .setCta()
        .onClick(async () => {
          button.setDisabled(true);
          try {
            await this.plugin.exportSettingsFile();
            this.plugin.notify("Settings export created.");
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.plugin.notify(`Settings export failed: ${message}`, "ERROR");
          } finally {
            button.setDisabled(false);
          }
        }));
  }

  private displayProSettings(containerEl: HTMLElement): void {
    new Setting(containerEl).setName("Advanced").setHeading();
    this.displaySharedSyncOptions(containerEl);
    new Setting(containerEl)
      .setName("Pause on low battery")
      .setDesc("Pause sync at or below this level and resume when the charge rises above it. Requires battery information from the device.")
      .addDropdown(dropdown => {
        for (const threshold of BATTERY_THRESHOLDS) {
          dropdown.addOption(String(threshold), threshold === 0 ? "Off" : `${threshold}%`);
        }
        dropdown.setValue(String(this.plugin.settings.lowBatteryThreshold))
          .onChange(value => this.plugin.setBatteryThreshold(Number(value)));
      });
    if (this.plugin.settings.syncMode !== "cloud") {
      this.displayScheduledBackup(containerEl);
      return;
    }

    const packSyncGroup = containerEl.createDiv({ cls: "ocs-settings-group" });
    new Setting(packSyncGroup)
      .setName("PackSync (beta)")
      .setDesc("Apply received changes immediately. Check every 5–30 seconds while active and every minute in the background. Sync the entire vault when a limit below is reached or on desktop quit. Use Keep newer and a single provider. Turning off starts a full cloud sync after 5 seconds and disables PackSync on paired devices.")
      .addToggle(toggle => toggle.setValue(this.plugin.settings.packSync).onChange(async enabled => {
        if (this.plugin.syncRunning) {
          toggle.setValue(this.plugin.settings.packSync);
          return;
        }
        await this.plugin.setPackSync(enabled);
        this.display();
      }));
    if (this.plugin.settings.packSync) {
      if (this.plugin.settings.conflictAction !== "keep-newer" || this.plugin.settings.distributeFiles) {
        new Setting(packSyncGroup).setDesc("PackSync is inactive. Select Keep newer and turn off file distribution to use it.");
      }
      for (const key of Object.keys(PACK_LIMITS) as PackLimit[]) {
        const { label, unit, min, max } = PACK_LIMITS[key];
        new Setting(packSyncGroup).setName(label)
          .setDesc(`Allowed range ${min}–${max}${unit}. Default ${DEFAULT_SETTINGS[key]}${unit}.`)
          .addText(text => {
            text.inputEl.type = "number";
            text.inputEl.min = String(min);
            text.inputEl.max = String(max);
            text.inputEl.step = "1";
            text.setValue(String(this.plugin.settings[key]));
            text.inputEl.addEventListener("change", async () => {
              const value = text.inputEl.valueAsNumber;
              if (this.plugin.syncRunning || !text.inputEl.validity.valid || !Number.isInteger(value)) {
                text.setValue(String(this.plugin.settings[key]));
                return;
              }
              this.plugin.settings[key] = value;
              this.plugin.resetPackSchedule();
              this.plugin.schedulePackPoll(true);
              await this.plugin.saveSettings();
            });
          });
      }
    }

    new Setting(containerEl)
      .setName("Pause on weak internet")
      .setDesc("Pause cloud sync on 2G, below 0.5 Mbps, or at 1 second of latency. Resume automatically. Speed detection depends on the device. Direct LAN sync remains available.")
      .addToggle(toggle => toggle.setValue(this.plugin.settings.pauseOnWeakInternet).onChange(async enabled => {
        this.plugin.settings.pauseOnWeakInternet = enabled;
        await this.plugin.saveSettings();
      }));

    new Setting(containerEl)
      .setName("Hybrid Sync")
      .setDesc("Prefer a paired device on the local network. Use cloud storage when it is unreachable. Enable on both devices and start the receiver on one computer.")
      .addToggle(toggle => toggle.setValue(this.plugin.settings.hybridSync).onChange(async enabled => {
        if (this.plugin.syncRunning) {
          toggle.setValue(this.plugin.settings.hybridSync);
          this.plugin.notify("Finish the current sync first.", "WARN");
          return;
        }
        this.plugin.settings.hybridSync = enabled;
        if (!enabled) this.plugin.stopReceiver();
        await this.plugin.saveSettings();
        this.display();
      }));
    if (this.plugin.hybridEnabled) this.displayLocalTransport(containerEl);

    new Setting(containerEl)
      .setName("Distribute files across providers (beta)")
      .setDesc("Sync one local vault with all configured accounts. Existing files in the same Remote folder on each account join the vault. Each file moves to one provider. All accounts must be available. Turn off and sync to move files back to the selected provider. GitHub uses its API in this mode.")
      .addToggle((toggle) => toggle.setValue(this.plugin.settings.distributeFiles).onChange(async (enabled) => {
        if (this.plugin.syncRunning || this.plugin.encryptionConversionInProgress) {
          toggle.setValue(this.plugin.settings.distributeFiles);
          this.plugin.notify("Finish the current operation before changing distribution.", "WARN");
          return;
        }
        this.plugin.settings.distributeFiles = enabled;
        await this.plugin.saveSettings();
      }));
    new Setting(containerEl)
      .setName("Show storage information")
      .setDesc("Show vault size and its share of provider free space below Sync now.")
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.showStorageUsage)
        .onChange(async (enabled) => {
          this.plugin.settings.showStorageUsage = enabled;
          await this.plugin.saveSettings();
        }));
    new Setting(containerEl).setName("Encryption format").setHeading();
    new Setting(containerEl)
      .setName("Encryption method")
      .setDesc(`Active: ${this.plugin.settings.encryptionMethod === "openssl-aes-cbc" ? "OpenSSL AES-256-CBC" : "AES-256-GCM"}. AES-GCM is recommended. OpenSSL AES-CBC is provided for openssl enc compatibility, but does not authenticate data. Choose a format, then apply it to convert remote files.`)
      .addDropdown((dropdown) => dropdown
        .addOption("aes-gcm", "AES-256-GCM (recommended)")
        .addOption("openssl-aes-cbc", "OpenSSL AES-256-CBC")
        .setValue(this.plugin.settings.encryptionMethodTarget)
        .onChange(async (value) => {
          this.plugin.settings.encryptionMethodTarget = value === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm";
          await this.plugin.saveSettings();
        }))
      .addButton((button) => button
        .setButtonText("Apply")
        .onClick(async () => {
          try {
            const result = await this.plugin.encryptRemoteStorage(this.plugin.settings.encryptionPassword);
            if (result === "complete") {
              this.plugin.notify("Remote encryption format saved.");
              this.display();
            }
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.plugin.notify(`Encryption conversion failed: ${message}. Reapply the same method to continue.`, "ERROR");
          }
        }));
    new Setting(containerEl)
      .setName("Maximum encrypted folder name length")
      .setDesc("Maximum characters per encrypted vault folder name. Files inside folders over the limit are skipped. Applies when encryption is enabled. Set to 0 to disable this limit.")
      .addText((text) => {
        text.inputEl.type = "number";
        text.inputEl.min = "0";
        text.inputEl.step = "1";
        text.setValue(String(this.plugin.settings.encryptedFolderNameLimit));
        text.onChange(async () => {
          const value = text.inputEl.valueAsNumber;
          if (!Number.isSafeInteger(value) || value < 0) return;
          this.plugin.settings.encryptedFolderNameLimit = value;
          await this.plugin.saveSettings();
        });
      });

    new Setting(containerEl)
      .setName("Parallel file transfers")
      .setDesc(`Maximum number of files uploaded, downloaded, or reconciled at once. Lower this value if your cloud service limits requests. Default: 5.${Platform.isMobile ? " Mobile sync is capped at 3 simultaneous files to reduce memory and connection pressure." : ""}`)
      .addDropdown((dropdown) => {
        for (const count of [1, 2, 3, 5, 8, 10, 15, 20]) dropdown.addOption(String(count), count === 5 ? "5 (default)" : String(count));
        dropdown
          .setValue(String(this.plugin.settings.syncConcurrency))
          .onChange(async (value) => {
            this.plugin.settings.syncConcurrency = this.plugin.validConcurrency(Number(value));
            await this.plugin.saveSettings();
          });
      });
    new Setting(containerEl)
      .setName("Maximum file size (MB)")
      .setDesc("Files larger than this are skipped. Set to 0 for no limit.")
      .addText((text) => {
        text.inputEl.type = "number";
        text.inputEl.min = "0";
        text.setValue(String(this.plugin.settings.maxFileSizeMb));
        text.onChange(async (value) => {
          const parsed = Number(value);
          if (Number.isFinite(parsed) && parsed >= 0) {
            this.plugin.settings.maxFileSizeMb = this.plugin.validMaxSize(parsed);
            await this.plugin.saveSettings();
          }
        });
      });

    new Setting(containerEl)
      .setName("Synchronize deletions")
      .setDesc("A deletion on either side is applied to the other side after a path has been synchronized at least once.")
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.syncDeletions)
        .onChange(async (enabled) => {
          this.plugin.settings.syncDeletions = enabled;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName("Protect against mass deletion")
      .setDesc("Require confirmation before manual or automatic sync deletes more files than the limit below. Counts deletions on this device and in the cloud together.")
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.confirmMassDeletions)
        .onChange(async (enabled) => {
          this.plugin.settings.confirmMassDeletions = enabled;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName("Files allowed to be deleted without confirmation")
      .setDesc("Applies to one sync when mass deletion protection is enabled. Set to 0 to confirm any deletion.")
      .addText((text) => {
        text.inputEl.type = "number";
        text.inputEl.min = "0";
        text.inputEl.step = "1";
        text.setValue(String(this.plugin.settings.deletionConfirmationThreshold));
        text.onChange(async () => {
          const value = text.inputEl.valueAsNumber;
          if (!Number.isSafeInteger(value) || value < 0) return;
          this.plugin.settings.deletionConfirmationThreshold = value;
          await this.plugin.saveSettings();
        });
      });

    new Setting(containerEl)
      .setName("Move deleted vault files to")
      .setDesc("When a cloud-side deletion is synchronized to this vault, move the local file to the selected trash location.")
      .addDropdown((dropdown) => dropdown
        .addOption("obsidian", "Obsidian trash")
        .addOption("system", "System trash (fallback to Obsidian trash)")
        .setValue(this.plugin.settings.syncDeleteLocation)
        .onChange(async (value) => {
          this.plugin.settings.syncDeleteLocation = value === "system" ? "system" : "obsidian";
          await this.plugin.saveSettings();
        }));

    this.displayScheduledBackup(containerEl);
    new Setting(containerEl)
      .setName("Back up before a large sync")
      .setDesc(`Save local files and affected cloud copies before syncing ${LARGE_SYNC_FILE_COUNT} or more changes, deleting ${LARGE_SYNC_DELETION_COUNT} or more files, or passing the existing mass-change confirmation.`)
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.backupBeforeLargeSync)
        .onChange(async (enabled) => {
          this.plugin.settings.backupBeforeLargeSync = enabled;
          await this.plugin.saveSettings();
        }));
  }

  private displaySharedSyncOptions(containerEl: HTMLElement): void {
    new Setting(containerEl)
      .setName("Wait after editing a note (seconds)")
      .setDesc("Wait this long after the last edit before starting sync. Set to 0 to disable the delay.")
      .addDropdown((dropdown) => {
        for (let seconds = 0; seconds <= MAX_NOTE_EDIT_IDLE_SECONDS; seconds++) {
          dropdown.addOption(String(seconds), `${seconds} seconds`);
        }
        dropdown
          .setValue(String(this.plugin.settings.noteEditIdleSeconds))
          .onChange((value) => this.plugin.setNoteEditIdleSeconds(Number(value)));
      });
    new Setting(containerEl)
      .setName("Sidebar icon action")
      .setDesc("Choose whether the OCloudSync sidebar icon starts synchronization or opens this plugin's settings.")
      .addDropdown((dropdown) => dropdown
        .addOption("sync", "Start sync")
        .addOption("settings", "Open plugin settings")
        .setValue(this.plugin.settings.ribbonAction)
        .onChange(async (value) => {
          this.plugin.settings.ribbonAction = value === "settings" ? "settings" : "sync";
          await this.plugin.saveSettings();
        }));

  }

  private displayScheduledBackup(containerEl: HTMLElement): void {
    new Setting(containerEl).setName("Local backups").setHeading();
    new Setting(containerEl)
      .setName("Automatic backup interval")
      .setDesc(`Copy vault files to ${BACKUP_FOLDER} on this device while Obsidian is running. Backups are readable local files and are kept until you remove them.`)
      .addDropdown((dropdown) => {
        for (const [days, label] of BACKUP_INTERVALS) dropdown.addOption(String(days), label);
        dropdown.setValue(String(this.plugin.settings.backupIntervalDays)).onChange(async (value) => {
          this.plugin.settings.backupIntervalDays = validBackupInterval(Number(value));
          await this.plugin.saveSettings();
          this.plugin.checkScheduledBackup();
        });
      });
  }

  private displayProviderSetup(container: HTMLElement, provider: ProviderKind): void {
    const setup = PROVIDER_SETUP[provider];
    if (!setup) return;
    const setting = new Setting(container).setName("Connection setup").setDesc(setup.instructions);
    const links = setting.descEl.createDiv({ cls: "ocs-provider-setup-links" });
    for (const { label, url } of setup.links) {
      links.createEl("a", {
        text: label,
        cls: "external-link",
        attr: { href: url, target: "_blank", rel: "noopener noreferrer" },
      });
    }
  }

  private displayWebDavSettings(containerEl: HTMLElement, provider: "webdav" | NamedWebDavProvider): void {
    const setup = provider === "webdav" ? undefined : NAMED_WEBDAV_SETUP[provider];
    const defaultUrl = setup && "defaultUrl" in setup ? setup.defaultUrl : "";
    const placeholder = setup && "placeholder" in setup
      ? setup.placeholder
      : defaultUrl || "https://cloud.example.com/remote.php/dav/files/user/";
    const fields = [
      { key: `${provider}Url`, name: "WebDAV server URL" },
      { key: `${provider}Username`, name: "Username" },
      { key: `${provider}Password`, name: "Password" },
    ] as const;

    new Setting(containerEl).setName("WebDAV connection").setHeading();
    for (const { key, name } of fields) {
      const setting = new Setting(containerEl).setName(name);
      const isUrl = key.endsWith("Url");
      if (isUrl) {
        setting.setDesc(defaultUrl
          ? `Default: ${defaultUrl}`
          : provider === "filen" ? "Use localhost HTTP or an HTTPS gateway." : "Use the HTTPS WebDAV address.");
      }
      setting.addText((text) => {
        if (isUrl) text.setPlaceholder(placeholder);
        if (key.endsWith("Password")) text.inputEl.type = "password";
        text.setValue(this.plugin.settings[key] || (isUrl ? defaultUrl : ""))
          .onChange(async (value) => {
            const nextValue = isUrl ? value.trim() : value;
            if (nextValue === this.plugin.settings[key]) return;
            this.plugin.settings[key] = nextValue;
            this.plugin.settings.baseline = {};
            await this.plugin.saveSettings();
          });
      });
    }
  }

  private displayS3Settings(containerEl: HTMLElement, provider: "s3" | NamedS3Provider): void {
    const setup = provider === "s3" ? undefined : NAMED_S3_SETUP[provider];
    const fields: Array<[keyof S3Connection, string, string]> = [
      ["s3Bucket", "Bucket", "my-obsidian-vault"],
      ["s3Region", "Region", setup?.region || "us-east-1"],
      ["s3Endpoint", setup ? "Endpoint URL" : "Endpoint URL (optional)", setup?.endpoint || "https://s3.example.com"],
      ["s3AccessKey", "Access key ID", "Access key ID"],
      ["s3SecretKey", "Secret access key", "Secret access key"],
    ];
    for (const [field, name, placeholder] of fields) {
      const key = provider === "s3" ? field : `${provider}-${field}` as const;
      const defaultValue = provider === "tigris" && (field === "s3Region" || field === "s3Endpoint") ? placeholder : "";
      new Setting(containerEl)
        .setName(name)
        .addText((text) => {
          if (field === "s3SecretKey") text.inputEl.type = "password";
          text.setPlaceholder(placeholder).setValue(this.plugin.settings[key] || defaultValue);
          text.onChange(async (value) => {
            const next = value.trim();
            if (next === this.plugin.settings[key]) return;
            this.plugin.settings[key] = next;
            this.plugin.settings.baseline = {};
            await this.plugin.saveSettings();
          });
        });
    }
  }

  private displayAzureSettings(containerEl: HTMLElement): void {
    new Setting(containerEl)
      .setName("Container SAS URL")
      .addText((text) => {
        text.inputEl.type = "password";
        text.setPlaceholder("https://account.blob.core.windows.net/container?sv=...")
          .setValue(this.plugin.settings.azureSasUrl);
        text.onChange(async (value) => {
          this.plugin.settings.azureSasUrl = value.trim();
          await this.plugin.saveSettings();
        });
      });
  }

  private displayDropboxSettings(containerEl: HTMLElement): void {
    new Setting(containerEl)
      .setName("Dropbox app key")
      .addText((text) => text
        .setPlaceholder("Dropbox app key")
        .setValue(this.plugin.settings.dropboxAppKey)
        .onChange(async (value) => {
          this.plugin.settings.dropboxAppKey = value.trim();
          await this.plugin.saveSettings();
        }));
    new Setting(containerEl)
      .setName("Dropbox account")
      .setDesc(this.plugin.settings.dropboxRefreshToken ? "Dropbox is connected. Use the same Dropbox account, app key, and Remote folder on each device." : "Sign in in the browser, then paste the one-time Dropbox code back into Obsidian.")
      .addButton((button) => button
        .setButtonText(this.plugin.settings.dropboxRefreshToken ? "Reconnect Dropbox" : "Connect Dropbox")
        .onClick(async () => {
          button.setDisabled(true);
          try {
            await connectDropbox(this.plugin.settings, this.app, (message) => this.plugin.notify(message, "WARN"));
            this.plugin.settings.baseline = {};
            await this.plugin.saveSettings();
            this.plugin.notify("Dropbox connected.");
            this.display();
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.plugin.notify(`Dropbox connection failed: ${message}`, "ERROR");
          } finally { button.setDisabled(false); }
        }))
      .addButton((button) => button
        .setButtonText("Disconnect")
        .onClick(async () => {
          this.plugin.settings.dropboxRefreshToken = "";
          this.plugin.settings.dropboxAccessToken = "";
          this.plugin.settings.dropboxAccessTokenExpiresAt = 0;
          this.plugin.settings.baseline = {};
          await this.plugin.saveSettings();
          this.display();
        }));
  }

  private displayOneDriveSettings(containerEl: HTMLElement): void {
    containerEl.createEl("p", { text: `OneDrive Personal is accessed through Microsoft Graph. App-folder access is narrower; full-drive access requires Files.ReadWrite. ${Platform.isMobile ? "Enable public client and device code flow in your Microsoft app registration." : "Register http://localhost as a desktop redirect URI."}` });
    new Setting(containerEl)
      .setName("Microsoft application client ID")
      .addText((text) => text
        .setPlaceholder("Application (client) ID")
        .setValue(this.plugin.settings.oneDriveClientId)
        .onChange(async (value) => {
          this.plugin.settings.oneDriveClientId = value.trim();
          await this.plugin.saveSettings();
        }));
    new Setting(containerEl)
      .setName("Use full OneDrive access")
      .setDesc("Sync the drive root instead of the plugin app folder. Reconnect after changing this option.")
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.oneDriveFullAccess)
        .onChange(async (enabled) => {
          this.plugin.settings.oneDriveFullAccess = enabled;
          this.plugin.settings.oneDriveRefreshToken = "";
          this.plugin.settings.oneDriveAccessToken = "";
          this.plugin.settings.oneDriveAccessTokenExpiresAt = 0;
          this.plugin.settings.baseline = {};
          await this.plugin.saveSettings();
          this.display();
        }));
    new Setting(containerEl)
      .setName("OneDrive account")
      .setDesc(this.plugin.settings.oneDriveRefreshToken ? "OneDrive is connected." : Platform.isMobile ? "Microsoft displays a one-time code; approve it in your browser while Obsidian waits." : "Connect a personal OneDrive account.")
      .addButton((button) => button
        .setButtonText(this.plugin.settings.oneDriveRefreshToken ? "Reconnect OneDrive" : "Connect OneDrive")
        .onClick(async () => {
          button.setDisabled(true);
          try {
            await connectOneDrive(this.plugin.settings, this.app);
            this.plugin.settings.baseline = {};
            await this.plugin.saveSettings();
            this.plugin.notify("OneDrive connected.");
            this.display();
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.plugin.notify(`OneDrive connection failed: ${message}`, "ERROR");
          } finally { button.setDisabled(false); }
        }))
      .addButton((button) => button
        .setButtonText("Disconnect")
        .onClick(async () => {
          this.plugin.settings.oneDriveRefreshToken = "";
          this.plugin.settings.oneDriveAccessToken = "";
          this.plugin.settings.oneDriveAccessTokenExpiresAt = 0;
          this.plugin.settings.baseline = {};
          await this.plugin.saveSettings();
          this.display();
        }));
  }

  private displayYandexDiskSettings(containerEl: HTMLElement): void {
    new Setting(containerEl)
      .setName("Yandex OAuth application ID")
      .addText((text) => text
        .setPlaceholder("Application ID")
        .setValue(this.plugin.settings.yandexDiskClientId)
        .onChange(async (value) => {
          this.plugin.settings.yandexDiskClientId = value.trim();
          await this.plugin.saveSettings();
        }));
    containerEl.createEl("a", { text: "Open Yandex authorization", href: "#" }).addEventListener("click", (event) => {
      event.preventDefault();
      if (!this.plugin.settings.yandexDiskClientId) { this.plugin.notify("Enter the Yandex OAuth application ID first.", "WARN"); return; }
      const authUrl = `https://oauth.yandex.com/authorize?${new URLSearchParams({ response_type: "token", client_id: this.plugin.settings.yandexDiskClientId }).toString()}`;
      window.open(authUrl);
    });
    new Setting(containerEl)
      .setName("Yandex Disk OAuth token")
      .addText((text) => {
        text.inputEl.type = "password";
        text.setPlaceholder("OAuth token").setValue(this.plugin.settings.yandexDiskToken);
        text.onChange(async (value) => {
          this.plugin.settings.yandexDiskToken = value.trim();
          await this.plugin.saveSettings();
        });
      });
  }

  private displayPCloudSettings(containerEl: HTMLElement): void {
    new Setting(containerEl)
      .setName("pCloud OAuth token")
      .addText((text) => {
        text.inputEl.type = "password";
        text.setPlaceholder("OAuth token").setValue(this.plugin.settings.pcloudToken);
        text.onChange(async (value) => {
          this.plugin.settings.pcloudToken = value.trim();
          await this.plugin.saveSettings();
        });
      });
    new Setting(containerEl)
      .setName("pCloud region")
      .addDropdown((dropdown) => dropdown
        .addOption("us", "United States")
        .addOption("eu", "Europe")
        .setValue(this.plugin.settings.pcloudRegion)
        .onChange(async (value) => {
          if (value === "us" || value === "eu") {
            this.plugin.settings.pcloudRegion = value;
            this.plugin.settings.baseline = {};
            await this.plugin.saveSettings();
          }
        }));
  }

  private displayWebdisSettings(containerEl: HTMLElement): void {
    for (const [key, name, placeholder, password] of [
      ["webdisUrl", "Webdis server URL", "https://redis-gateway.example.com/", false],
      ["webdisUsername", "Username (optional)", "Username", false],
      ["webdisPassword", "Password (optional)", "Password", true],
    ] as const) {
      new Setting(containerEl).setName(name).addText((text) => {
        if (password) text.inputEl.type = "password";
        text.setPlaceholder(placeholder).setValue(this.plugin.settings[key]);
        text.onChange(async (value) => {
          this.plugin.settings[key] = value.trim();
          await this.plugin.saveSettings();
        });
      });
    }
  }

  private displayGitHubSettings(containerEl: HTMLElement): void {

    new Setting(containerEl)
      .setName("GitHub synchronization mode")
      .setDesc(Platform.isMobile
        ? "Git synchronize publishes one commit per sync using GitHub's Git API. No Git installation is needed on mobile."
        : "Git synchronize uses the installed Git executable and publishes a single commit for each sync that changes cloud files.")
      .addDropdown((dropdown) => dropdown
        .addOption("api", "GitHub API")
        .addOption("git", "Git synchronize")
        .setValue(this.plugin.settings.githubSyncMode)
        .onChange(async (value) => {
          this.plugin.settings.githubSyncMode = value === "git" ? "git" : "api";
          await this.plugin.saveSettings();
        }));

    for (const [key, name, placeholder, description] of [
      ["githubRepository", "GitHub repository", "owner/repository", "Copy the owner and repository name from the repository address."],
      ["githubBranch", "GitHub branch", "Repository default branch", "Leave this empty to use the default branch. Use the same branch on all devices."],
      ["githubToken", "GitHub access token", "Personal access token", "Paste the token displayed after you select Generate token on GitHub."],
    ] as const) {
      new Setting(containerEl).setName(name).setDesc(description).addText((text) => {
        if (key === "githubToken") text.inputEl.type = "password";
        text.setPlaceholder(placeholder).setValue(this.plugin.settings[key]);
        text.onChange(async (value) => {
          const next = value.trim();
          if (key !== "githubToken" && this.plugin.settings[key] !== next) {
            this.plugin.settings.baseline = {};
          }
          this.plugin.settings[key] = next;
          await this.plugin.saveSettings();
        });
      });
    }
  }

  private displayGitLabSettings(container: HTMLElement): void {
    for (const [key, name, placeholder] of [
      ["gitlabUrl", "GitLab server", "https://gitlab.com"],
      ["gitlabProject", "GitLab project", "group/subgroup/project or numeric ID"],
      ["gitlabBranch", "GitLab branch", "Project default branch"],
      ["gitlabToken", "GitLab access token", "Access token with api scope"],
    ] as const) {
      new Setting(container).setName(name).addText(text => {
        if (key === "gitlabToken") text.inputEl.type = "password";
        text.setPlaceholder(placeholder).setValue(this.plugin.settings[key]).onChange(async value => {
          const next = value.trim();
          if (key !== "gitlabToken" && this.plugin.settings[key] !== next) this.plugin.settings.baseline = {};
          this.plugin.settings[key] = next;
          await this.plugin.saveSettings();
        });
      });
    }
  }

  private boxSignIn?: AbortController;

  private displayBoxSettings(containerEl: HTMLElement): void {
    for (const [key, name, placeholder, password] of [
      ["boxClientId", "Box client ID", "Client ID", false],
      ["boxClientSecret", "Box client secret", "Client secret", true],
    ] as const) {
      new Setting(containerEl).setName(name).addText((text) => {
        if (password) text.inputEl.type = "password";
        text.setPlaceholder(placeholder).setValue(this.plugin.settings[key]);
        text.onChange(async (value) => {
          this.plugin.settings[key] = value.trim();
          await this.plugin.saveSettings();
        });
      });
    }
    new Setting(containerEl)
      .setName("Box redirect URLs")
      .setDesc("In Box Developer Console → Configuration → OAuth 2.0 Redirect URI, save each URL exactly as written here, including host, port, path, and trailing slash.")
      .addTextArea((text) => text
        .setPlaceholder("http://localhost:53682/callback\nhttp://localhost:53684/callback")
        .setValue(this.plugin.settings.boxRedirectUri)
        .onChange(async (value) => {
          this.plugin.settings.boxRedirectUri = value.trim();
          await this.plugin.saveSettings();
        }));
    let cancelSignIn: import("obsidian").ButtonComponent | undefined;
    new Setting(containerEl)
      .setName("Box account")
      .setDesc(this.plugin.settings.boxRefreshToken ? "Box is connected." : "Connect your Box account.")
      .addButton((button) => button
        .setButtonText(Platform.isMobile ? "Connect on desktop" : this.plugin.settings.boxRefreshToken ? "Reconnect Box" : "Connect Box")
        .setDisabled(Platform.isMobile || !!this.boxSignIn)
        .onClick(async () => {
          if (this.boxSignIn) return;
          const signIn = new AbortController();
          this.boxSignIn = signIn;
          button.setDisabled(true);
          cancelSignIn?.setDisabled(false);
          try {
            await connectBox(this.plugin.settings, {
              signal: signIn.signal,
              onRedirect: (uri) => this.plugin.notify(`Box sign-in redirect URL: ${uri}`, "INFO", 10_000),
            });
            this.plugin.settings.baseline = {};
            await this.plugin.saveSettings();
            this.plugin.notify("Box connected.");
          } catch (error) {
            if (signIn.signal.aborted) this.plugin.notify("Box sign-in cancelled.");
            else {
              const message = error instanceof Error ? error.message : String(error);
              this.plugin.notify(`Box connection failed: ${message}`, "ERROR");
            }
          } finally {
            this.boxSignIn = undefined;
            this.display();
          }
        }))
      .addButton((button) => {
        cancelSignIn = button.setButtonText("Cancel sign-in")
          .setDisabled(!this.boxSignIn)
          .onClick(() => { this.boxSignIn?.abort(); });
      })
      .addButton((button) => button.setButtonText("Disconnect").onClick(async () => {
        this.plugin.settings.boxRefreshToken = "";
        this.plugin.settings.boxAccessToken = "";
        this.plugin.settings.boxAccessTokenExpiresAt = 0;
        this.plugin.settings.baseline = {};
        await this.plugin.saveSettings();
        this.display();
      }));
  }

  private displayGoogleSettings(containerEl: HTMLElement): void {
    new Setting(containerEl)
      .setName("Google OAuth client ID")
      .addText((text) =>
        text
          .setPlaceholder("...apps.googleusercontent.com")
          .setValue(this.plugin.settings.googleClientId)
          .onChange(async (value) => {
            this.plugin.settings.googleClientId = value.trim();
            await this.plugin.saveSettings();
          })
      );
    new Setting(containerEl)
      .setName("Google OAuth client secret (if required)")
      .addText((text) => {
        text.inputEl.type = "password";
        text
          .setPlaceholder("Client secret")
          .setValue(this.plugin.settings.googleClientSecret)
          .onChange(async (value) => {
            this.plugin.settings.googleClientSecret = value.trim();
            await this.plugin.saveSettings();
          });
      });
    new Setting(containerEl)
      .setName("Google account")
      .setDesc(
        this.plugin.settings.googleRefreshToken
          ? "Google Drive is connected."
          : Platform.isMobile ? "Connect Google Drive on desktop, then securely transfer the plugin settings to this device." : "Connect an account to authorize this plugin to manage its own Drive files."
      )
      .addButton((button) =>
        button
          .setButtonText(
            Platform.isMobile ? "Connect on desktop" : this.plugin.settings.googleRefreshToken
              ? "Reconnect Google Drive"
              : "Connect Google Drive"
          )
          .setDisabled(Platform.isMobile)
          .onClick(async () => {
            button.setButtonText("Return to Google sign-in");
            if (connectGoogleDrive.resume((message) => this.plugin.notify(message, "WARN"))) return;
            try {
              await connectGoogleDrive(this.plugin.settings);
              this.plugin.settings.baseline = {};
              await this.plugin.saveSettings();
              this.plugin.notify("Google Drive connected.");
              this.display();
            } catch (error) {
              console.error("Google Drive connection failed", error);
              const message = error instanceof Error ? error.message : String(error);
              this.plugin.notify(`Google Drive connection failed: ${message}`, "ERROR");
            } finally {
              button.setButtonText(this.plugin.settings.googleRefreshToken ? "Reconnect Google Drive" : "Connect Google Drive");
            }
          })
      )
      .addButton((button) =>
        button.setButtonText("Disconnect").onClick(async () => {
          this.plugin.settings.googleRefreshToken = "";
          this.plugin.settings.googleAccessToken = "";
          this.plugin.settings.googleAccessTokenExpiresAt = 0;
          this.plugin.settings.baseline = {};
          await this.plugin.saveSettings();
          this.display();
        })
      );
  }
}
