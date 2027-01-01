export const NAMED_WEBDAV_PROVIDERS = ["koofr", "kdrive", "opendrive", "folderfort", "filen", "infinicloud", "nextcloud", "dosya", "cloudme", "hidrive"] as const;
export type NamedWebDavProvider = typeof NAMED_WEBDAV_PROVIDERS[number];

export const NAMED_S3_PROVIDERS = ["oracle", "supabase", "tigris", "fastly-object-storage"] as const;
export type NamedS3Provider = typeof NAMED_S3_PROVIDERS[number];

export const PROVIDER_KINDS = ["webdav", "google-drive", "s3", "azure-blob", "dropbox", "onedrive", "yandex-disk", "pcloud", "webdis", "box", "github", "gitlab", ...NAMED_WEBDAV_PROVIDERS, ...NAMED_S3_PROVIDERS] as const;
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
  packLocal?: FileSignature;
}

export type WebDavConnection = {
  webdavUrl: string;
  webdavUsername: string;
  webdavPassword: string;
};

type NamedWebDavSettings = Record<`${NamedWebDavProvider}${"Url" | "Username" | "Password"}`, string>;

export type S3Connection = {
  s3Endpoint: string;
  s3Region: string;
  s3Bucket: string;
  s3AccessKey: string;
  s3SecretKey: string;
};

type NamedS3Settings = Record<`${NamedS3Provider}-${keyof S3Connection}`, string>;

export interface PluginSettings extends WebDavConnection, NamedWebDavSettings, S3Connection, NamedS3Settings {
  packSync: boolean;
  packDisableAt: number;
  packEnableRequested: boolean;
  packIntervalMinutes: number;
  packSizeKiB: number;
  packEditsPerFile: number;
  hybridSync: boolean;
  pauseOnWeakInternet: boolean;
  lowBatteryThreshold: number;
  syncMode: "cloud" | "syncthing" | "lan" | "external";
  provider: ProviderKind;
  remoteFolder: string;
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
  gitlabUrl: string;
  gitlabProject: string;
  gitlabBranch: string;
  gitlabToken: string;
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
  syncOnQuit: boolean;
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
  syncPluginSettings: boolean;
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
  packSync: false,
  packDisableAt: 0,
  packEnableRequested: false,
  packIntervalMinutes: 15,
  packSizeKiB: 256,
  packEditsPerFile: 20,
  hybridSync: false,
  pauseOnWeakInternet: false,
  lowBatteryThreshold: 0,
  syncMode: "cloud",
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
  infinicloudUrl: "",
  infinicloudUsername: "",
  infinicloudPassword: "",
  nextcloudUrl: "",
  nextcloudUsername: "",
  nextcloudPassword: "",
  dosyaUrl: "",
  dosyaUsername: "",
  dosyaPassword: "",
  cloudmeUrl: "",
  cloudmeUsername: "",
  cloudmePassword: "",
  hidriveUrl: "",
  hidriveUsername: "",
  hidrivePassword: "",
  "oracle-s3Endpoint": "",
  "oracle-s3Region": "",
  "oracle-s3Bucket": "",
  "oracle-s3AccessKey": "",
  "oracle-s3SecretKey": "",
  "supabase-s3Endpoint": "",
  "supabase-s3Region": "",
  "supabase-s3Bucket": "",
  "supabase-s3AccessKey": "",
  "supabase-s3SecretKey": "",
  "tigris-s3Endpoint": "",
  "tigris-s3Region": "",
  "tigris-s3Bucket": "",
  "tigris-s3AccessKey": "",
  "tigris-s3SecretKey": "",
  "fastly-object-storage-s3Endpoint": "",
  "fastly-object-storage-s3Region": "",
  "fastly-object-storage-s3Bucket": "",
  "fastly-object-storage-s3AccessKey": "",
  "fastly-object-storage-s3SecretKey": "",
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
  gitlabUrl: "https://gitlab.com",
  gitlabProject: "",
  gitlabBranch: "",
  gitlabToken: "",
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
  syncOnQuit: true,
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
  syncPluginSettings: false,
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
