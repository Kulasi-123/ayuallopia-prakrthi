# -*- coding: utf-8 -*-
"""
Zero-PII Persistence Layer for Longitudinal Vikriti Tracking & Practitioner Sign-Off.
Compliant with Sri Lanka PDPA No. 9 of 2022 & UK GDPR (stores anonymous patient codes only).

Supports:
  1. Persistent Postgres (e.g. Neon Postgres via Vercel Storage) when `DATABASE_URL`
     or `POSTGRES_URL` is configured.
  2. Automatic SQLite fallback (local `backend/data/prakrthi_clinical.db`, or `/tmp`
     on read-only serverless filesystems like Vercel when Postgres is not yet attached).
"""

import json
import os
import sqlite3
import tempfile
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from typing import Any, Iterator, Optional

try:
    import psycopg
    from psycopg.rows import dict_row
except ImportError:
    psycopg = None  # type: ignore
    dict_row = None  # type: ignore

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _get_postgres_url() -> Optional[str]:
    url = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL") or os.getenv("POSTGRES_PRISMA_URL")
    if url and url.startswith(("postgres://", "postgresql://")):
        return url
    return None


def _is_postgres_enabled() -> bool:
    return bool(_get_postgres_url() and psycopg is not None)


def _resolve_sqlite_path() -> str:
    env_path = os.getenv("DATABASE_PATH")
    if env_path:
        return env_path
    if os.getenv("VERCEL"):
        return os.path.join(tempfile.gettempdir(), "prakrthi_clinical.db")
    local_dir = os.path.join(BASE_DIR, "data")
    try:
        os.makedirs(local_dir, exist_ok=True)
        if os.access(local_dir, os.W_OK):
            return os.path.join(local_dir, "prakrthi_clinical.db")
    except OSError:
        pass
    return os.path.join(tempfile.gettempdir(), "prakrthi_clinical.db")


DB_PATH = _resolve_sqlite_path()


def get_storage_info() -> dict[str, Any]:
    if _is_postgres_enabled():
        return {"engine": "postgres", "persistent": True}
    return {
        "engine": "sqlite",
        "persistent": not bool(os.getenv("VERCEL")),
        "path": DB_PATH,
    }


def _adapt_sql(sql: str) -> str:
    return sql.replace("?", "%s") if _is_postgres_enabled() else sql


@contextmanager
def _db_cursor() -> Iterator[Any]:
    if _is_postgres_enabled():
        pg_url = _get_postgres_url()
        conn = psycopg.connect(pg_url, row_factory=dict_row)  # type: ignore
        try:
            with conn.cursor() as cur:
                yield cur
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
    else:
        os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        try:
            cur = conn.cursor()
            yield cur
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()


def init_db() -> None:
    with _db_cursor() as cur:
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS assessments (
                id TEXT PRIMARY KEY,
                patient_code TEXT NOT NULL,
                visit_label TEXT DEFAULT '',
                created_at TEXT NOT NULL,
                model_key TEXT NOT NULL,
                dominant_dosha TEXT NOT NULL,
                display_dosha TEXT NOT NULL,
                confidence REAL NOT NULL,
                vata_score REAL NOT NULL,
                pitta_score REAL NOT NULL,
                kapha_score REAL NOT NULL,
                vikrthi_state TEXT NOT NULL,
                calibration_tier TEXT NOT NULL,
                responses_json TEXT NOT NULL,
                full_result_json TEXT NOT NULL,
                practitioner_status TEXT NOT NULL DEFAULT 'pending',
                practitioner_notes TEXT DEFAULT '',
                practitioner_override_dosha TEXT DEFAULT '',
                verified_at TEXT DEFAULT ''
            )
            """
        )
        cur.execute(
            "CREATE INDEX IF NOT EXISTS idx_patient_code_created ON assessments (patient_code, created_at)"
        )
        cur.execute("SELECT COUNT(*) AS cnt FROM assessments")
        row = cur.fetchone()
        count = row["cnt"] if isinstance(row, dict) else row[0]
        if count == 0:
            _seed_demo_visits(cur)


def _seed_demo_visits(cur: Any) -> None:
    now = datetime.now(timezone.utc)
    demo_visits = [
        {
            "days_ago": 42,
            "visit_label": "Baseline Consultation (Initial Vikriti Aggravation)",
            "dominant_dosha": "Vata+Pitta",
            "display_dosha": "Vata-Pitta",
            "confidence": 84.6,
            "vata_score": 52.4,
            "pitta_score": 38.8,
            "kapha_score": 8.8,
            "vikrthi_state": "Moderate Vata-Pitta aggravation — elevated stress & irregular sleep",
            "calibration_tier": "High Clinical Confidence",
            "practitioner_status": "verified",
            "practitioner_notes": "Confirmed Vata-Pitta baseline with transient Vata aggravation. Initiated warm sesame Abhyanga, Ashwagandha + Shatavari regimen, and 10 PM Dinacharya.",
        },
        {
            "days_ago": 21,
            "visit_label": "Week 3 Follow-Up (Post-Ahara & Vihara Adjustment)",
            "dominant_dosha": "Vata+Pitta",
            "display_dosha": "Vata-Pitta",
            "confidence": 81.2,
            "vata_score": 44.5,
            "pitta_score": 39.2,
            "kapha_score": 16.3,
            "vikrthi_state": "Mild Vata-Pitta imbalance — improving sleep & digestive stability",
            "calibration_tier": "High Clinical Confidence",
            "practitioner_status": "verified",
            "practitioner_notes": "Noticeable reduction in Vata restlessness (-7.9 pts) and improved Kapha grounding (+7.5 pts). Continue Nadi Shodhana and cooling Pitta herbs.",
        },
        {
            "days_ago": 3,
            "visit_label": "Week 6 Review (Stabilized Constitutional Harmony)",
            "dominant_dosha": "Vata+Pitta",
            "display_dosha": "Vata-Pitta",
            "confidence": 79.4,
            "vata_score": 39.1,
            "pitta_score": 37.4,
            "kapha_score": 23.5,
            "vikrthi_state": "Mild Vata-Pitta dominance — near-balanced constitutional state",
            "calibration_tier": "Moderate-High Confidence",
            "practitioner_status": "verified",
            "practitioner_notes": "Longitudinal Vikriti spread narrowed from 43.6% to 15.6%. Transition patient to seasonal maintenance Dinacharya.",
        },
    ]

    sql = _adapt_sql(
        """
        INSERT INTO assessments (
            id, patient_code, visit_label, created_at, model_key,
            dominant_dosha, display_dosha, confidence,
            vata_score, pitta_score, kapha_score,
            vikrthi_state, calibration_tier,
            responses_json, full_result_json,
            practitioner_status, practitioner_notes, verified_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
    )

    for item in demo_visits:
        ts = (now - timedelta(days=item["days_ago"])).isoformat()
        rec_id = str(uuid.uuid4())
        summary_payload = {
            "vata_score": item["vata_score"],
            "pitta_score": item["pitta_score"],
            "kapha_score": item["kapha_score"],
            "dominant_dosha": item["dominant_dosha"],
            "display_dosha": item["display_dosha"],
            "confidence": item["confidence"],
            "vikrthi_state": item["vikrthi_state"],
            "calibration_tier": item["calibration_tier"],
            "seeded_demo": True,
        }
        cur.execute(
            sql,
            (
                rec_id,
                "PT-DEMO-01",
                item["visit_label"],
                ts,
                "upgraded_dual_dosha_mlp",
                item["dominant_dosha"],
                item["display_dosha"],
                item["confidence"],
                item["vata_score"],
                item["pitta_score"],
                item["kapha_score"],
                item["vikrthi_state"],
                item["calibration_tier"],
                json.dumps({}),
                json.dumps(summary_payload),
                item["practitioner_status"],
                item["practitioner_notes"],
                ts,
            ),
        )


def save_assessment(
    patient_code: str,
    visit_label: str,
    model_key: str,
    responses: dict[str, Any],
    result: dict[str, Any],
) -> dict[str, Any]:
    rec_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    clean_code = (patient_code or "PT-ANON").strip().upper()[:24]

    sql = _adapt_sql(
        """
        INSERT INTO assessments (
            id, patient_code, visit_label, created_at, model_key,
            dominant_dosha, display_dosha, confidence,
            vata_score, pitta_score, kapha_score,
            vikrthi_state, calibration_tier,
            responses_json, full_result_json, practitioner_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        """
    )

    with _db_cursor() as cur:
        cur.execute(
            sql,
            (
                rec_id,
                clean_code,
                visit_label.strip()[:120] if visit_label else "Clinical Consultation",
                now,
                model_key,
                result["dominant_dosha"],
                result["display_dosha"],
                float(result["confidence"]),
                float(result["vata_score"]),
                float(result["pitta_score"]),
                float(result["kapha_score"]),
                result["vikrthi_state"],
                result.get("calibration_tier", "Calibrated"),
                json.dumps(responses, ensure_ascii=False),
                json.dumps(result, ensure_ascii=False),
            ),
        )

    return {
        "id": rec_id,
        "patient_code": clean_code,
        "created_at": now,
        "practitioner_status": "pending",
    }


def _row_to_dict(row: Any, include_full: bool = False) -> dict[str, Any]:
    data = {
        "id": row["id"],
        "patient_code": row["patient_code"],
        "visit_label": row["visit_label"],
        "created_at": row["created_at"],
        "model_key": row["model_key"],
        "dominant_dosha": row["dominant_dosha"],
        "display_dosha": row["display_dosha"],
        "confidence": float(row["confidence"]),
        "vata_score": float(row["vata_score"]),
        "pitta_score": float(row["pitta_score"]),
        "kapha_score": float(row["kapha_score"]),
        "vikrthi_state": row["vikrthi_state"],
        "calibration_tier": row["calibration_tier"],
        "practitioner_status": row["practitioner_status"],
        "practitioner_notes": row["practitioner_notes"],
        "practitioner_override_dosha": row["practitioner_override_dosha"],
        "verified_at": row["verified_at"],
    }
    if include_full:
        try:
            data["responses"] = json.loads(row["responses_json"])
        except Exception:
            data["responses"] = {}
        try:
            data["full_result"] = json.loads(row["full_result_json"])
        except Exception:
            data["full_result"] = {}
    return data


def list_assessments(patient_code: Optional[str] = None, limit: int = 50) -> list[dict[str, Any]]:
    with _db_cursor() as cur:
        if patient_code:
            cur.execute(
                _adapt_sql(
                    "SELECT * FROM assessments WHERE UPPER(patient_code) = UPPER(?) ORDER BY created_at DESC LIMIT ?"
                ),
                (patient_code.strip(), limit),
            )
        else:
            cur.execute(
                _adapt_sql("SELECT * FROM assessments ORDER BY created_at DESC LIMIT ?"),
                (limit,),
            )
        rows = cur.fetchall()
    return [_row_to_dict(r, include_full=False) for r in rows]


def get_assessment(assessment_id: str) -> Optional[dict[str, Any]]:
    with _db_cursor() as cur:
        cur.execute(_adapt_sql("SELECT * FROM assessments WHERE id = ?"), (assessment_id,))
        row = cur.fetchone()
    return _row_to_dict(row, include_full=True) if row else None


def get_patient_codes() -> list[dict[str, Any]]:
    with _db_cursor() as cur:
        cur.execute(
            """
            SELECT patient_code, COUNT(*) AS visit_count, MAX(created_at) AS last_visit
            FROM assessments
            GROUP BY patient_code
            ORDER BY last_visit DESC
            """
        )
        rows = cur.fetchall()
    return [
        {
            "patient_code": r["patient_code"],
            "visit_count": int(r["visit_count"]),
            "last_visit": r["last_visit"],
        }
        for r in rows
    ]


def get_patient_trend(patient_code: str) -> dict[str, Any]:
    with _db_cursor() as cur:
        cur.execute(
            _adapt_sql(
                "SELECT * FROM assessments WHERE UPPER(patient_code) = UPPER(?) ORDER BY created_at ASC"
            ),
            (patient_code.strip(),),
        )
        rows = cur.fetchall()

    visits = [_row_to_dict(r, include_full=False) for r in rows]
    delta = None
    if len(visits) >= 2:
        first, last = visits[0], visits[-1]
        first_spread = max(first["vata_score"], first["pitta_score"], first["kapha_score"]) - min(
            first["vata_score"], first["pitta_score"], first["kapha_score"]
        )
        last_spread = max(last["vata_score"], last["pitta_score"], last["kapha_score"]) - min(
            last["vata_score"], last["pitta_score"], last["kapha_score"]
        )
        delta = {
            "vata_change": round(last["vata_score"] - first["vata_score"], 1),
            "pitta_change": round(last["pitta_score"] - first["pitta_score"], 1),
            "kapha_change": round(last["kapha_score"] - first["kapha_score"], 1),
            "spread_change": round(last_spread - first_spread, 1),
            "improving": last_spread < first_spread,
        }

    return {
        "patient_code": patient_code.strip().upper(),
        "visit_count": len(visits),
        "visits": visits,
        "delta": delta,
    }


def update_signoff(
    assessment_id: str,
    status: str,
    notes: str = "",
    override_dosha: str = "",
) -> Optional[dict[str, Any]]:
    valid = {"pending", "verified", "adjusted"}
    clean_status = status if status in valid else "verified"
    now = datetime.now(timezone.utc).isoformat()
    with _db_cursor() as cur:
        cur.execute(
            _adapt_sql(
                """
                UPDATE assessments
                SET practitioner_status = ?, practitioner_notes = ?,
                    practitioner_override_dosha = ?, verified_at = ?
                WHERE id = ?
                """
            ),
            (clean_status, notes.strip()[:1000], override_dosha.strip()[:40], now, assessment_id),
        )
        if cur.rowcount == 0:
            return None
        cur.execute(_adapt_sql("SELECT * FROM assessments WHERE id = ?"), (assessment_id,))
        row = cur.fetchone()
    return _row_to_dict(row, include_full=False) if row else None


def delete_assessment(assessment_id: str) -> bool:
    with _db_cursor() as cur:
        cur.execute(_adapt_sql("DELETE FROM assessments WHERE id = ?"), (assessment_id,))
        return cur.rowcount > 0
