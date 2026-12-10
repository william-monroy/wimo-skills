#!/usr/bin/env bash
# Usage: heavy.sh <command...>
# Runs one heavy command (an ffmpeg encode, a HyperFrames render) at a time on a shared machine:
# takes a lock directory, checks free memory (>= 25%), the 1 minute load (< 20) and free disk
# (>= 4 GB), runs the command at low priority and releases the lock. FILM_HEAVY_LOCK sets the
# lock directory (default ~/.cache/film-heavy.lock). Checks that the system cannot report pass.
LOCK="${FILM_HEAVY_LOCK:-$HOME/.cache/film-heavy.lock}"
mkdir -p "$(dirname "$LOCK")"
start=$(date +%s)

free_pct() {
  if command -v memory_pressure >/dev/null; then
    memory_pressure | tail -1 | grep -oE '[0-9]+%' | tr -d %
  elif [[ -r /proc/meminfo ]]; then
    awk '/MemTotal/{t=$2}/MemAvailable/{a=$2}END{printf "%d", a*100/t}' /proc/meminfo
  else echo 100; fi
}
load1() { uptime | sed -E 's/.*load averages?: *([0-9.]+).*/\1/' | cut -d. -f1; }
disk_gb() { df -Pk "$HOME" | tail -1 | awk '{printf "%d", $4/1048576}'; }
low() { if command -v taskpolicy >/dev/null; then taskpolicy -c background "$@"; else nice -n 10 "$@"; fi; }

while true; do
  if mkdir "$LOCK" 2>/dev/null; then
    date +%s > "$LOCK/since"; echo "film $(date +%H:%M)" > "$LOCK/owner"
    free=$(free_pct); load=$(load1); disk=$(disk_gb)
    if [[ $free -ge 25 && $load -lt 20 && $disk -ge 4 ]]; then
      echo "[heavy] lock taken; free ${free}% load ${load} disk ${disk}G" >&2
      low "$@"; rc=$?
      rm -r "$LOCK"
      exit $rc
    fi
    echo "[heavy] not ready: free ${free}% load ${load} disk ${disk}G; waiting" >&2
    rm -r "$LOCK"
  else
    since=$(cat "$LOCK/since" 2>/dev/null || echo 0)
    if (( since > 0 && $(date +%s) - since > 3600 )); then
      echo "[heavy] stale lock older than 60 minutes, removed" >&2
      rm -r "$LOCK"; continue
    fi
    echo "[heavy] lock held, waiting" >&2
  fi
  if (( $(date +%s) - start > 3600 )); then echo "[heavy] gave up after 60 minutes" >&2; exit 75; fi
  sleep 60
done
