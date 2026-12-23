# -*- coding: utf-8 -*-
"""
Zero-PII SQLite Persistence Layer for Longitudinal Vikriti Tracking & Practitioner Sign-Off.
Compliant with Sri Lanka PDPA No. 9 of 2022 & UK GDPR (stores anonymous patient codes only).
"""

import json
import os
import sqlite3
import tempfile
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _resolve_db_path() -> str:
    env_path = os.getenv("DATABASE_PATH")
    if env_path:
        return env_path
    # Vercel Serverless Functions have a read-only deployment filesystem; /tmp is writable.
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


DB_PATH = _resolve_db_path()


def _get_conn() -> sqlite3.Connection:
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _get_conn() as conn:
        conn.execute(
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
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_patient_code_created ON assessments (patient_code, created_at)"
        )
        conn.commit()

        # Seed 3 realistic longitudinal demo visits for anonymous code PT-DEMO-01 if table is empty
        count = conn.execute("SELECT COUNT(*) FROM assessments").fetchone()[0]
        if count == 0:
            _seed_demo_visits(conn)


def _seed_demo_visits(conn: sqlite3.Connection) -> None:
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
        conn.execute(
            """
            INSERT INTO assessments (
                id, patient_code, visit_label, created_at, model_key,
                dominant_dosha, display_dosha, confidence,
                vata_score, pitta_score, kapha_score,
                vikrthi_state, calibration_tier,
                responses_json, full_result_json,
                practitioner_status, practitioner_notes, verified_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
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
    conn.commit()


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

    with _get_conn() as conn:
        conn.execute(
            """
            INSERT INTO assessments (
                id, patient_code, visit_label, created_at, model_key,
                dominant_dosha, display_dosha, confidence,
                vata_score, pitta_score, kapha_score,
                vikrthi_state, calibration_tier,
                responses_json, full_result_json, practitioner_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
            """,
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
        conn.commit()

    return {
        "id": rec_id,
        "patient_code": clean_code,
        "created_at": now,
        "practitioner_status": "pending",
    }


def _row_to_dict(row: sqlite3.Row, include_full: bool = False) -> dict[str, Any]:
    data = {
        "id": row["id"],
        "patient_code": row["patient_code"],
        "visit_label": row["visit_label"],
        "created_at": row["created_at"],
        "model_key": row["model_key"],
        "dominant_dosha": row["dominant_dosha"],
        "display_dosha": row["display_dosha"],
        "confidence": row["confidence"],
        "vata_score": row["vata_score"],
        "pitta_score": row["pitta_score"],
        "kapha_score": row["kapha_score"],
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
    with _get_conn() as conn:
        if patient_code:
            rows = conn.execute(
                "SELECT * FROM assessments WHERE UPPER(patient_code) = UPPER(?) ORDER BY created_at DESC LIMIT ?",
                (patient_code.strip(), limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM assessments ORDER BY created_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
    return [_row_to_dict(r, include_full=False) for r in rows]


def get_assessment(assessment_id: str) -> Optional[dict[str, Any]]:
    with _get_conn() as conn:
        row = conn.execute("SELECT * FROM assessments WHERE id = ?", (assessment_id,)).fetchone()
    return _row_to_dict(row, include_full=True) if row else None


def get_patient_codes() -> list[dict[str, Any]]:
    with _get_conn() as conn:
        rows = conn.execute(
            """
            SELECT patient_code, COUNT(*) as visit_count, MAX(created_at) as last_visit
            FROM assessments
            GROUP BY patient_code
            ORDER BY last_visit DESC
            """
        ).fetchall()
    return [dict(r) for r in rows]


def get_patient_trend(patient_code: str) -> dict[str, Any]:
    with _get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM assessments WHERE UPPER(patient_code) = UPPER(?) ORDER BY created_at ASC",
            (patient_code.strip(),),
        ).fetchall()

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
    with _get_conn() as conn:
        cur = conn.execute(
            """
            UPDATE assessments
            SET practitioner_status = ?, practitioner_notes = ?,
                practitioner_override_dosha = ?, verified_at = ?
            WHERE id = ?
            """,
            (clean_status, notes.strip()[:1000], override_dosha.strip()[:40], now, assessment_id),
        )
        conn.commit()
        if cur.rowcount == 0:
            return None
        row = conn.execute("SELECT * FROM assessments WHERE id = ?", (assessment_id,)).fetchone()
    return _row_to_dict(row, include_full=False)


def delete_assessment(assessment_id: str) -> bool:
    with _get_conn() as conn:
        cur = conn.execute("DELETE FROM assessments WHERE id = ?", (assessment_id,))
        conn.commit()
        return cur.rowcount > 0
