// One capture at a time: renders and stills each start a browser, and several at once starve the
// machine. `withLock` waits for the others to finish, then runs.
// The lock is a folder with the owner's pid. A lock is taken over only when its owner process is
// gone (or when it has no pid after a minute, a crash between creating it and writing the pid);
// a live owner is waited for however long it takes. Only the owner removes it.
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LOCK = ".hyperframes/capture.lock";
const PID = join(LOCK, "pid");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function owner() {
  try {
    const pid = Number(readFileSync(PID, "utf8"));
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
}

const release = () => {
  if (owner() === process.pid) rmSync(LOCK, { recursive: true, force: true });
};
// Registered once for the process, however many spans take the lock.
process.once("SIGINT", () => {
  release();
  process.exit(130);
});
process.once("SIGTERM", () => {
  release();
  process.exit(143);
});
process.once("exit", release);

function abandoned() {
  const pid = owner();
  if (pid !== null) return !alive(pid);
  try {
    return Date.now() - statSync(LOCK).mtimeMs > 60 * 1000;
  } catch {
    return false;
  }
}

export async function withLock(run) {
  mkdirSync(".hyperframes", { recursive: true });
  let said = false;
  for (;;) {
    try {
      mkdirSync(LOCK);
      writeFileSync(PID, String(process.pid));
      break;
    } catch {
      if (abandoned()) {
        rmSync(LOCK, { recursive: true, force: true });
        continue;
      }
      if (!said) console.log(`capture lock: held by pid ${owner() ?? "?"}, waiting`);
      said = true;
      await sleep(1500);
    }
  }
  try {
    return await run();
  } finally {
    release();
  }
}
