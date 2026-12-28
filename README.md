# OCloudSync

OCloudSync synchronizes an Obsidian vault with WebDAV, Google Drive, S3-compatible storage, Azure Blob, Dropbox, OneDrive, Yandex Disk, pCloud, Webdis, Box, or GitHub. It supports automatic, scheduled, and manual sync, configurable exclusions, conflict handling, and optional end-to-end encryption. Markdown conflicts can be merged, including with CRDT updates.

## Installation

Install OCloudSync from Obsidian's Community plugins, or copy `main.js`, `manifest.json`, and `styles.css` into `<vault>/<configDir>/plugins/ocloudsync`. The configuration directory is usually `.obsidian`, unless it was changed in Obsidian settings. Restart Obsidian, open **Settings → Community plugins**, and enable OCloudSync.

## Setup

Open **Settings → OCloudSync**, choose a cloud provider, and enter its connection details. Connect the account when a provider offers a sign-in button, then select **Sync now**. Use the same encryption password and encryption method on every device. Exported settings contain credentials and encryption secrets, so store those files securely.

The plugin supports desktop and mobile Obsidian. Some OAuth sign-in flows require a desktop connection; those providers explain this in their connection settings. Keep a separate backup of important vault data before enabling deletion sync or changing encryption settings.



### Connect a phone with a QR code

Install OCloudSync on both devices and open **Settings → OCloudSync → Export**. On the connected device, select **Show QR code**. On the phone, select **Scan QR code** and scan each displayed part. Choose **Connect and sync** to copy the provider, credentials, encryption password and sync preferences, then start the first sync. If the camera is unavailable, the scanner can read a locally selected photo of the QR code.

The codes contain the same credentials as the JSON export. Keep them private. Each device keeps its own sync history and device ID. If the source device uses **Prefer this device**, the receiving device starts with **Keep newer** so the source remains primary.

### GitHub

Create a private repository with an initial commit and choose **GitHub** in OCloudSync. Enter its `owner/repository` name and a fine-grained personal access token scoped to that repository with **Contents: Read and write**. Leave **GitHub branch** blank to use the default branch, or enter an existing writable branch. Set **Remote folder** to a dedicated path such as `vault` so repository metadata and the initial README stay outside the sync folder.

Under **GitHub synchronization mode**, choose **Git synchronize** on desktop to use an installed Git executable. Each sync with cloud changes pushes one commit to the selected branch. The first run fetches repository history into a temporary local Git cache. This desktop mode uses Node.js filesystem APIs to manage that cache outside the vault and starts the installed Git executable as a subprocess. OCloudSync does not use or change any Git checkout in your vault. If another device updates the branch while a commit is being prepared, run sync again to fetch that update.

On mobile, **Git synchronize** uses the GitHub Git API to publish one commit per sync without installing Git. Use the same repository, branch and remote folder on both devices. Settings imported via QR also carry the selected GitHub synchronization mode.

GitHub records file changes and deletions as commits. Earlier versions remain in Git history. Large vaults can hit GitHub API rate limits.

### Local backups

In **Pro settings → Local backups**, select a schedule or enable **Back up before a large sync**. Scheduled backups run while Obsidian is open and catch up when it reopens. Pre-sync backups run before at least 20 potential file changes, at least 5 planned deletions, or a sync that passes the mass-change confirmation. If the backup fails, that sync stops before modifying files.

Backups are stored under the hidden `.ocloudsync-backups` folder at the root of the local vault. Each completed snapshot has a `vault` folder for local notes and attachments, and a `remote` folder when cloud copies were saved. Copy individual files from those folders to their original locations to restore them. The plugin keeps backup files on this device in readable form and does not automatically delete snapshots.
