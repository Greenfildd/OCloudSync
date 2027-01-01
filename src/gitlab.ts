import { requestUrl } from "obsidian";
import { RemoteRevisionChanged } from "./revision-guard";
import type { CloudProvider, FileEntry, PluginSettings } from "./types";

export class GitLabProvider implements CloudProvider {
  private readonly base: string;
  private readonly folder: string;
  private branch: string;
  private files = new Map<string, { ref: string; commit: string }>();
  private dates = new Map<string, Promise<number>>();
  private queue = Promise.resolve();
  private listed = false;

  constructor(private readonly settings: PluginSettings) {
    const url = new URL(settings.gitlabUrl.trim() || "https://gitlab.com");
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
      throw new Error("Enter a GitLab server URL using HTTPS.");
    }
    const project = settings.gitlabProject.trim();
    if (!project || !settings.gitlabToken.trim()) throw new Error("Enter the GitLab project and access token.");
    this.base = url.href.replace(/\/$/, "") + "/api/v4/projects/" + encodeURIComponent(project);
    this.branch = settings.gitlabBranch.trim();
    this.folder = settings.remoteFolder.split("/").filter(Boolean).join("/");
  }

  private async request(path: string, method = "GET", data?: object) {
    const response = await requestUrl({
      url: this.base + path, method, headers: { "PRIVATE-TOKEN": this.settings.gitlabToken.trim() },
      contentType: data ? "application/json" : undefined, body: data ? JSON.stringify(data) : undefined, throw: false,
    });
    if (response.status < 200 || response.status >= 300) {
      throw new Error(`GitLab request failed (HTTP ${response.status}). Check the project, branch and token permissions.`);
    }
    return response;
  }

  private fileEndpoint(path: string) {
    return "/repository/files/" + encodeURIComponent(this.folder ? this.folder + "/" + path : path);
  }

  async list(): Promise<FileEntry[]> {
    await this.queue;
    if (!this.branch) {
      this.branch = (await this.request("")).json.default_branch;
      if (!this.branch) throw new Error("Initialize the GitLab repository with a commit before syncing.");
    }
    const head: string = (await this.request("/repository/branches/" + encodeURIComponent(this.branch))).json.commit.id;
    const prefix = this.folder ? this.folder + "/" : "";
    const snapshot = new Map<string, { ref: string; commit: string }>();
    const files: FileEntry[] = [];
    for (let page = 1; ; page++) {
      const entries = (await this.request(`/repository/tree?recursive=true&per_page=100&page=${page}&ref=${encodeURIComponent(head)}`)).json as
        { type: string; path: string; mode: string }[];
      const blobs = entries.filter(entry => entry.type === "blob" && /^100/.test(entry.mode) && entry.path.startsWith(prefix));
      for (let index = 0; index < blobs.length; index += 5) {
        await Promise.all(blobs.slice(index, index + 5).map(async entry => {
          const path = entry.path.slice(prefix.length);
          const metadata = await this.request(this.fileEndpoint(path) + "?ref=" + encodeURIComponent(head), "HEAD");
          const headers = Object.fromEntries(Object.entries(metadata.headers).map(([key, value]) => [key.toLowerCase(), value]));
          const commit = headers["x-gitlab-last-commit-id"];
          const size = Number(headers["x-gitlab-size"]);
          if (!commit || !Number.isSafeInteger(size) || size < 0) throw new Error("Invalid GitLab file metadata.");
          let date = this.dates.get(commit);
          if (!date) {
            date = this.request("/repository/commits/" + encodeURIComponent(commit))
              .then(response => Date.parse(response.json.committed_date));
            this.dates.set(commit, date);
          }
          const mtime = await date;
          if (!Number.isFinite(mtime)) throw new Error("Invalid GitLab commit date.");
          snapshot.set(path, { ref: head, commit });
          files.push({ path, size, mtime, revision: commit, isFolder: false });
        }));
      }
      if (entries.length < 100) break;
    }
    this.files = snapshot;
    this.listed = true;
    return files;
  }

  async read(path: string): Promise<ArrayBuffer> {
    if (!this.listed) await this.list();
    const file = this.files.get(path);
    if (!file) throw new RemoteRevisionChanged(path);
    return (await this.request(this.fileEndpoint(path) + "/raw?ref=" + encodeURIComponent(file.ref))).arrayBuffer;
  }

  async write(path: string, data: ArrayBuffer): Promise<void> {
    if (!this.listed) await this.list();
    const bytes = new Uint8Array(data);
    let binary = "";
    for (let index = 0; index < bytes.length; index += 8192) {
      binary += String.fromCharCode(...bytes.subarray(index, index + 8192));
    }
    await this.mutate(path, { content: btoa(binary), encoding: "base64" });
  }

  async delete(path: string): Promise<void> {
    if (!this.listed) await this.list();
    await this.mutate(path);
  }

  private mutate(path: string, fields?: object) {
    this.queue = this.queue.then(async () => {
      const expected = this.files.get(path);
      if (!fields && !expected) return;
      const action = fields ? (expected ? "update" : "create") : "delete";
      const filePath = this.folder ? this.folder + "/" + path : path;
      const response = await this.request("/repository/commits", "POST", {
        branch: this.branch,
        commit_message: fields ? "OCloudSync: sync file" : "OCloudSync: delete file",
        actions: [{ action, file_path: filePath, last_commit_id: expected?.commit, ...fields }],
      });
      if (fields) {
        const commit = response.json.id;
        if (typeof commit !== "string" || !commit) throw new Error("Missing GitLab commit ID.");
        this.files.set(path, { ref: commit, commit });
      } else {
        this.files.delete(path);
      }
    });
    return this.queue;
  }
}
