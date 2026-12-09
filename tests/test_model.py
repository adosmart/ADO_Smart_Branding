"""Security and portability tests using real Pillow decoding."""

import base64
from copy import deepcopy
from io import BytesIO

import pytest
from PIL import Image, PngImagePlugin

from custom_components.ado_smart_branding.const import DEFAULTS, MAX_IMAGE
from custom_components.ado_smart_branding.model import (
    InvalidBranding,
    clean_bundle,
    clean_image,
    clean_settings,
)


def raster(fmt="PNG", size=(8, 8)):
    image = Image.new("RGB", size, (20, 80, 160))
    out = BytesIO()
    if fmt == "PNG":
        meta = PngImagePlugin.PngInfo()
        meta.add_text("customer", "private metadata")
        image.save(out, format=fmt, pnginfo=meta)
    else:
        image.save(out, format=fmt)
    return base64.b64encode(out.getvalue()).decode()


def bundle():
    return {
        "format": "ado-smart-branding",
        "version": 1,
        "settings": dict(DEFAULTS),
        "assets": {"logo": raster()},
    }


@pytest.mark.parametrize("fmt", ["PNG", "JPEG", "WEBP"])
def test_decodes_and_strips_metadata(fmt):
    encoded, data = clean_image(raster(fmt))
    assert base64.b64decode(encoded) == data
    with Image.open(BytesIO(data)) as image:
        assert image.format == "PNG"
        assert image.size == (8, 8)
        assert not image.info


@pytest.mark.parametrize(
    "raw",
    [
        "PHN2Zy8+",
        "!!!",
        "",
        "a" * (MAX_IMAGE * 2),
        base64.b64encode(b"\x89PNG\r\n\x1a\nmalformed").decode(),
    ],
)
def test_reject_invalid_image(raw):
    with pytest.raises(InvalidBranding):
        clean_image(raw)


def test_reject_large_dimensions_and_animation():
    with pytest.raises(InvalidBranding):
        clean_image(raster(size=(4097, 1)))
    out = BytesIO()
    Image.new("RGB", (8, 8)).save(
        out, format="PNG", save_all=True, append_images=[Image.new("RGB", (8, 8), "red")]
    )
    with pytest.raises(InvalidBranding):
        clean_image(base64.b64encode(out.getvalue()).decode())


@pytest.mark.parametrize(
    "key,value",
    [
        ("logo_size", True),
        ("logo_size", 15),
        ("logo_size", 41),
        ("brand_name", "x" * 81),
        ("brand_name", "abc\n"),
        ("overview_icon", "https://evil.test/x"),
        ("overview_icon", 'mdi:x" onclick="x'),
    ],
)
def test_settings_validation(key, value):
    raw = {**DEFAULTS, key: value}
    with pytest.raises(InvalidBranding):
        clean_settings(raw)


def test_bundle_roundtrip_and_privacy_allowlist():
    data = clean_bundle(bundle())
    assert clean_bundle(deepcopy(data)) == data
    for patch in [
        {"token": "secret"},
        {"version": True},
        {"assets": {"../secret": raster()}},
        {"settings": {**DEFAULTS, "account": "secret"}},
    ]:
        with pytest.raises(InvalidBranding):
            clean_bundle({**data, **patch})


def test_blank_restores_and_markup_is_only_text():
    data = clean_settings({**DEFAULTS, "brand_name": "<script>text</script>", "tab_title": ""})
    assert data["brand_name"] == "<script>text</script>"
    assert data["tab_title"] == ""
