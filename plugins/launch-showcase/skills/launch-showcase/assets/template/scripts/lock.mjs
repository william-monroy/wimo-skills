// One capture at a time: renders and stills each start a browser, and several at once starve the
// machine. `withLock` waits for the others to finish, then runs.
// The lock is a folder with the owner's pid; only the owner removes it. A lock whose owner process
// is gone (or that has no pid after a minute, a crash between creating it and writing the pid) is
// abandoned and cleared, by one waiter at a time: clearing needs a second folder (TAKEOVER, made
// with an atomic mkdir), and the waiter that gets it checks again before removing anything, so it
// never removes a lock another waiter has just taken. A live owner is never robbed: after
// GIVE_UP_MS of waiting it stops and asks for a look (a pid reused by another process looks alive).
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LOCK = ".hyperframes/capture.lock";
const PID = join(LOCK, "pid");
const TAKEOVER = ".hyperframes/capture.lock.takeover";
const GIVE_UP_MS = 6 * 60 * 60 * 1000;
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

const olderThan = (path, ms) => {
  try {
    return Date.now() - statSync(path).mtimeMs > ms;
  } catch {
    return false;
  }
};

function abandoned() {
  const pid = owner();
  return pid !== null ? !alive(pid) : olderThan(LOCK, 60 * 1000);
}

/**
 * Clears an abandoned lock; one waiter at a time, checking again once it holds TAKEOVER.
 * Returns false when another waiter holds TAKEOVER. A TAKEOVER left by a killed process is
 * removed after 60 s; two waiters that both see it stale at that moment may both clear it,
 * which needs a SIGKILL inside that window and is accepted.
 */
function clearAbandoned() {
  if (olderThan(TAKEOVER, 60 * 1000)) rmSync(TAKEOVER, { recursive: true, force: true });
  try {
    mkdirSync(TAKEOVER);
  } catch {
    return false;
  }
  try {
    if (abandoned()) rmSync(LOCK, { recursive: true, force: true });
  } finally {
    rmSync(TAKEOVER, { recursive: true, force: true });
  }
  return true;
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

export async function withLock(run) {
  mkdirSync(".hyperframes", { recursive: true });
  const started = Date.now();
  let said = false;
  for (;;) {
    try {
      mkdirSync(LOCK);
      writeFileSync(PID, String(process.pid));
      break;
    } catch {
      if (abandoned()) {
        // Yield while another waiter clears it, so signals still reach this process.
        if (!clearAbandoned()) await sleep(100);
        continue;
      }
      if (Date.now() - started > GIVE_UP_MS) {
        throw new Error(
          `capture lock: held by pid ${owner() ?? "?"} for over ${GIVE_UP_MS / 3600000} hours. If no capture is running (the pid may belong to another program now), remove ${LOCK} and run again.`,
        );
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
