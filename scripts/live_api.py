"""Disposable HA fixture only; never run against a customer instance."""

import asyncio
import base64
import json
import os
import secrets
from io import BytesIO
from pathlib import Path

import aiohttp
from PIL import Image

if os.environ.get("ADO_DISPOSABLE_TEST") != "1":
    raise SystemExit("Set ADO_DISPOSABLE_TEST=1 only for the disposable local HA test instance")

BASE = "http://127.0.0.1:8123"
auth = json.loads(Path("/workspace/ado-ha/test-auth.json").read_text())


async def main():
    async with aiohttp.ClientSession() as s:
        headers = {"Authorization": "Bearer " + auth["access_token"]}

        async def api(method, path, body=None, headers=headers, status=200):
            async with s.request(method, BASE + path, json=body, headers=headers) as r:
                assert r.status == status, (path, r.status, (await r.text())[:300])
                return await r.json() if r.content_type == "application/json" else await r.text()

        async with s.ws_connect(BASE + "/api/websocket") as ws:
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": auth["access_token"]})
            assert (await ws.receive_json())["type"] == "auth_ok"
            i = 0

            async def command(data):
                nonlocal i
                i += 1
                await ws.send_json({"id": i, **data})
                while True:
                    result = await ws.receive_json()
                    if result.get("id") == i and result["type"] == "result":
                        assert result["success"], result
                        return result.get("result")

            user = (
                await command(
                    {
                        "type": "config/auth/create",
                        "name": "ADO Permission Test",
                        "group_ids": ["system-users"],
                    }
                )
            )["user"]
            password = secrets.token_urlsafe(24)
            username = "ado_reader_" + secrets.token_hex(4)
            await command(
                {
                    "type": "config/auth_provider/homeassistant/create",
                    "user_id": user["id"],
                    "username": username,
                    "password": password,
                }
            )
            try:
                flow = await api(
                    "POST",
                    "/auth/login_flow",
                    {
                        "client_id": BASE + "/",
                        "handler": ["homeassistant", None],
                        "redirect_uri": BASE + "/",
                    },
                    headers={},
                )
                result = await api(
                    "POST",
                    "/auth/login_flow/" + flow["flow_id"],
                    {"client_id": BASE + "/", "username": username, "password": password},
                    headers={},
                )
                async with s.post(
                    BASE + "/auth/token",
                    data={
                        "grant_type": "authorization_code",
                        "code": result["result"],
                        "client_id": BASE + "/",
                    },
                ) as r:
                    assert r.status == 200
                    reader = await r.json()
                reader_headers = {"Authorization": "Bearer " + reader["access_token"]}
                state = await api("GET", "/api/ado_smart_branding/config")
                saved = await api("GET", "/api/ado_smart_branding/export")
                await api(
                    "GET", "/api/ado_smart_branding/export", headers=reader_headers, status=403
                )
                await api(
                    "POST",
                    "/api/ado_smart_branding/config",
                    {"revision": state["revision"], "bundle": saved},
                    headers=reader_headers,
                    status=403,
                )
                await api("GET", "/api/ado_smart_branding/config", headers={}, status=401)
                reader_state = await api(
                    "GET", "/api/ado_smart_branding/config", headers=reader_headers
                )
                assert reader_state["active"]
                print("PASS anonymous denied; normal user read-only; admin export")
                buf = BytesIO()
                Image.new("RGBA", (24, 24), (0, 120, 200, 255)).save(buf, format="PNG")
                bundle = {
                    **saved,
                    "settings": {
                        **saved["settings"],
                        "brand_name": "ADO Verified",
                        "tab_title": "ADO Verified Tab",
                        "overview_name": "Customer Overview",
                        "overview_icon": "mdi:office-building",
                        "logo_size": 32,
                    },
                    "assets": {
                        k: base64.b64encode(buf.getvalue()).decode()
                        for k in ["logo", "dark_logo", "favicon"]
                    },
                }
                # Validate subscriber receives the current state and an update.
                i = 999
                await ws.send_json({"id": 999, "type": "ado_smart_branding/subscribe"})
                while (await ws.receive_json()).get("type") != "event":
                    pass
                updated = await api(
                    "POST",
                    "/api/ado_smart_branding/config",
                    {"revision": state["revision"], "bundle": bundle},
                )
                event = await ws.receive_json()
                assert event["event"]["settings"]["brand_name"] == "ADO Verified"
                assert updated["revision"] != state["revision"]
                await api(
                    "POST",
                    "/api/ado_smart_branding/config",
                    {"revision": state["revision"], "bundle": bundle},
                    status=409,
                )
                async with s.get(BASE + updated["assets"]["logo"]) as r:
                    assert r.status == 200 and r.headers["Content-Type"] == "image/png"
                    Image.open(BytesIO(await r.read())).load()
                exported = await api("GET", "/api/ado_smart_branding/export")
                assert set(exported) == {"format", "version", "settings", "assets"}
                assert "ADO Verified" in json.dumps(exported)
                invalid = {
                    **bundle,
                    "assets": {"logo": base64.b64encode(b'<svg onload="evil()"/>').decode()},
                }
                await api(
                    "POST",
                    "/api/ado_smart_branding/config",
                    {"revision": updated["revision"], "bundle": invalid},
                    status=400,
                )
                state = await api("GET", "/api/ado_smart_branding/config")
                assert state["revision"] == updated["revision"]
                print(
                    "PASS atomic save, live subscription, conflict, local raster, portable export, SVG rejection"
                )
                # Keep a branded saved state for the real frontend/restart validation.
                Path("/workspace/ado-ha/expected-branding.json").write_text(json.dumps(exported))
            finally:
                await command({"type": "config/auth/delete", "user_id": user["id"]})


asyncio.run(main())
