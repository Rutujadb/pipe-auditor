import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Optional

from .config import DATABASE_PATH


DB_PATH = Path(DATABASE_PATH)
DB_PATH.parent.mkdir(parents=True, exist_ok=True)


def get_connection() -> sqlite3.Connection:
  conn = sqlite3.connect(DB_PATH, check_same_thread=False)
  conn.row_factory = sqlite3.Row
  return conn


def init_db() -> None:
  conn = get_connection()
  try:
    conn.execute(
      """
      CREATE TABLE IF NOT EXISTS scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        repo TEXT NOT NULL,
        score INTEGER NOT NULL,
        critical INTEGER NOT NULL,
        high INTEGER NOT NULL,
        medium INTEGER NOT NULL,
        low INTEGER NOT NULL,
        scanned_at TEXT NOT NULL,
        findings_json TEXT NOT NULL
      )
      """
    )
    conn.commit()
  finally:
    conn.close()


def insert_scan(
  *,
  repo: str,
  score: int,
  critical: int,
  high: int,
  medium: int,
  low: int,
  scanned_at: str,
  findings_json: str,
) -> int:
  conn = get_connection()
  try:
    cur = conn.execute(
      """
      INSERT INTO scans (repo, score, critical, high, medium, low, scanned_at, findings_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      """,
      (repo, score, critical, high, medium, low, scanned_at, findings_json),
    )
    conn.commit()
    return int(cur.lastrowid)
  finally:
    conn.close()


def get_scans(repo: Optional[str] = None) -> List[Dict[str, Any]]:
  conn = get_connection()
  try:
    if repo:
      cur = conn.execute(
        """
        SELECT * FROM scans
        WHERE repo = ?
        ORDER BY datetime(scanned_at) DESC
        LIMIT 100
        """,
        (repo,),
      )
    else:
      cur = conn.execute(
        """
        SELECT * FROM scans
        ORDER BY datetime(scanned_at) DESC
        LIMIT 100
        """
      )
    return [dict(row) for row in cur.fetchall()]
  finally:
    conn.close()


def get_scan_by_id(scan_id: int) -> Optional[Dict[str, Any]]:
  conn = get_connection()
  try:
    cur = conn.execute("SELECT * FROM scans WHERE id = ?", (scan_id,))
    row = cur.fetchone()
    return dict(row) if row else None
  finally:
    conn.close()

