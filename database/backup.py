"""Safely copy the SQLite database, even while the server is running.

Usage (from the repo root): python database/backup.py [path/to/measthri.db]
"""
import sqlite3
import sys
from contextlib import closing
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
source = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "backend" / "measthri.db"
if not source.is_file():
    sys.exit(f"Database not found: {source}")
folder = ROOT / "database" / "backups"
folder.mkdir(exist_ok=True)
target = folder / f"measthri-{datetime.now():%Y%m%d-%H%M%S}.db"
with closing(sqlite3.connect(source)) as src, closing(sqlite3.connect(target)) as dst:
    src.backup(dst)
print(f"Backup saved to {target}")
