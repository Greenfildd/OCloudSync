import { CloudStorageFullError, isStorageCapacityError, isTransientNetworkError } from "./cloud-errors";
import { GitBranchChangedError, githubConnection, githubPathParts, GITHUB_MAX_FILE_BYTES, validateGitTreePaths } from "./github";
import type { CloudProvider, FileEntry, PluginSettings } from "./types";

interface GitFile extends FileEntry {
  revision: string;
  mode: string;
}

const FETCH_REF = "refs/ocloudsync/fetched";
const OBJECT_ID = /^[a-f0-9]{40}$/;
const UTF8 = new TextDecoder("utf-8", { fatal: true });

function runGit(directory: string, args: string[], input?: string | ArrayBuffer, extraEnv?: NodeJS.ProcessEnv): Promise<Buffer> {
  const { execFile } = require("node:child_process") as typeof import("node:child_process");
  const { devNull } = require("node:os") as typeof import("node:os");
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.toUpperCase().startsWith("GIT_")));
  return new Promise((resolve, reject) => {
    const child = execFile("git", ["--literal-pathspecs", ...args], {
      cwd: directory,
      env: {
        ...env,
        LC_ALL: "C",
        GIT_CONFIG_GLOBAL: devNull,
        GIT_CONFIG_NOSYSTEM: "1",
        GIT_TERMINAL_PROMPT: "0",
        ...extraEnv,
      },
      encoding: "buffer",
      maxBuffer: GITHUB_MAX_FILE_BYTES + 1024 * 1024,
      timeout: 5 * 60_000,
      windowsHide: true,
    }, (error, stdout, stderr) => {
      if (!error) resolve(stdout);
      else if (args[0] === "push" && isStorageCapacityError(0, stderr.toString("utf8"))) reject(new CloudStorageFullError());
      else if (["fetch", "ls-remote", "push"].includes(args[0]) &&
          (isTransientNetworkError(stderr.toString("utf8")) || error.killed)) {
        reject(new Error("Git network error. The remote connection is temporarily unavailable."));
      }
      else if (error.code === "ENOENT") reject(new Error("Git is not installed or is not available on the Obsidian PATH."));
      else if (args[0] === "push" && /non-fast-forward|fetch first|stale info/i.test(`${stdout}\n${stderr}`)) {
        reject(new GitBranchChangedError());
      } else {
        const advice = args[0] === "push" ? " Check repository write access and branch rules." :
          args[0] === "fetch" || args[0] === "ls-remote" ? " Check the GitHub token, repository and branch." : "";
        reject(new Error(`Git ${args[0]} failed.${advice}`));
      }
    });
    child.stdin?.on("error", () => { /* The process result reports early termination. */ });
    child.stdin?.end(input instanceof ArrayBuffer ? Buffer.from(input) : input);
  });
}

interface GitCache {
  repository: string;
  directory: string;
  commit?: string;
  folderPrefix?: string;
  files: Map<string, GitFile>;
}

export class GitHubGitCache {
  private cache?: GitCache;

  async open(repository: string): Promise<GitCache> {
    if (this.cache?.repository === repository) return this.cache;
    await this.close();
    const fs = require("node:fs/promises") as typeof import("node:fs/promises");
    const { tmpdir } = require("node:os") as typeof import("node:os");
    const { join } = require("node:path") as typeof import("node:path");
    const directory = await fs.mkdtemp(join(tmpdir(), "ocloudsync-git-"));
    this.cache = { repository, directory, files: new Map() };
    try {
      await runGit(directory, ["init", "--bare", "--template="]);
    } catch (error) {
      await this.close();
      throw error;
    }
    return this.cache;
  }

  async close(): Promise<void> {
    const cache = this.cache;
    this.cache = undefined;
    if (!cache) return;
    const { rm } = require("node:fs/promises") as typeof import("node:fs/promises");
    await rm(cache.directory, { recursive: true, force: true });
  }
}

interface GitSnapshot {
  cache: GitCache;
  branch: string;
  head: string;
  files: Map<string, GitFile>;
}

export class GitHubGitProvider implements CloudProvider {
  private readonly repository: string;
  private readonly token: string;
  private readonly url: string;
  private readonly configuredBranch: string;
  private readonly folderPrefix: string;
  private snapshot?: Promise<GitSnapshot>;
  private readonly changes = new Map<string, GitFile | undefined>();
  private readonly timestamp = Math.floor(Date.now() / 1000);

  constructor(settings: PluginSettings, private readonly sessionCache: GitHubGitCache) {
    const { repository, token, branch, folder } = githubConnection(settings);
    this.repository = repository;
    this.token = token;
    this.url = `https://github.com/${repository}.git`;
    this.configuredBranch = branch;
    this.folderPrefix = folder ? `${folder}/` : "";
  }

  private networkEnv(): NodeJS.ProcessEnv {
    const auth = Buffer.from(`x-access-token:${this.token}`).toString("base64");
    return {
      GIT_CONFIG_COUNT: "4",
      GIT_CONFIG_KEY_0: "http.https://github.com/.extraHeader",
      GIT_CONFIG_VALUE_0: `Authorization: Basic ${auth}`,
      GIT_CONFIG_KEY_1: "http.followRedirects",
      GIT_CONFIG_VALUE_1: "false",
      GIT_CONFIG_KEY_2: "credential.helper",
      GIT_CONFIG_VALUE_2: "",
      GIT_CONFIG_KEY_3: "protocol.allow",
      GIT_CONFIG_VALUE_3: "never",
      GIT_ALLOW_PROTOCOL: "https",
    };
  }

  private async openSnapshot(): Promise<GitSnapshot> {
    const cache = await this.sessionCache.open(this.repository);
    const { directory } = cache;
    const network = this.networkEnv();
    let branch = this.configuredBranch;
    if (!branch) {
      const remote = await runGit(directory, ["ls-remote", "--symref", "--", this.url, "HEAD"], undefined, network);
      branch = /^ref: refs\/heads\/(.+)\tHEAD$/m.exec(remote.toString("utf8"))?.[1] ?? "";
      if (!branch) throw new Error("GitHub repository has no default branch. Create an initial commit first.");
    }
    const ref = `refs/heads/${branch}`;
    await runGit(directory, ["check-ref-format", ref]);
    await runGit(directory, ["fetch", "--no-tags", "--no-recurse-submodules", "--", this.url, `+${ref}:${FETCH_REF}`], undefined, network);
    const head = (await runGit(directory, ["rev-parse", "--verify", FETCH_REF])).toString("ascii").trim();
    if (!OBJECT_ID.test(head)) throw new Error("Git returned an unsupported commit object ID.");

    const files = new Map<string, GitFile>();
    if (cache.commit === head && cache.folderPrefix === this.folderPrefix) {
      for (const [path, file] of cache.files) {
        if (path.startsWith(this.folderPrefix)) files.set(path.slice(this.folderPrefix.length), file);
      }
    } else {
      const listing = await runGit(directory, ["ls-tree", "-r", "-l", "-z", "--full-tree", head]);
      const metadata = new Map<string, GitFile>();
      for (const entry of UTF8.decode(listing).split("\0")) {
        if (!entry) continue;
        const tab = entry.indexOf("\t");
        const fullPath = entry.slice(tab + 1);
        if (this.folderPrefix.startsWith(`${fullPath}/`)) throw new Error("The GitHub remote folder points to a file.");
        if (!fullPath.startsWith(this.folderPrefix)) continue;
        const path = fullPath.slice(this.folderPrefix.length);
        const [mode, type, revision, size] = entry.slice(0, tab).trim().split(/\s+/);
        if (type !== "blob" || (mode !== "100644" && mode !== "100755") || !OBJECT_ID.test(revision)) {
          throw new Error("The GitHub remote folder contains an unsupported file, symbolic link or submodule.");
        }
        const previous = cache.files.get(fullPath);
        const mtime = previous?.revision === revision ? previous.mtime : Number((await runGit(directory,
          ["log", "-1", "--format=%ct", head, "--", fullPath])).toString("ascii").trim()) * 1000;
        if (!Number.isSafeInteger(mtime) || mtime <= 0 || !/^\d+$/.test(size)) {
          throw new Error("Git returned incomplete file metadata.");
        }
        const file: GitFile = { path, mtime, revision, size: Number(size), mode, isFolder: false };
        files.set(path, file);
        metadata.set(fullPath, file);
      }
      cache.commit = head;
      cache.folderPrefix = this.folderPrefix;
      cache.files = metadata;
    }
    return { cache, head, branch, files };
  }

  private getSnapshot(): Promise<GitSnapshot> {
    this.snapshot ??= this.openSnapshot();
    return this.snapshot;
  }

  async list(): Promise<FileEntry[]> {
    const { files } = await this.getSnapshot();
    return [...files.values()];
  }

  async read(path: string): Promise<ArrayBuffer> {
    const { cache, files } = await this.getSnapshot();
    const file = files.get(path);
    if (!file) throw new Error(`GitHub file not found: ${path}`);
    const data = await runGit(cache.directory, ["cat-file", "blob", file.revision]);
    return new Uint8Array(data).buffer;
  }

  async write(path: string, data: ArrayBuffer): Promise<void> {
    if (data.byteLength > GITHUB_MAX_FILE_BYTES) throw new Error(`GitHub files must be at most 100 MiB: ${path}`);
    const { cache, files } = await this.getSnapshot();
    const fullPath = this.fullPath(path);
    const revision = (await runGit(cache.directory, ["hash-object", "-w", "--stdin"], data)).toString("ascii").trim();
    if (!OBJECT_ID.test(revision)) throw new Error("Git returned an unsupported blob object ID.");
    const previous = files.get(path);
    if (previous?.revision === revision) return;
    const file: GitFile = {
      path, revision, size: data.byteLength, mtime: this.timestamp * 1000,
      mode: previous?.mode ?? "100644", isFolder: false,
    };
    files.set(path, file);
    this.changes.set(fullPath, file);
  }

  async delete(path: string): Promise<void> {
    const { files } = await this.getSnapshot();
    if (files.delete(path)) this.changes.set(this.fullPath(path), undefined);
  }

  private fullPath(path: string): string {
    const segments = githubPathParts(path);
    if (!segments.length || segments.join("/") !== path || segments.some((part) => part.includes("\0"))) {
      throw new Error("Invalid GitHub file path.");
    }
    return this.folderPrefix + path;
  }

  async commit(): Promise<void> {
    if (this.changes.size === 0) return;
    const { cache, head, branch, files } = await this.getSnapshot();
    const { directory } = cache;
    validateGitTreePaths(files);
    await runGit(directory, ["read-tree", head]);
    const changes = [...this.changes];
    const removed = changes.filter(([, file]) => !file).map(([path]) => `0 ${"0".repeat(40)}\t${path}\0`);
    const updated = changes.flatMap(([path, file]) => file ? [`${file.mode} ${file.revision}\t${path}\0`] : []);
    await runGit(directory, ["update-index", "-z", "--index-info"], [...removed, ...updated].join(""));
    const tree = (await runGit(directory, ["write-tree"])).toString("ascii").trim();
    const date = `@${this.timestamp} +0000`;
    const author = {
      GIT_AUTHOR_NAME: "OCloudSync",
      GIT_AUTHOR_EMAIL: "ocloudsync@users.noreply.github.com",
      GIT_COMMITTER_NAME: "OCloudSync",
      GIT_COMMITTER_EMAIL: "ocloudsync@users.noreply.github.com",
      GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_DATE: date,
    };
    const commit = (await runGit(directory, ["commit-tree", tree, "-p", head, "-m", "OCloudSync: synchronize vault"], undefined, author)).toString("ascii").trim();
    await runGit(directory, ["push", "--porcelain", "--no-verify", "--", this.url, `${commit}:refs/heads/${branch}`], undefined, this.networkEnv());
    cache.commit = commit;
    cache.folderPrefix = this.folderPrefix;
    cache.files = new Map([...files.values()].map((file) => [this.folderPrefix + file.path, file]));
    this.changes.clear();
  }
}
