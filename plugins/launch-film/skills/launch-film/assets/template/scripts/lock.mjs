// One capture at a time: renders and stills each start a browser, and several at once starve the
// machine. `withLock` waits for the others to finish, then runs.
import { mkdirSync, rmSync, statSync } from "node:fs";

const LOCK = ".hyperframes/capture.lock";
const STALE_MS = 20 * 60 * 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function withLock(run) {
  mkdirSync(".hyperframes", { recursive: true });
  const started = Date.now();
  for (;;) {
    try {
      mkdirSync(LOCK);
      break;
    } catch {
      try {
        if (Date.now() - statSync(LOCK).mtimeMs > STALE_MS) rmSync(LOCK, { recursive: true, force: true });
      } catch {}
      if (Date.now() - started > 30 * 60 * 1000) throw new Error("capture lock: waited 30 minutes, giving up");
      await sleep(1500);
    }
  }
  const release = () => rmSync(LOCK, { recursive: true, force: true });
  process.on("SIGINT", () => {
    release();
    process.exit(130);
  });
  process.on("SIGTERM", () => {
    release();
    process.exit(143);
  });
  try {
    return run();
  } finally {
    release();
  }
}
