# -*- coding: utf-8 -*-
"""End-to-end verification script for the standalone AyuAllopia Prakrthi backend."""
import json
import sys
from fastapi.testclient import TestClient

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

import main

client = TestClient(main.app)

# 1. Health check
r_health = client.get("/api/health")
assert r_health.status_code == 200, r_health.text
health = r_health.json()
print("HEALTH:", health["status"], "| Models:", len(health["loaded_models"]), "| Classes:", health["dosha_classes"])
assert len(health["loaded_models"]) == 5

# 2. Models & Benchmark
r_models = client.get("/api/models")
assert r_models.status_code == 200
r_bench = client.get("/api/models/benchmark")
assert r_bench.status_code == 200
print("BENCHMARK OK | Unique base profiles:", r_bench.json()["dataset"]["unique_base_profiles"])

# 3. Canonical Kapha + Dual-Dosha Assessment Test
kapha_profile = {
    "Body Size": "Large", "Body Weight": "Heavy - difficulties in losing weight",
    "Height": "Average", "Bone Structure": "Large, broad shoulders , heavy bone structure",
    "Complexion": "White, pale, tans easily", "General feel of skin": "Thick and moist/greasy, cold",
    "Texture of Skin": "Oily", "Hair Color": "Black/Brown,dull",
    "Appearance of Hair": "Thick, curly", "Shape of face": "Large, round, full",
    "Eyes": "Big, round, beautiful, glowing eyes", "Eyelashes": "Long eyelashes",
    "Blinking of Eyes": "Less Blinking", "Cheeks": "Rounded, Plump",
    "Nose": "Rounded, Large open nostrils", "Teeth and gums": "Big, White, Strong teeth, Healthy gums",
    "Lips": "Lips are large, soft, pink, and full", "Nails": "Thick, Oily, Smooth, Polished",
    "Appetite": "Slow but steady", "Liking tastes": "Sweet / Sour / Salty",
    "Metabolism Type": "slow", "Climate Preference": "warm", "Stress Levels": "high",
    "Sleep Patterns": "long", "Dietary Habits": "vegetarian", "Physical Activity Level": "sedentary",
    "Water Intake": "low", "Digestion Quality": "weak", "Skin Sensitivity": "normal",
}

r_assess = client.post("/api/prakrthi/assess", json={
    "responses": kapha_profile,
    "model_key": "upgraded_dual_dosha_mlp",
    "patient_code": "PT-TEST-99",
    "visit_label": "Verification Check",
    "save_to_history": True,
    "include_consensus": True,
})
assert r_assess.status_code == 200, r_assess.text
res = r_assess.json()
print(f"ASSESSMENT: {res['display_dosha']} ({res['confidence']}%) | Latency: {res['total_pipeline_ms']} ms")
print(f"  Tridosha: V={res['vata_score']} P={res['pitta_score']} K={res['kapha_score']}")
print(f"  XAI Top Driver: {res['xai']['top_drivers'][0]['feature']} ({res['xai']['top_drivers'][0]['impact']:+.2f} pts)")
print(f"  Consensus: {res['model_consensus']['agreement_count']}/{res['model_consensus']['total_models']} agree")
print(f"  Lifestyle Modifiers: {len(res['lifestyle_modifiers'])} | ICD-11 Mappings: {len(res['icd11_mappings'])}")
assert res["dominant_dosha"] == "Kapha"
assert res["saved"] is True
assert len(res["xai"]["top_drivers"]) == 10

# 4. Practitioner Sign-off & Cleanup of test record
aid = res["assessment_id"]
r_sign = client.patch(f"/api/history/{aid}/signoff", json={
    "status": "verified",
    "notes": "Confirmed Kapha constitution during automated verification.",
})
assert r_sign.status_code == 200 and r_sign.json()["practitioner_status"] == "verified"

r_del = client.delete(f"/api/history/{aid}")
assert r_del.status_code == 200

# 5. RAG Query & Longitudinal Trend (Demo patient)
r_rag = client.post("/api/rag/query", json={"query": "acid reflux burning heartburn GERD", "dosha_context": "Pitta"})
assert r_rag.status_code == 200
assert r_rag.json()["matches"][0]["ayurvedic"] == "Amlapitta"

r_trend = client.get("/api/history/trend/PT-DEMO-01")
assert r_trend.status_code == 200
assert r_trend.json()["visit_count"] >= 3
print("RAG & TREND OK | PT-DEMO-01 visits:", r_trend.json()["visit_count"])
print("ALL BACKEND TESTS PASSED!")
