"""Disposable HA fixture only; never run against a customer instance."""

import json
import os
import secrets
from pathlib import Path

import requests

if os.environ.get("ADO_DISPOSABLE_TEST") != "1":
    raise SystemExit("Set ADO_DISPOSABLE_TEST=1 only for the disposable local HA test instance")

base = "http://127.0.0.1:8123"
s = requests.Session()
r = s.get(base + "/api/onboarding")
p = Path("/workspace/ado-ha/test-auth.json")
if r.status_code == 404 and p.exists():
    steps = []
else:
    r.raise_for_status()
    steps = r.json()
if steps and not any(x["step"] == "user" and x["done"] for x in steps):
    password = secrets.token_urlsafe(24)
    r = s.post(
        base + "/api/onboarding/users",
        json={
            "name": "ADO Test Admin",
            "username": "ado_test_admin",
            "password": password,
            "client_id": base + "/",
            "language": "en",
        },
    )
    r.raise_for_status()
    code = r.json()["auth_code"]
    r = s.post(
        base + "/auth/token",
        data={"grant_type": "authorization_code", "code": code, "client_id": base + "/"},
    )
    r.raise_for_status()
    auth = r.json()
    auth["username"] = "ado_test_admin"
    auth["password"] = password
    p.write_text(json.dumps(auth))
    p.chmod(0o600)
else:
    auth = json.loads(p.read_text())
    token = s.post(
        base + "/auth/token",
        data={
            "grant_type": "refresh_token",
            "refresh_token": auth["refresh_token"],
            "client_id": base + "/",
        },
    )
    token.raise_for_status()
    auth.update(token.json())
    p.write_text(json.dumps(auth))
    p.chmod(0o600)
s.headers["Authorization"] = "Bearer " + auth["access_token"]
for step in ["core_config", "analytics", "integration"]:
    if any(x["step"] == step and not x["done"] for x in steps):
        payload = (
            {"client_id": base + "/", "redirect_uri": base + "/"} if step == "integration" else {}
        )
        r = s.post(base + "/api/onboarding/" + step, json=payload)
        r.raise_for_status()
r = s.post(
    base + "/api/config/config_entries/flow",
    json={"handler": "ado_smart_branding", "show_advanced_options": False},
)
r.raise_for_status()
f = r.json()
if f.get("type") == "form":
    r = s.post(base + "/api/config/config_entries/flow/" + f["flow_id"], json={})
    r.raise_for_status()
    f = r.json()
print("Integration flow:", f.get("type"), f.get("reason", ""))
r = s.get(base + "/api/ado_smart_branding/config")
print("Configuration API:", r.status_code)
r.raise_for_status()
print("Active:", r.json()["active"])
