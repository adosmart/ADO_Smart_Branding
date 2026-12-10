"""Regressions for v1 exports and the narrowly scoped early page bridge."""

import json
import re
from html import unescape

from custom_components.ado_smart_branding.const import ORIGINAL
from custom_components.ado_smart_branding.early_pages import decorate
from custom_components.ado_smart_branding.model import clean_settings


def test_existing_settings_keep_brand_and_default_new_pages_to_stock():
    legacy = {
        key: ORIGINAL[key]
        for key in ("brand_name", "tab_title", "overview_name", "overview_icon", "logo_size")
    }
    restored = clean_settings({**legacy, "brand_name": "Customer"})
    assert restored["brand_name"] == "Customer"
    assert restored["loading_logo_mode"] == restored["login_logo_mode"] == "original"


def test_early_page_wrap_ignores_stock_and_unrecognized_documents():
    launch = '<head></head><div id="ha-launch-screen"></div>'
    assert decorate(launch, "loading", {"settings": ORIGINAL, "assets": {}}) == launch
    settings = {**ORIGINAL, "loading_footer_mode": "hidden"}
    assert (
        decorate("<head></head>", "loading", {"settings": settings, "assets": {}})
        == "<head></head>"
    )
    result = decorate(launch, "loading", {"settings": settings, "assets": {}})
    assert "visibility:hidden!important" in result and "<script" not in result


def test_welcome_text_is_data_in_html():
    welcome = 'Hi "><script>customer</script>'
    result = decorate(
        "<head></head><ha-authorize></ha-authorize>",
        "login",
        {"settings": {**ORIGINAL, "login_welcome": welcome}, "assets": {}},
    )
    assert "<script>customer" not in result
    payload = re.search(r'data-ado="([^"]*)"', result)
    assert json.loads(unescape(payload[1]))["text"] == welcome


def test_loading_logo_is_replaced_in_initial_html_without_javascript():
    stock = "/static/images/home-assistant-logo-loading.svg"
    launch = f'<head></head><div id="ha-launch-screen"><img class="ha-logo" src="{stock}"></div>'
    settings = {**ORIGINAL, "loading_logo_mode": "ado"}
    result = decorate(launch, "loading", {"settings": settings, "assets": {}})
    assert stock not in result
    assert 'src="/ado_smart_branding/brand/logo.png"' in result
    assert 'srcset="/ado_smart_branding/brand/dark_logo.png"' in result
    assert "<script" not in result


def test_footer_defaults_hidden_and_custom_text_is_escaped_before_script():
    from custom_components.ado_smart_branding.const import DEFAULTS

    html = '<head></head><div id="ha-launch-screen"><div class="ohf-logo"></div></div>'
    rendered = decorate(html, "loading", {"settings": DEFAULTS, "assets": {}})
    assert "visibility:hidden!important" in rendered
    settings = {**DEFAULTS, "loading_footer_mode": "custom", "loading_footer_text": "<ADO>"}
    rendered = decorate(html, "loading", {"settings": settings, "assets": {}})
    assert "<span>&lt;ADO&gt;</span>" in rendered and "<script" not in rendered


def test_branded_upgrade_hides_old_original_footer_but_keeps_custom_and_stock():
    old = {**ORIGINAL, "surface_branding": "ado", "loading_logo_mode": "ado"}
    migrated = clean_settings(old)
    assert migrated["loading_footer_mode"] == "hidden"
    body = '<head></head><div id="ha-launch-screen"><div class="ohf-logo"></div></div>'
    assert "visibility:hidden!important" in decorate(
        body, "loading", {"settings": migrated, "assets": {}}
    )
    assert clean_settings(ORIGINAL)["loading_footer_mode"] == "original"
    custom = clean_settings({**old, "loading_footer_mode": "custom", "loading_footer_text": "ADO"})
    assert custom["loading_footer_mode"] == "custom"
    assert custom["loading_footer_text"] == "ADO"


def test_ado_favicon_is_available_in_initial_loading_and_login_html():
    settings = {**ORIGINAL, "surface_branding": "ado"}
    head = '<head><link rel="icon" href="/static/icons/favicon.ico"></head>'
    for page, marker in [("loading", '<div id="ha-launch-screen">'), ("login", "<ha-authorize>")]:
        rendered = decorate(head + marker, page, {"settings": settings, "assets": {}})
        assert 'type="image/png"' in rendered
        assert 'href="/ado_smart_branding/brand/icon.png?v=' in rendered
        assert 'href="/ado_smart_branding/brand/dark_icon.png?v=' in rendered
        assert 'media="(prefers-color-scheme: dark)"' in rendered
        assert "favicon.ico" not in rendered
        assert "<script" not in rendered


def test_login_title_uses_brand_named_title_or_stock_before_javascript():
    body = "<head><title>Home Assistant</title></head><ha-authorize></ha-authorize>"
    assert decorate(body, "login", {"settings": ORIGINAL, "assets": {}}) == body

    branded = {**ORIGINAL, "surface_branding": "ado"}
    rendered = decorate(body, "login", {"settings": branded, "assets": {}})
    assert "<title>ADO Smart System</title>" in rendered

    custom = {**branded, "tab_title": "Client & <Home>"}
    rendered = decorate(body, "login", {"settings": custom, "assets": {}})
    assert "<title>Client &amp; &lt;Home&gt;</title>" in rendered
    assert "<script" not in rendered


def test_bundled_loading_logo_needs_no_image_request():
    from custom_components.ado_smart_branding import _load_inline_logos
    from custom_components.ado_smart_branding.const import DEFAULTS

    stock = "/static/images/home-assistant-logo-loading.svg"
    launch = f'<head></head><div id="ha-launch-screen"><img class="ha-logo" src="{stock}"></div>'
    light, dark = _load_inline_logos()
    result = decorate(launch, "loading", {"settings": DEFAULTS, "assets": {}}, (light, dark))
    assert stock not in result
    assert f'src="{light}"' in result
    assert f'srcset="{dark}"' in result
    assert light != dark
