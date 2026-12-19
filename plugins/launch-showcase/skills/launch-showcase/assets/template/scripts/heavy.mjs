// Heavy commands of the showcase (encodes, renders, snapshots) run one at a time, at low
// priority. On a machine shared with other heavy jobs, FILM_HEAVY_LOCK names a directory used as a
// lock between them:
// before each heavy command the lock is taken, memory, load and disk are checked, and the lock is
// released as soon as the command ends. Without FILM_HEAVY_LOCK the command just runs.
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";

// FILM_HEAVY_WAIT: seconds between tries (default 120). FILM_HEAVY_QUEUE: a file this job keeps
// while it waits for the lock, so the other jobs sharing it leave the next slot to it (a fair
// queue); it is removed once the lock is taken.
const WAIT_MS = Number(process.env.FILM_HEAVY_WAIT ?? 120) * 1000;
const QUEUE = process.env.FILM_HEAVY_QUEUE;
const YIELD_MS = 3 * 60 * 1000;
/** The other jobs waiting in the queue folder, or "" when none. */
function othersQueued() {
  if (!QUEUE) return "";
  const folder = QUEUE.slice(0, QUEUE.lastIndexOf("/"));
  const me = QUEUE.slice(QUEUE.lastIndexOf("/") + 1);
  try {
    return readdirSync(folder).filter((f) => f !== me && !f.startsWith(".")).join(", ");
  } catch {
    return "";
  }
}
function enqueue(on) {
  if (!QUEUE) return;
  if (on) {
    mkdirSync(QUEUE.slice(0, QUEUE.lastIndexOf("/")), { recursive: true });
    writeFileSync(QUEUE, `${hhmm()}\n`);
  } else rmSync(QUEUE, { force: true });
}
const GIVE_UP_MS = 60 * 60 * 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hhmm = (d = new Date()) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/** Free memory in percent, the 1 minute load and free disk in GB, where the system reports them. */
export function machine() {
  const out = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8" }).stdout ?? "";
  const free = Number((out("memory_pressure", []).trim().split("\n").pop().match(/(\d+)%/) ?? [])[1] ?? 100);
  const load = Number((out("uptime", []).match(/load averages?:\s*([\d.]+)/) ?? [])[1] ?? 0);
  const disk = Number(out("df", ["-g", homedir()]).trim().split("\n").pop().split(/\s+/)[3] ?? 999);
  return { free, load, disk };
}

/** Prefix for a heavy child process: background priority on macOS. */
export function lowPriority(cmd, args) {
  return process.platform === "darwin" ? ["taskpolicy", ["-c", "background", cmd, ...args]] : [cmd, args];
}

/** Runs `run` (sync or async) holding the shared lock when FILM_HEAVY_LOCK is set. */
export async function heavy(label, run) {
  const dir = process.env.FILM_HEAVY_LOCK;
  if (!dir) return run();
  const log = process.env.FILM_PROGRESS_LOG;
  const started = Date.now();
  for (;;) {
    let mine = false;
    // Fair queue: while another job keeps a queue file, leave it the next slot, for at most 3 minutes.
    const others = othersQueued();
    try {
      if (others && Date.now() - started < YIELD_MS) throw new Error("yield");
      mkdirSync(dir);
      mine = true;
    } catch (e) {
      if (e?.message === "yield") {
        console.error(`[heavy] ${label}: leaving the slot to ${others}, waiting`);
        enqueue(true);
        await sleep(WAIT_MS);
        continue;
      }
      let owner = "";
      try {
        owner = readFileSync(`${dir}/owner`, "utf8").trim();
      } catch {}
      const m = owner.match(/(\d{2}):(\d{2})/);
      if (m) {
        const then = new Date();
        then.setHours(Number(m[1]), Number(m[2]), 0, 0);
        if (then > new Date()) then.setDate(then.getDate() - 1);
        if (Date.now() - then.getTime() > GIVE_UP_MS) {
          if (log) appendFileSync(log, `- NOTE ${hhmm()}: removed a stale heavy lock (${owner}), older than 60 minutes\n`);
          rmSync(dir, { recursive: true, force: true });
          continue;
        }
      }
      console.error(`[heavy] ${label}: lock held (${owner}), waiting`);
    }
    if (mine) {
      enqueue(false);
      writeFileSync(`${dir}/owner`, `showcase ${hhmm()}\n`);
      const m = machine();
      if (m.free >= 25 && m.load < 20 && m.disk >= 4) {
        console.error(`[heavy] ${label}: free ${m.free}% load ${m.load} disk ${m.disk} GB`);
        try {
          return await run();
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      }
      console.error(`[heavy] ${label}: not now (free ${m.free}% load ${m.load} disk ${m.disk} GB), waiting`);
      rmSync(dir, { recursive: true, force: true });
    }
    if (Date.now() - started > GIVE_UP_MS) {
      enqueue(false);
      throw new Error(`[heavy] ${label}: gave up after 60 minutes`);
    }
    enqueue(true);
    await sleep(WAIT_MS);
  }
}
