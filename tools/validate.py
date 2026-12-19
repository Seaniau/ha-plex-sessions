"""Local package consistency checks without sending private code to a catalog."""

import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
folder = root / "custom_components" / "plex_sessions"


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


manifest = read(folder / "manifest.json")
assert manifest["domain"] == folder.name
assert manifest["name"] == read(root / "hacs.json")["name"]
assert manifest["version"] == read(root / "frontend/package.json")["version"]
assert read(folder / "strings.json") == read(folder / "translations/en.json")
assert manifest["config_flow"] and (folder / "config_flow.py").is_file()
assert (folder / "frontend/plex-sessions-card.js").stat().st_size > 1000
print("Package checks passed")
