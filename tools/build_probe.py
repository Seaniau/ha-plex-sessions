"""Package the real parser and probe together for offline execution."""

from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
with ZipFile(root / "plex-check.pyz", "w") as archive:
    archive.write(root / "tools/probe.py", "__main__.py")
    archive.write(root / "custom_components/plex_sessions/models.py", "models.py")
