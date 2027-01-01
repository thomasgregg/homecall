"""Check that a release archive contains the matching bundled frontend."""

import argparse
import json
import stat
from pathlib import Path
from zipfile import ZipFile


def verify_published(package: ZipFile, path: Path) -> None:
    """Compare file contents independently of ZIP timestamps, compression and order."""
    remaining = set(package.namelist())
    with ZipFile(path) as published:
        for entry in published.infolist():
            name = entry.filename
            if name not in remaining or stat.S_ISLNK(entry.external_attr >> 16):
                raise ValueError(f"Unexpected or duplicate entry in published package: {name}")
            remaining.remove(name)
            size_matches = entry.file_size == package.getinfo(name).file_size
            if not size_matches or published.read(entry) != package.read(name):
                raise ValueError(f"Published file differs from tagged build: {name}")
    # Some ZIP writers omit explicit directory entries.
    missing = sorted(name for name in remaining if not package.getinfo(name).is_dir())
    if missing:
        raise ValueError(f"Missing published files: {missing}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--published", type=Path, help="Existing release ZIP to compare")
    args = parser.parse_args()
    component = Path("custom_components/homecall")
    with ZipFile(args.archive) as archive:
        assert archive.testzip() is None, "Corrupt archive"
        names = set(archive.namelist())
        required = {
            "manifest.json",
            "__init__.py",
            "dashboard.py",
            "frontend/homecall-card.js",
            "frontend/homecall-settings.js",
            "frontend/homecall-recorder-worklet.js",
        }
        assert required <= names, f"Missing package files: {required - names}"
        for name in required:
            assert archive.read(name) == (component / name).read_bytes(), name
        manifest = json.loads(archive.read("manifest.json"))
        assert "lovelace" in manifest["dependencies"]
        assert (
            f"HomeCall Card v{manifest['version']}"
            in archive.read("frontend/homecall-card.js").decode()
        )
        assert not any(name.startswith(("card/", "tests/", "node_modules/")) for name in names), (
            "Development files in integration archive"
        )
        if args.published:
            verify_published(archive, args.published)
    print(f"Verified {args.archive}: HomeCall {manifest['version']} with matching bundled card")


if __name__ == "__main__":
    main()
