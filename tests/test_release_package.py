"""Regression tests for verifying already published HomeCall packages."""

import runpy
import stat
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

import pytest

verify_published = runpy.run_path(str(Path(__file__).parents[1] / "scripts/check-package.py"))[
    "verify_published"
]


@pytest.fixture
def package(tmp_path):
    with ZipFile(tmp_path / "build.zip", "w") as archive:
        archive.mkdir("frontend/")
        archive.writestr("frontend/card.js", b"card")
        archive.writestr("views.py", b"code")
    with ZipFile(tmp_path / "build.zip") as archive:
        yield archive


def test_repacked_release(package, tmp_path):
    """The same files may be compressed or ordered differently and omit directories."""
    path = tmp_path / "published.zip"
    with ZipFile(path, "w", ZIP_DEFLATED) as archive:
        archive.writestr("views.py", b"code")
        archive.writestr("frontend/card.js", b"card")
    verify_published(package, path)


@pytest.mark.parametrize("problem", ["missing", "changed", "extra", "duplicate", "symlink"])
def test_inconsistent_release(package, tmp_path, problem):
    path = tmp_path / "published.zip"
    with ZipFile(path, "w") as archive:
        archive.writestr("frontend/card.js", b"card")
        entry = ZipInfo("views.py")
        if problem == "symlink":
            entry.external_attr = (stat.S_IFLNK | 0o777) << 16
        if problem != "missing":
            archive.writestr(entry, b"edit" if problem == "changed" else b"code")
        if problem == "extra":
            archive.writestr("unexpected.py", b"extra")
        if problem == "duplicate":
            with pytest.warns(UserWarning, match="Duplicate name"):
                archive.writestr("views.py", b"code")
    with pytest.raises(ValueError):
        verify_published(package, path)
