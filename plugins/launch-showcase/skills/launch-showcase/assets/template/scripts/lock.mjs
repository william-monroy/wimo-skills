// One capture at a time: renders and stills each start a browser, and several at once starve the
// machine. `withLock` waits for the others to finish, then runs.
// The lock is a folder with the owner's pid. It is taken over when that process is gone, or after
// STALE_MS whatever the pid says (a render of one span takes minutes, never hours).
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LOCK = ".hyperframes/capture.lock";
const STALE_MS = 3 * 60 * 60 * 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let held = false;
const release = () => {
  if (held) rmSync(LOCK, { recursive: true, force: true });
  held = false;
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

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
}

function stale() {
  try {
    if (Date.now() - statSync(LOCK).mtimeMs > STALE_MS) return true;
    const pid = Number(readFileSync(join(LOCK, "pid"), "utf8"));
    return Number.isInteger(pid) && pid > 0 && !alive(pid);
  } catch {
    return false;
  }
}

export async function withLock(run) {
  mkdirSync(".hyperframes", { recursive: true });
  const started = Date.now();
  for (;;) {
    try {
      mkdirSync(LOCK);
      writeFileSync(join(LOCK, "pid"), String(process.pid));
      held = true;
      break;
    } catch {
      if (stale()) rmSync(LOCK, { recursive: true, force: true });
      if (Date.now() - started > 3 * 60 * 60 * 1000) throw new Error("capture lock: waited 3 hours, giving up");
      await sleep(1500);
    }
  }
  try {
    return await run();
  } finally {
    release();
  }
}
