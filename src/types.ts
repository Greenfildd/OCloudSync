export const NAMED_WEBDAV_PROVIDERS = ["koofr", "kdrive", "opendrive", "folderfort", "filen"] as const;
export type NamedWebDavProvider = typeof NAMED_WEBDAV_PROVIDERS[number];

export const PROVIDER_KINDS = ["webdav", "google-drive", "s3", "azure-blob", "dropbox", "onedrive", "yandex-disk", "pcloud", "webdis", "box", "github", ...NAMED_WEBDAV_PROVIDERS] as const;
export type ProviderKind = typeof PROVIDER_KINDS[number];
export type RibbonAction = "sync" | "settings";
export type EncryptionMethod = "aes-gcm" | "openssl-aes-cbc";

export interface FileEntry {
  path: string;
  mtime: number;
  size: number;
  revision?: string;
  isFolder: false;
}

export interface StorageQuota {
  total?: number;
  remaining?: number;
}

export interface CloudProvider {
  list(createMissingFolder?: boolean): Promise<FileEntry[]>;
  storageQuota?(): Promise<StorageQuota>;
  read(path: string): Promise<ArrayBuffer>;
  write(path: string, data: ArrayBuffer, mtime: number): Promise<void>;
  delete(path: string): Promise<void>;
  commit?(): Promise<void>;
}

export interface FileSignature {
  mtime: number;
  size: number;
  revision?: string;
}

export interface SyncBaseline {
  deletedOnDevice?: string;
  local: FileSignature;
  remote: FileSignature;
  baseContent?: string;
}

export type WebDavConnection = {
  webdavUrl: string;
  webdavUsername: string;
  webdavPassword: string;
};

type NamedWebDavSettings = Record<`${NamedWebDavProvider}${"Url" | "Username" | "Password"}`, string>;

export interface PluginSettings extends WebDavConnection, NamedWebDavSettings {
  provider: ProviderKind;
  remoteFolder: string;
  s3Endpoint: string;
  s3Region: string;
  s3Bucket: string;
  s3AccessKey: string;
  s3SecretKey: string;
  azureSasUrl: string;
  dropboxAppKey: string;
  dropboxRefreshToken: string;
  dropboxAccessToken: string;
  dropboxAccessTokenExpiresAt: number;
  oneDriveClientId: string;
  oneDriveRefreshToken: string;
  oneDriveAccessToken: string;
  oneDriveAccessTokenExpiresAt: number;
  oneDriveFullAccess: boolean;
  yandexDiskToken: string;
  yandexDiskClientId: string;
  pcloudToken: string;
  pcloudRegion: "us" | "eu";
  webdisUrl: string;
  webdisUsername: string;
  webdisPassword: string;
  githubRepository: string;
  githubBranch: string;
  githubToken: string;
  githubSyncMode: "api" | "git";
  boxClientId: string;
  boxClientSecret: string;
  boxRedirectUri: string;
  boxAccessToken: string;
  boxRefreshToken: string;
  boxAccessTokenExpiresAt: number;
  googleClientId: string;
  googleClientSecret: string;
  googleRefreshToken: string;
  googleAccessToken: string;
  googleAccessTokenExpiresAt: number;
  autoSync: boolean;
  syncOnSave: boolean;
  noteEditIdleSeconds: number;
  showStorageUsage: boolean;
  distributeFiles: boolean;
  distributionMembers: string;
  autoConnectVault: boolean;
  autoProviderFailover: boolean;
  scheduledSync: boolean;
  scheduledSyncMinutes: number;
  backupIntervalDays: number;
  backupBeforeLargeSync: boolean;
  lastScheduledBackupAt: number;
  maxFileSizeMb: number;
  ignorePatterns: string;
  includeUnderscorePaths: boolean;
  syncConfigFolder: boolean;
  syncBookmarks: boolean;
  syncPlugins: boolean;
  excludedPluginIds: string;
  conflictAction: "keep-newer" | "keep-newer-local-tie" | "keep-larger" | "keep-both" | "merge-markdown" | "crdt" | "prefer-local";
  deviceId: string;
  pendingLocalFiles: Record<string, FileSignature>;
  encryptionPassword: string;
  encryptionMethod: EncryptionMethod;
  encryptionMethodTarget: EncryptionMethod;
  encryptionMigrationPending: boolean;
  encryptedFolderNameLimit: number;
  syncDeletions: boolean;
  confirmMassDeletions: boolean;
  deletionConfirmationThreshold: number;
  syncDeleteLocation: "obsidian" | "system";
  syncConcurrency: number;
  syncRecoveryPending: boolean;
  ribbonAction: RibbonAction;
  logText: string;
  baseline: Record<string, SyncBaseline>;
}

export const DEFAULT_SETTINGS: PluginSettings = {
  provider: "webdav",
  remoteFolder: "",
  webdavUrl: "",
  webdavUsername: "",
  webdavPassword: "",
  koofrUrl: "",
  koofrUsername: "",
  koofrPassword: "",
  kdriveUrl: "",
  kdriveUsername: "",
  kdrivePassword: "",
  opendriveUrl: "",
  opendriveUsername: "",
  opendrivePassword: "",
  folderfortUrl: "",
  folderfortUsername: "",
  folderfortPassword: "",
  filenUrl: "",
  filenUsername: "",
  filenPassword: "",
  s3Endpoint: "",
  s3Region: "us-east-1",
  s3Bucket: "",
  s3AccessKey: "",
  s3SecretKey: "",
  azureSasUrl: "",
  dropboxAppKey: "",
  dropboxRefreshToken: "",
  dropboxAccessToken: "",
  dropboxAccessTokenExpiresAt: 0,
  oneDriveClientId: "",
  oneDriveRefreshToken: "",
  oneDriveAccessToken: "",
  oneDriveAccessTokenExpiresAt: 0,
  oneDriveFullAccess: false,
  yandexDiskToken: "",
  yandexDiskClientId: "",
  pcloudToken: "",
  pcloudRegion: "us",
  webdisUrl: "",
  webdisUsername: "",
  webdisPassword: "",
  githubRepository: "",
  githubBranch: "",
  githubToken: "",
  githubSyncMode: "api",
  boxClientId: "",
  boxClientSecret: "",
  boxRedirectUri: "http://localhost:53682/callback",
  boxAccessToken: "",
  boxRefreshToken: "",
  boxAccessTokenExpiresAt: 0,
  googleClientId: "",
  googleClientSecret: "",
  googleRefreshToken: "",
  googleAccessToken: "",
  googleAccessTokenExpiresAt: 0,
  autoSync: true,
  syncOnSave: true,
  noteEditIdleSeconds: 3,
  showStorageUsage: false,
  distributeFiles: false,
  distributionMembers: "",
  autoConnectVault: false,
  autoProviderFailover: false,
  scheduledSync: false,
  scheduledSyncMinutes: 30,
  backupIntervalDays: 0,
  backupBeforeLargeSync: false,
  lastScheduledBackupAt: 0,
  maxFileSizeMb: 0,
  ignorePatterns: "",
  includeUnderscorePaths: false,
  syncConfigFolder: false,
  syncBookmarks: false,
  syncPlugins: false,
  excludedPluginIds: "",
  conflictAction: "keep-newer",
  deviceId: "",
  pendingLocalFiles: {},
  encryptionPassword: "",
  encryptionMethod: "aes-gcm",
  encryptionMethodTarget: "aes-gcm",
  encryptionMigrationPending: false,
  encryptedFolderNameLimit: 0,
  syncDeletions: true,
  confirmMassDeletions: false,
  deletionConfirmationThreshold: 10,
  syncDeleteLocation: "obsidian",
  syncConcurrency: 5,
  syncRecoveryPending: false,
  ribbonAction: "sync",
  logText: "",
  baseline: {},
};
