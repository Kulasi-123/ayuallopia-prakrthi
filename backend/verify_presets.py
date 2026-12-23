# -*- coding: utf-8 -*-
"""Verify all 6 frontend clinical presets predict their exact expected pure/dual dosha class."""
import json
import re
import sys
from fastapi.testclient import TestClient

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

import main

client = TestClient(main.app)
with open("../frontend/src/data/presets.ts", "r", encoding="utf-8") as f:
    src = f.read()

pattern = re.compile(r'key:\s*"([^"]+)".*?responses:\s*(\{.*?\}),\s*\n\s*\},', re.S)
matches = pattern.findall(src)
assert len(matches) == 6, f"Expected 6 presets, found {len(matches)}"

all_ok = True
for expected_key, block in matches:
    cleaned = re.sub(r",\s*\}", "\n    }", block)
    responses = json.loads(cleaned)
    r = client.post(
        "/api/prakrthi/assess",
        json={
            "responses": responses,
            "model_key": "upgraded_dual_dosha_mlp",
            "save_to_history": False,
        },
    )
    assert r.status_code == 200, r.text
    res = r.json()
    ok = res["dominant_dosha"] == expected_key
    if not ok:
        all_ok = False
    top_drv = res["xai"]["top_drivers"][0]
    print(
        f"[{'PASS' if ok else 'FAIL'}] {expected_key:12s} -> pred={res['dominant_dosha']:12s} "
        f"conf={res['confidence']:5.1f}% | consensus={res['model_consensus']['agreement_count']}/5 "
        f"| top_xai={top_drv['feature']} ({top_drv['impact']:+.2f} pts)"
    )

assert all_ok, "One or more presets did not match expected class!"
print("ALL 6 PURE & DUAL-DOSHA CLINICAL PRESETS VERIFIED 6/6!")
