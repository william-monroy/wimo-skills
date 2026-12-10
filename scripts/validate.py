#!/usr/bin/env python3
"""Validates the marketplace: manifests, every SKILL.md, versions, changelogs and the house rules.

    python3 scripts/validate.py

Exits 1 and lists every problem it finds. Needs PyYAML (pip install pyyaml).
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
SEMVER_RE = re.compile(r"^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$")
EM_DASH = chr(0x2014)
TEXT_SUFFIXES = {".md", ".json", ".yml", ".yaml", ".py", ".sh", ".mjs", ".js", ".html", ".txt", ".css", ""}
SKIP_DIRS = {".git", "node_modules", ".hyperframes", "renders"}
PRIVATE_PATH_RE = re.compile(r"/(Users|home)/[A-Za-z0-9._-]+/")

problems: list[str] = []


def fail(where: Path | str, message: str) -> None:
    rel = where.relative_to(ROOT) if isinstance(where, Path) else where
    problems.append(f"{rel}: {message}")


def load_json(path: Path) -> dict | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        fail(path, "missing")
    except json.JSONDecodeError as err:
        fail(path, f"invalid JSON: {err}")
    return None


def frontmatter(path: Path) -> dict | None:
    text = path.read_text(encoding="utf-8")
    match = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not match:
        fail(path, "no YAML frontmatter between --- lines")
        return None
    try:
        data = yaml.safe_load(match.group(1))
    except yaml.YAMLError as err:
        fail(path, f"frontmatter is not valid YAML: {err}")
        return None
    if not isinstance(data, dict):
        fail(path, "frontmatter is not a mapping")
        return None
    body_lines = text[match.end():].count("\n")
    if body_lines > 500:
        fail(path, f"body has {body_lines} lines; keep SKILL.md under 500 and move detail to references/")
    return data


def check_skill(skill_md: Path, plugin_version: str | None) -> None:
    data = frontmatter(skill_md)
    if data is None:
        return
    name = data.get("name")
    if not isinstance(name, str) or not NAME_RE.match(name) or len(name) > 64:
        fail(skill_md, f"name {name!r} must be 1 to 64 lower case letters, digits and single hyphens")
    elif name != skill_md.parent.name:
        fail(skill_md, f"name {name!r} must match its folder {skill_md.parent.name!r}")
    desc = data.get("description")
    if not isinstance(desc, str) or not desc.strip():
        fail(skill_md, "description is required")
    elif len(desc) > 1024:
        fail(skill_md, f"description has {len(desc)} characters; the limit is 1024")
    compat = data.get("compatibility")
    if compat is not None and (not isinstance(compat, str) or len(compat) > 500):
        fail(skill_md, "compatibility must be a string of at most 500 characters")
    meta = data.get("metadata")
    if meta is not None:
        if not isinstance(meta, dict) or not all(isinstance(v, str) for v in meta.values()):
            fail(skill_md, "metadata must map string keys to string values (quote versions)")
        elif plugin_version and meta.get("version") not in (None, plugin_version):
            fail(skill_md, f"metadata.version {meta.get('version')!r} differs from plugin.json {plugin_version!r}")
    # Paths into the skill itself (project paths such as assets/film/ are not checked).
    for ref in re.findall(r"`((?:references/|scripts/|assets/template/)[^`\s]*)`", skill_md.read_text(encoding="utf-8")):
        target = skill_md.parent / ref.rstrip("/").split(" ")[0]
        if "<" not in ref and not target.exists():
            fail(skill_md, f"refers to {ref}, which does not exist")


def check_plugins() -> list[str]:
    market_path = ROOT / ".claude-plugin" / "marketplace.json"
    market = load_json(market_path)
    if market is None:
        return []
    names = []
    for entry in market.get("plugins", []):
        name = entry.get("name", "")
        names.append(name)
        source = entry.get("source")
        if not isinstance(source, str) or not source.startswith("./"):
            fail(market_path, f"{name}: source must be a ./ path inside this repository")
            continue
        plugin_dir = ROOT / source
        manifest_path = plugin_dir / ".claude-plugin" / "plugin.json"
        manifest = load_json(manifest_path)
        if manifest is None:
            continue
        if manifest.get("name") != name:
            fail(manifest_path, f"name {manifest.get('name')!r} must equal the marketplace entry {name!r}")
        if "version" in entry:
            fail(market_path, f"{name}: keep version in plugin.json only")
        version = manifest.get("version")
        if not isinstance(version, str) or not SEMVER_RE.match(version):
            fail(manifest_path, f"version {version!r} must be semantic (MAJOR.MINOR.PATCH)")
            version = None
        for field in ("description", "author", "license", "repository"):
            if not manifest.get(field):
                fail(manifest_path, f"{field} is required in this marketplace")
        if not (plugin_dir / "README.md").exists():
            fail(plugin_dir, "README.md is missing")
        changelog = plugin_dir / "CHANGELOG.md"
        if not changelog.exists():
            fail(plugin_dir, "CHANGELOG.md is missing")
        elif version and f"## [{version}]" not in changelog.read_text(encoding="utf-8"):
            fail(changelog, f"no entry '## [{version}]' for the version in plugin.json")
        skills = sorted((plugin_dir / "skills").glob("*/SKILL.md"))
        if not skills:
            fail(plugin_dir, "no skills/<name>/SKILL.md")
        for skill_md in skills:
            check_skill(skill_md, version)
    return names


def check_readme(names: list[str]) -> None:
    readme = ROOT / "README.md"
    text = readme.read_text(encoding="utf-8") if readme.exists() else ""
    for name in names:
        if f"`{name}`" not in text:
            fail(readme, f"the catalogue does not list `{name}`")


def check_text_files() -> None:
    for path in ROOT.rglob("*"):
        if path.is_dir() or any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        if path.suffix not in TEXT_SUFFIXES and path.name not in {"LICENSE", "NOTICE"}:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for number, line in enumerate(text.splitlines(), 1):
            if EM_DASH in line:
                fail(path, f"line {number}: em dash; use a comma, a colon or two sentences")
            if PRIVATE_PATH_RE.search(line):
                fail(path, f"line {number}: absolute home path; use a relative path")


def main() -> int:
    names = check_plugins()
    check_readme(names)
    check_text_files()
    if problems:
        print(f"{len(problems)} problem(s):")
        for problem in problems:
            print(f"  - {problem}")
        return 1
    print(f"ok: {len(names)} plugin(s) valid")
    return 0


if __name__ == "__main__":
    sys.exit(main())
