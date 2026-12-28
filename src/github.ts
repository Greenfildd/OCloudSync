import { requestUrl } from "obsidian";
import { checkStorageCapacity } from "./cloud-errors";
import type { CloudProvider, FileEntry, PluginSettings } from "./types";

interface GitHubCommit {
  sha: string;
  commit: {
    tree: { sha: string };
    committer: { date: string };
  };
}

interface GitHubTreeEntry {
  path: string;
  type: string;
  mode: string;
  sha: string;
  size?: number;
}

interface GitHubFile extends FileEntry {
  revision: string;
  mode: string;
}

const API = "https://api.github.com";
export const GITHUB_MAX_FILE_BYTES = 100 * 1024 * 1024;

export class GitBranchChangedError extends Error {
  constructor() {
    super("The GitHub branch changed during synchronization. Run sync again to fetch the latest changes.");
  }
}

export function validateGitTreePaths(files: ReadonlyMap<string, FileEntry>): void {
  for (const path of files.keys()) {
    let parent = path;
    while (parent.includes("/")) {
      parent = parent.slice(0, parent.lastIndexOf("/"));
      if (files.has(parent)) throw new Error(`The GitHub branch contains a file and folder named "${parent}".`);
    }
  }
}

export function githubPathParts(path: string): string[] {
  const parts = path.split("/").filter(Boolean);
  if (parts.some((part) => part === "." || part === ".." || part.includes("\\"))) {
    throw new Error("Invalid GitHub file or folder path.");
  }
  return parts;
}

export function githubConnection(settings: PluginSettings) {
  const repository = settings.githubRepository.trim();
  if (!/^[\w-]+\/[\w.-]+$/.test(repository) || /\/(?:\.|\.\.)$/.test(repository)) {
    throw new Error("Enter a GitHub repository as owner/repository.");
  }
  const token = settings.githubToken.trim();
  if (!token) throw new Error("Enter a GitHub personal access token.");
  return {
    repository,
    token,
    branch: settings.githubBranch.trim(),
    folder: githubPathParts(settings.remoteFolder).join("/"),
  };
}

function encodeBase64(data: ArrayBuffer): string {
  const bytes = new Uint8Array(data);
  const chunks: string[] = [];
  // A multiple of three avoids padding between chunks.
  const chunkSize = 24 * 1024;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    chunks.push(btoa(String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))));
  }
  return chunks.join("");
}

export class GitHubProvider implements CloudProvider {
  private readonly repositoryPath: string;
  private readonly folderPrefix: string;
  private readonly token: string;
  private branch: string;
  private files?: Map<string, GitHubFile>;
  protected snapshotHead?: GitHubCommit;
  private mutationQueue: Promise<void> = Promise.resolve();

  constructor(settings: PluginSettings) {
    const { repository, token, branch, folder } = githubConnection(settings);
    this.token = token;
    this.repositoryPath = `/repos/${repository}`;
    this.branch = branch;
    this.folderPrefix = folder ? `${folder}/` : "";
  }

  protected async request(path: string, method = "GET", body?: object, accept = "application/vnd.github+json") {
    const response = await requestUrl({
      url: `${API}${this.repositoryPath}${path}`,
      method,
      contentType: body ? "application/json" : undefined,
      body: body ? JSON.stringify(body) : undefined,
      headers: {
        Accept: accept,
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
      throw: false,
    });
    if (response.status < 200 || response.status >= 300) {
      checkStorageCapacity(response.status, response.text);
      const rateLimited = response.status === 429 || response.headers["x-ratelimit-remaining"] === "0";
      const reason = rateLimited ? "API rate limit reached" : `HTTP ${response.status}`;
      throw new Error(`GitHub ${method} failed (${reason}).`);
    }
    return response;
  }

  protected async getBranch(): Promise<string> {
    if (!this.branch) {
      const { json } = await this.request("");
      this.branch = (json as { default_branch: string }).default_branch;
    }
    return this.branch;
  }

  protected fullPath(path: string): string {
    return this.folderPrefix + githubPathParts(path).join("/");
  }

  async list(createMissingFolder = true): Promise<GitHubFile[]> {
    const branch = await this.getBranch();
    const { json: headJson } = await this.request(`/commits/${encodeURIComponent(`heads/${branch}`)}`);
    const head = headJson as GitHubCommit;
    const { json } = await this.request(`/git/trees/${head.commit.tree.sha}?recursive=1`);
    const tree = json as { tree: GitHubTreeEntry[]; truncated: boolean };
    if (tree.truncated) {
      throw new Error("GitHub returned an incomplete file listing. Use a smaller repository for this vault.");
    }

    const entries: GitHubTreeEntry[] = [];
    for (const entry of tree.tree) {
      if (entry.type === "tree") continue;
      if (this.folderPrefix.startsWith(`${entry.path}/`)) throw new Error("The GitHub remote folder points to a file.");
      if (!entry.path.startsWith(this.folderPrefix)) continue;
      if (entry.type !== "blob" || entry.mode === "120000") {
        throw new Error("The GitHub remote folder contains a symbolic link or submodule.");
      }
      entries.push(entry);
    }

    const previousFiles = this.files;
    if (previousFiles && (entries.length !== previousFiles.size || entries.some((entry) =>
      previousFiles.get(entry.path.slice(this.folderPrefix.length))?.revision !== entry.sha))) {
      throw new GitBranchChangedError();
    }

    const files = new Map<string, GitHubFile>();
    for (const entry of entries) {
      const path = entry.path.slice(this.folderPrefix.length);
      const cached = previousFiles?.get(path);
      if (cached) {
        files.set(path, cached);
        continue;
      }

      if (!createMissingFolder) {
        files.set(path, { path, mtime: 0, size: entry.size ?? 0, revision: entry.sha, mode: entry.mode, isFolder: false });
        continue;
      }

      const params = new URLSearchParams({ sha: head.sha, path: entry.path, per_page: "1" });
      const { json: history } = await this.request(`/commits?${params}`);
      const latest = (history as GitHubCommit[])[0];
      const mtime = Date.parse(latest?.commit.committer.date ?? "");
      if (!Number.isFinite(mtime) || entry.size === undefined) {
        throw new Error("GitHub returned incomplete file metadata.");
      }
      files.set(path, { path, mtime, size: entry.size, revision: entry.sha, mode: entry.mode, isFolder: false });
    }
    this.files = files;
    this.snapshotHead = head;
    return [...files.values()];
  }

  async read(path: string): Promise<ArrayBuffer> {
    const file = (await this.getFiles()).get(path);
    if (!file) throw new Error(`GitHub file not found: ${path}`);
    const response = await this.request(`/git/blobs/${file.revision}`, "GET", undefined, "application/vnd.github.raw+json");
    return response.arrayBuffer;
  }

  protected async getFiles(): Promise<Map<string, GitHubFile>> {
    if (!this.files) await this.list();
    return this.files!;
  }

  protected mutate(operation: () => Promise<void>): Promise<void> {
    // Serialize writes to the same GitHub destination.
    const mutation = this.mutationQueue.then(operation);
    this.mutationQueue = mutation;
    return mutation;
  }

  write(path: string, data: ArrayBuffer): Promise<void> {
    return this.mutate(async () => {
      if (data.byteLength > GITHUB_MAX_FILE_BYTES) {
        throw new Error(`GitHub files must be at most 100 MiB: ${path}`);
      }
      const files = await this.getFiles();
      const branch = await this.getBranch();
      const fullPath = this.fullPath(path).split("/").map(encodeURIComponent).join("/");
      const previous = files.get(path);
      const { json } = await this.request(`/contents/${fullPath}`, "PUT", {
        branch,
        message: "OCloudSync: update vault file",
        content: encodeBase64(data),
        sha: previous?.revision,
      });
      const { content, commit } = json as {
        content: { sha: string };
        commit: { committer: { date: string } };
      };
      const mtime = Date.parse(commit.committer.date);
      if (!Number.isFinite(mtime) || !content.sha) {
        throw new Error("GitHub returned incomplete metadata for the uploaded file.");
      }
      files.set(path, {
        path,
        size: data.byteLength,
        mtime,
        revision: content.sha,
        mode: previous?.mode ?? "100644",
        isFolder: false,
      });
    });
  }

  delete(path: string): Promise<void> {
    return this.mutate(async () => {
      const files = await this.getFiles();
      const file = files.get(path);
      if (!file) return;
      const branch = await this.getBranch();
      const fullPath = this.fullPath(path).split("/").map(encodeURIComponent).join("/");
      await this.request(`/contents/${fullPath}`, "DELETE", {
        branch,
        message: "OCloudSync: delete vault file",
        sha: file.revision,
      });
      files.delete(path);
    });
  }
}

/** Mobile Git transport using GitHub Git objects. Only publishing the ref changes the branch. */
export class GitHubMobileGitProvider extends GitHubProvider {
  private snapshot?: Promise<GitHubFile[]>;
  private readonly original = new Map<string, GitHubFile>();
  private readonly changedPaths = new Set<string>();
  private readonly timestamp = Math.floor(Date.now() / 1000) * 1000;

  async list(): Promise<GitHubFile[]> {
    this.snapshot ??= super.list().then((files) => {
      for (const file of files) this.original.set(file.path, file);
      return files;
    });
    await this.snapshot;
    return [...(await this.getFiles()).values()];
  }

  write(path: string, data: ArrayBuffer): Promise<void> {
    return this.mutate(async () => {
      if (data.byteLength > GITHUB_MAX_FILE_BYTES) {
        throw new Error(`GitHub files must be at most 100 MiB: ${path}`);
      }
      const files = await this.getFiles();
      const previous = files.get(path);
      const { json } = await this.request("/git/blobs", "POST", {
        content: encodeBase64(data), encoding: "base64",
      });
      const { sha } = json as { sha: string };
      if (!sha) throw new Error("GitHub did not return an ID for the uploaded blob.");
      if (previous?.revision === sha) return;
      const original = this.original.get(path);
      files.set(path, original?.revision === sha ? original : {
        path, revision: sha, size: data.byteLength, mtime: this.timestamp,
        mode: previous?.mode ?? original?.mode ?? "100644", isFolder: false,
      });
      this.changedPaths.add(path);
    });
  }

  delete(path: string): Promise<void> {
    return this.mutate(async () => {
      if ((await this.getFiles()).delete(path)) this.changedPaths.add(path);
    });
  }

  async commit(): Promise<void> {
    if (this.changedPaths.size === 0) return;
    const files = await this.getFiles();
    validateGitTreePaths(files);
    const tree = [...this.changedPaths].flatMap((path) => {
      const current = files.get(path);
      const previous = this.original.get(path);
      if (current?.revision === previous?.revision) return [];
      return [{
        path: this.fullPath(path),
        mode: current?.mode ?? previous?.mode ?? "100644",
        type: "blob",
        sha: current?.revision ?? null,
      }];
    });
    if (tree.length === 0) return;

    const head = this.snapshotHead;
    if (!head) throw new Error("GitHub did not return a branch commit.");
    const branch = (await this.getBranch()).split("/").map(encodeURIComponent).join("/");
    const branchHead = async () => {
      const { json } = await this.request(`/git/ref/heads/${branch}`);
      return (json as { object: { sha: string } }).object.sha;
    };

    const { json: treeResult } = await this.request("/git/trees", "POST", {
      base_tree: head.commit.tree.sha, tree,
    });
    const { sha: treeSha } = treeResult as { sha: string };
    if (!treeSha) throw new Error("GitHub did not return an ID for the new tree.");
    const author = {
      name: "OCloudSync",
      email: "ocloudsync@users.noreply.github.com",
      date: new Date(this.timestamp).toISOString(),
    };
    const { json: commitResult } = await this.request("/git/commits", "POST", {
      message: "OCloudSync: synchronize vault",
      tree: treeSha,
      parents: [head.sha],
      author,
      committer: author,
    });
    const { sha } = commitResult as { sha: string };
    if (!sha) throw new Error("GitHub did not return an ID for the new commit.");
    if (await branchHead() !== head.sha) throw new GitBranchChangedError();
    try {
      await this.request(`/git/refs/heads/${branch}`, "PATCH", { sha, force: false });
    } catch (error) {
      // A ref update can race with another client or complete before a connection is lost.
      const current = await branchHead().catch(() => undefined);
      if (current !== sha) {
        if (current && current !== head.sha) throw new GitBranchChangedError();
        throw error;
      }
    }
    this.snapshotHead = { sha, commit: { tree: { sha: treeSha }, committer: { date: author.date } } };
    this.original.clear();
    for (const [path, file] of files) this.original.set(path, file);
    this.changedPaths.clear();
  }
}
