"""API transaction tests with the real Home Assistant Store and event bus."""

import json
from copy import deepcopy
from types import SimpleNamespace

import pytest
from aiohttp import web
from homeassistant.core import HomeAssistant

from custom_components.ado_smart_branding import BrandingManager, ConfigView, ExportView, ImageView
from custom_components.ado_smart_branding.const import DOMAIN, EVENT
from tests.test_model import bundle


class Content:
    def __init__(self, payload):
        self.raw = json.dumps(payload).encode()

    async def iter_chunked(self, _):
        yield self.raw


class Request(dict):
    def __init__(self, payload=None, admin=True):
        super().__init__(hass_user=SimpleNamespace(is_admin=admin))
        self.content = Content(payload)
        self.content_length = len(self.content.raw)


@pytest.fixture
async def manager(tmp_path):
    hass = HomeAssistant(str(tmp_path))
    manager = BrandingManager(hass)
    manager.active = True
    hass.data[DOMAIN] = manager
    yield manager
    await hass.async_block_till_done()
    await hass.async_stop()


async def test_save_persistence_subscription_and_conflict(manager):
    events = []
    manager.hass.bus.async_listen(EVENT, lambda event: events.append(event.data))
    view = ConfigView(manager)
    request = Request({"revision": manager.revision, "bundle": bundle()})
    response = await view.post(request)
    assert response.status == 200
    await manager.hass.async_block_till_done()
    assert events[0]["settings"]["brand_name"] == ""
    assert events[0]["settings"]["surface_branding"] == "ado"
    assert (await manager.store.async_load()) == manager.bundle
    # A new Store instance recovers the same committed images/settings.
    restored = BrandingManager(manager.hass)
    assert (await restored.store.async_load()) == manager.bundle
    assert (await view.post(request)).status == 409
    image = manager.public()["assets"]["logo"]
    assert image.startswith("/ado_smart_branding/image/logo/")
    digest = image.split("/")[-1].removesuffix(".png")
    assert (await ImageView(manager).get(None, "logo", digest)).content_type == "image/png"
    with pytest.raises(web.HTTPNotFound):
        await ImageView(manager).get(None, "../auth", digest)
    manager.active = False
    with pytest.raises(web.HTTPNotFound):
        await ImageView(manager).get(None, "logo", digest)


async def test_permissions_and_invalid_package_preserve_state(manager):
    view = ConfigView(manager)
    before = deepcopy(manager.bundle)
    assert (await view.post(Request({}, admin=False))).status == 403
    assert (await ExportView(manager).get(Request(admin=False))).status == 403
    invalid = {**bundle(), "password": "must never persist"}
    assert (
        await view.post(Request({"revision": manager.revision, "bundle": invalid}))
    ).status == 400
    assert manager.bundle == before
    assert (await manager.store.async_load()) is None


async def test_disk_failure_does_not_publish_state(manager, monkeypatch):
    before = deepcopy(manager.bundle)
    revision = manager.revision

    async def fail(_):
        raise OSError("simulated storage failure")

    monkeypatch.setattr(manager.store, "async_save", fail)
    with pytest.raises(OSError):
        await ConfigView(manager).post(Request({"revision": revision, "bundle": bundle()}))
    assert manager.bundle == before
    assert manager.revision == revision
