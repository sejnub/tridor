"""Setzt die Versionszeit in index.html auf die aktuelle lokale Zeit."""

from __future__ import annotations

import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

STAMP = re.compile(
    r'<time id="commit-stamp" class="commit-stamp" datetime="[^"]*" '
    r'title="Zuletzt geändert">[^<]*</time>'
)


def repo_root() -> Path:
    out = subprocess.check_output(
        ["git", "rev-parse", "--show-toplevel"],
        text=True,
    )
    return Path(out.strip())


def stamp_markup(now: datetime) -> str:
    offset = now.strftime("%z")
    iso = now.strftime("%Y-%m-%dT%H:%M:%S") + offset[:3] + ":" + offset[3:]
    visible = now.strftime("%Y-%m-%d, %H:%M")
    return (
        f'<time id="commit-stamp" class="commit-stamp" datetime="{iso}" '
        f'title="Zuletzt geändert">{visible}</time>'
    )


def main() -> int:
    root = repo_root()
    path = root / "index.html"
    raw = path.read_bytes()
    text = raw.decode("utf-8")
    updated, count = STAMP.subn(stamp_markup(datetime.now().astimezone()), text, count=1)
    if count != 1:
        print("pre-commit: commit-stamp in index.html nicht gefunden.", file=sys.stderr)
        return 1
    path.write_bytes(updated.encode("utf-8"))
    subprocess.check_call(["git", "add", "--", "index.html"], cwd=root)
    return 0


if __name__ == "__main__":
    sys.exit(main())
