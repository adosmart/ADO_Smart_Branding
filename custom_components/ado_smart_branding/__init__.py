"""Local branding with supported frontend registration, with an isolated early-page adapter."""

from __future__ import annotations

import asyncio
import base64
import json
import logging
import uuid
from copy import deepcopy
from pathlib import Path

import probatio as vol
from aiohttp import web
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import ASSETS, BASE, DEFAULTS, DOMAIN, EVENT, MAX_BODY, PANEL, VERSION
from .early_pages import install as install_early_pages
from .model import InvalidBranding, clean_bundle, image_id

_LOGGER = logging.getLogger(__name__)
MODULE = f"{BASE}/frontend/branding.js?v={VERSION}"


class BrandingManager:
    """Serialize writes; persist settings and images in one atomic HA Store."""

    def __init__(self, hass):
        self.hass = hass
        self.store = Store(hass, 1, DOMAIN)
        self.lock = asyncio.Lock()
        self.active = False
        self.startup_ready = asyncio.Event()
        self.startup_ready.set()
        self.inline_logos: tuple[str, str] | None = None
        self.revision = uuid.uuid4().hex
        self.bundle = {
            "format": "ado-smart-branding",
            "version": 1,
            "settings": dict(DEFAULTS),
            "assets": {},
        }

    def public(self):
        return {
            "active": self.active,
            "revision": self.revision,
            "settings": dict(self.bundle["settings"]),
            "assets": {
                key: f"{BASE}/image/{key}/{image_id(value)}.png"
                for key, value in self.bundle["assets"].items()
            },
        }

    def notify(self):
        self.hass.bus.async_fire(EVENT, self.public())


class ConfigView(HomeAssistantView):
    url = f"/api/{DOMAIN}/config"
    name = f"api:{DOMAIN}:config"
    requires_auth = True

    def __init__(self, manager):
        self.manager = manager

    async def get(self, request):
        return self.json(self.manager.public())

    async def post(self, request):
        user = request.get("hass_user")
        if user is None or not user.is_admin:
            return self.json_message("Administrator required", 403)
        manager = self.manager
        if not manager.active:
            return self.json_message("Integration is not loaded", 409)
        if request.content_length and request.content_length > MAX_BODY:
            return self.json_message("Package exceeds 15 MiB", 413)
        try:
            body = bytearray()
            async for chunk in request.content.iter_chunked(65536):
                body.extend(chunk)
                if len(body) > MAX_BODY:
                    return self.json_message("Package exceeds 15 MiB", 413)
            payload = json.loads(body)
            if not isinstance(payload, dict) or set(payload) != {"revision", "bundle"}:
                raise InvalidBranding("Invalid save request")
            bundle = await manager.hass.async_add_executor_job(clean_bundle, payload["bundle"])
        except (InvalidBranding, ValueError, RecursionError, UnicodeError) as err:
            return self.json_message(str(err)[:160], 400)
        async with manager.lock:
            if not manager.active or payload["revision"] != manager.revision:
                return self.json_message(
                    "Configuration changed; cancel and reload before saving", 409
                )
            # Only publish in memory after persistence succeeds.
            await manager.store.async_save(bundle)
            manager.bundle = bundle
            manager.revision = uuid.uuid4().hex
            manager.notify()
        return self.json(manager.public())


class ExportView(HomeAssistantView):
    url = f"/api/{DOMAIN}/export"
    name = f"api:{DOMAIN}:export"
    requires_auth = True

    def __init__(self, manager):
        self.manager = manager

    async def get(self, request):
        user = request.get("hass_user")
        if user is None or not user.is_admin:
            return self.json_message("Administrator required", 403)
        return web.json_response(
            deepcopy(self.manager.bundle),
            headers={
                "Cache-Control": "no-store",
                "Content-Disposition": 'attachment; filename="ado-smart-branding.json"',
            },
        )


class ImageView(HomeAssistantView):
    """Only sanitized brand rasters are public, so browser favicons can load."""

    url = BASE + "/image/{kind}/{digest}.png"
    name = f"{DOMAIN}:image"
    requires_auth = False

    def __init__(self, manager):
        self.manager = manager

    async def get(self, request, kind, digest):
        value = self.manager.bundle["assets"].get(kind) if kind in ASSETS else None
        if not self.manager.active or value is None or image_id(value) != digest:
            raise web.HTTPNotFound
        return web.Response(
            body=base64.b64decode(value),
            content_type="image/png",
            headers={
                "Cache-Control": "public, max-age=31536000, immutable",
                "X-Content-Type-Options": "nosniff",
            },
        )


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(hass, connection, msg):
    """Read-only branding stream for every authenticated user; reconnect-safe."""
    manager = hass.data[DOMAIN]

    @callback
    def forward(event):
        connection.send_event(msg["id"], event.data)

    connection.subscriptions[msg["id"]] = hass.bus.async_listen(EVENT, forward)
    connection.send_result(msg["id"])
    connection.send_event(msg["id"], manager.public())


def _load_inline_logos() -> tuple[str, str]:
    """Read the bundled marks once, for painting before the first image request."""
    directory = Path(__file__).parent / "brand"
    light, dark = (
        "data:image/png;base64," + base64.b64encode((directory / name).read_bytes()).decode("ascii")
        for name in ("logo.png", "dark_logo.png")
    )
    return light, dark


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    manager = BrandingManager(hass)
    hass.data[DOMAIN] = manager
    if any(entry.disabled_by is None for entry in hass.config_entries.async_entries(DOMAIN)):
        manager.startup_ready.clear()
    try:
        manager.inline_logos = await hass.async_add_executor_job(_load_inline_logos)
    except OSError:
        _LOGGER.warning("Bundled logos could not be loaded inline", exc_info=True)
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(f"{BASE}/{directory}", str(Path(__file__).parent / directory), False)
            for directory in ("frontend", "brand")
        ]
    )
    for view in (ConfigView, ExportView, ImageView):
        hass.http.register_view(view(manager))
    websocket_api.async_register_command(hass, ws_subscribe)
    try:
        install_early_pages(hass, manager)
    except Exception:
        # The authenticated branding panel does not depend on the early-page bridge.
        _LOGGER.warning("Early-page branding unavailable", exc_info=True)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    manager = hass.data[DOMAIN]
    manager.startup_ready.clear()
    try:
        stored = await manager.store.async_load()
        if stored is not None:
            manager.bundle = await hass.async_add_executor_job(clean_bundle, stored)
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL,
            webcomponent_name="ado-branding-panel",
            sidebar_title="ADO Smart Branding",
            sidebar_icon="mdi:palette-outline",
            module_url=MODULE,
            require_admin=True,
            config_panel_domain=DOMAIN,
        )
        manager.active = True
        manager.revision = uuid.uuid4().hex
        frontend.add_extra_js_url(hass, MODULE)
        manager.notify()
        return True
    finally:
        manager.startup_ready.set()


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    manager = hass.data[DOMAIN]
    async with manager.lock:
        manager.active = False
        manager.revision = uuid.uuid4().hex
        manager.notify()
    frontend.remove_extra_js_url(hass, MODULE)
    frontend.async_remove_panel(hass, PANEL)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.data[DOMAIN].store.async_remove()
    hass.data[DOMAIN].bundle = {
        "format": "ado-smart-branding",
        "version": 1,
        "settings": dict(DEFAULTS),
        "assets": {},
    }
