import { NAMED_S3_SETUP } from "./named-s3";
import { NAMED_WEBDAV_SETUP } from "./named-webdav";
import type { ProviderKind } from "./types";

export const PROVIDER_SETUP: Record<ProviderKind, {
  instructions: string;
  links: { label: string; url: string }[];
}> = {
  ...NAMED_WEBDAV_SETUP,
  ...NAMED_S3_SETUP,
  webdav: {
    instructions: "Copy the HTTPS WebDAV address from your server. In Nextcloud, create an app password under Personal settings → Security, then enter it with your username.",
    links: [{ label: "Nextcloud WebDAV setup", url: "https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html" }],
  },
  "google-drive": {
    instructions: "Enable the Google Drive API, then create a Desktop app OAuth client in Google Auth Platform. Enter the client ID and its secret if required, then connect from desktop Obsidian.",
    links: [
      { label: "Enable Google Drive API", url: "https://console.cloud.google.com/apis/library/drive.googleapis.com" },
      { label: "Create OAuth client", url: "https://console.cloud.google.com/auth/clients" },
    ],
  },
  s3: {
    instructions: "Create a bucket and an access key restricted to listing, reading, writing and deleting its objects. Enter the bucket, region, and key pair. For S3-compatible services, also enter their endpoint URL.",
    links: [
      { label: "Open AWS S3", url: "https://s3.console.aws.amazon.com/s3/buckets" },
      { label: "Open AWS IAM", url: "https://console.aws.amazon.com/iam/" },
    ],
  },
  "azure-blob": {
    instructions: "Open your Storage account → Containers → your container → Generate SAS. Grant Read, Create, Write, Delete and List, then paste the full container SAS URL.",
    links: [{ label: "Open Azure Storage accounts", url: "https://portal.azure.com/#view/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FstorageAccounts" }],
  },
  dropbox: {
    instructions: "Create a Scoped access app. In Permissions, enable account_info.read, files.metadata.read, files.content.read and files.content.write, then click Submit. Copy the App key and connect using the browser code.",
    links: [
      { label: "Create Dropbox app", url: "https://www.dropbox.com/developers/apps/create" },
      { label: "Manage Dropbox app permissions", url: "https://www.dropbox.com/developers/apps" },
    ],
  },
  onedrive: {
    instructions: "Register an application that accepts personal Microsoft accounts. Add the Desktop redirect URI http://localhost and enable public client flows for mobile. Paste the Application (client) ID, then connect.",
    links: [
      { label: "Open Microsoft App registrations", url: "https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade" },
      { label: "Microsoft app setup guide", url: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app" },
    ],
  },
  "yandex-disk": {
    instructions: "Create a Yandex OAuth app for API access with read and write permissions for Yandex Disk. Enter its application ID, open Yandex authorization below, then paste the access token.",
    links: [
      { label: "Create Yandex OAuth app", url: "https://oauth.yandex.ru/client/new/" },
      { label: "Yandex token guide", url: "https://yandex.ru/dev/id/doc/ru/tokens/debug-token" },
    ],
  },
  pcloud: {
    instructions: "Create a pCloud app in My Apps. Follow pCloud's OAuth token flow to obtain an access token, paste it below, and select your account region.",
    links: [
      { label: "Open pCloud My Apps", url: "https://docs.pcloud.com/my_apps/" },
      { label: "pCloud token guide", url: "https://docs.pcloud.com/methods/oauth_2.0/authorize.html" },
    ],
  },
  webdis: {
    instructions: "Set up Webdis on your own server with HTTPS and HTTP authentication. Allow SCAN, GET, SET and DEL for the sync account. Enter your gateway URL and login below.",
    links: [{ label: "Webdis setup and access control", url: "https://github.com/nicolasff/webdis" }],
  },
  box: {
    instructions: "Create a standard OAuth 2.0 app with read and write access. Copy its client ID and secret, and register each localhost redirect URL you enter below. Connect from desktop Obsidian.",
    links: [{ label: "Open Box Developer Console", url: "https://app.box.com/developers/console" }],
  },
  gitlab: {
    instructions: "Create a private project and initialize it with a README. Create an access token with api scope and write access to the project branch. Enter the project path or numeric ID and choose a remote folder for vault files.",
    links: [
      { label: "Create GitLab project", url: "https://gitlab.com/projects/new" },
      { label: "Create GitLab access token", url: "https://gitlab.com/-/user_settings/personal_access_tokens" },
    ],
  },
  github: {
    instructions: "1. Create a private repository and select Add a README to initialize the branch. 2. Create a fine-grained token, choose Only select repositories, and select that repository. The token form opens with Contents: Read and write prefilled.",
    links: [
      { label: "1. Create GitHub repository", url: "https://github.com/new" },
      { label: "2. Create GitHub access token", url: "https://github.com/settings/personal-access-tokens/new?name=OCloudSync&contents=write" },
    ],
  },
};
