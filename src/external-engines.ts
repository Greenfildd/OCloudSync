export const ENGINE_SETUP = {
  mutagen: { name: "Mutagen", executable: "mutagen", hint: "Existing session name", url: "https://mutagen.io/documentation/synchronization/" },
  unison: { name: "Unison", executable: "unison", hint: "Existing profile name", url: "https://github.com/bcpierce00/unison" },
  lsyncd: { name: "Lsyncd", executable: "lsyncd", hint: "Absolute path to Lua configuration. Runs until stopped.", url: "https://lsyncd.github.io/lsyncd/manual/invoking/" },
  annex: { name: "git-annex", executable: "git", hint: "Optional remote name. Initialize git-annex and add files first.", url: "https://git-annex.branchable.com/git-annex-sync/" },
  freefilesync: { name: "FreeFileSync", executable: "FreeFileSync", hint: "Absolute path to .ffs_batch file", url: "https://freefilesync.org/manual.php?topic=command-line" },
  syncrclone: { name: "Syncrclone", executable: "syncrclone", hint: "Absolute path to configuration file", url: "https://github.com/Jwink3101/syncrclone" },
  syncany: { name: "Syncany", executable: "sy", hint: "Uses the repository initialized in this vault. Runs down, then up.", url: "https://www.syncany.org/" },
  lftp: { name: "LFTP", executable: "lftp", hint: "Absolute path to an LFTP script. Configure direction and credentials there.", url: "https://lftp.yar.ru/lftp-man.html" },
  osync: { name: "Osync", executable: "osync.sh", hint: "Absolute path to osync configuration", url: "https://github.com/deajan/osync" },
  syncerman: { name: "Syncerman", executable: "syncerman", hint: "Absolute path to .syncerman.yml", url: "https://github.com/kinnalru/syncerman" },
} as const;
export type EngineKind = keyof typeof ENGINE_SETUP;

export function engineCommands(kind: EngineKind, profile: string): string[][] {
  if (/[\r\n\0]/.test(profile) || profile.startsWith("-")) throw new Error("Enter a profile name or absolute configuration path.");
  if (!profile && kind !== "annex" && kind !== "syncany") throw new Error("Select an existing profile or configuration.");
  switch (kind) {
    case "mutagen": return [["sync", "flush", profile]];
    case "unison": return [[profile, "-batch"]];
    case "lsyncd": return [["-nodaemon", profile]];
    case "annex": return [["annex", "sync", "--content", ...(profile ? [profile] : [])]];
    case "freefilesync":
      if (!profile.endsWith(".ffs_batch")) throw new Error("Choose a .ffs_batch file.");
      return [[profile]];
    case "syncrclone": return [[profile]];
    case "syncany": return [["down"], ["up"]];
    case "lftp": return [["-f", profile]];
    case "osync": return [[profile]];
    case "syncerman": return [["--config", profile, "sync"]];
  }
}

export class EngineRunner {
  private child?: import("node:child_process").ChildProcess;
  private cancelled = false;

  cancel(): void {
    this.cancelled = true;
    const child = this.child;
    if (!child?.pid) return;
    if (process.platform === "win32") {
      const { spawn } = require("node:child_process") as typeof import("node:child_process");
      spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true }).on("error", () => child.kill());
    } else {
      try { process.kill(-child.pid, "SIGTERM"); } catch { child.kill(); }
    }
  }

  async run(kind: EngineKind, executable: string, profile: string, cwd: string, log: (message: string) => void, checkCanRun: () => void = () => {}): Promise<void> {
    if (this.child) throw new Error("An external engine is already running.");
    const commands = engineCommands(kind, profile);
    const path = require("node:path") as typeof import("node:path");
    const { realpathSync } = require("node:fs") as typeof import("node:fs");
    const outsideVault = (file: string) => {
      if (!path.isAbsolute(file)) throw new Error("Enter an absolute path outside the vault.");
      const relative = path.relative(realpathSync(cwd), realpathSync(file));
      if (!path.isAbsolute(relative) && !relative.startsWith(".." + path.sep)) {
        throw new Error("Keep engine executables and configurations outside the vault.");
      }
    };
    if (executable) outsideVault(executable);
    if (!["mutagen", "unison", "annex", "syncany"].includes(kind)) outsideVault(profile);
    if (kind === "unison" && /[\/]/.test(profile)) throw new Error("Enter a Unison profile name.");
    this.cancelled = false;
    const { spawn } = require("node:child_process") as typeof import("node:child_process");
    for (const args of commands) {
      if (this.cancelled) throw new Error("SYNC_CANCELLED");
      checkCanRun();
      await new Promise<void>((resolve, reject) => {
        const child = spawn(executable || ENGINE_SETUP[kind].executable, args, {
          cwd, shell: false, windowsHide: true, detached: process.platform !== "win32", stdio: ["ignore", "pipe", "pipe"],
        });
        this.child = child;
        // Consume output without persisting credentials that an engine may print.
        child.stdout?.resume();
        child.stderr?.resume();
        child.once("error", (error: NodeJS.ErrnoException) => {
          if (this.child === child) this.child = undefined;
          reject(new Error(error.code === "ENOENT" ? "Engine executable not found. Install it and enter its full path." : "Could not start the external engine."));
        });
        child.once("close", (code) => {
          if (this.child === child) this.child = undefined;
          if (this.cancelled) reject(new Error("SYNC_CANCELLED"));
          else if (code === 0) resolve();
          else if (kind === "freefilesync" && code === 1) {
            log("FreeFileSync completed with warnings. See its log.");
            resolve();
          } else reject(new Error(`${ENGINE_SETUP[kind].name} exited with code ${code}. See the engine's log.`));
        });
      });
    }
  }
}
