#!/usr/bin/env bash
# Usage: new-project.sh <dir>
# Creates a launch film project from this skill's template (assets/template) and copies the
# helper scripts into <dir>/tools. Then: cd <dir> && pnpm install.
set -euo pipefail
SKILL="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIR="${1:-}"
if [[ -z "$DIR" ]]; then echo "usage: new-project.sh <dir>" >&2; exit 2; fi
if [[ -e "$DIR" && -n "$(ls -A "$DIR" 2>/dev/null)" ]]; then echo "$DIR exists and is not empty" >&2; exit 1; fi
mkdir -p "$DIR/tools"
cp -R "$SKILL/assets/template/." "$DIR/"
cp "$SKILL"/scripts/*.py "$SKILL"/scripts/*.example.json "$SKILL/scripts/heavy.sh" "$DIR/tools/"
echo "project ready in $DIR"
echo "next: cd $DIR && pnpm install, then follow SKILL.md from phase 1 (brief and script)"
