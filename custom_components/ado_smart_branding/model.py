"""Strict, portable branding document and decoded raster validation."""

from __future__ import annotations

import base64
import binascii
import hashlib
import re
import warnings
from io import BytesIO

from PIL import Image, UnidentifiedImageError

from .const import ASSETS, MAX_IMAGE, ORIGINAL


class InvalidBranding(ValueError):
    """An invalid, unsupported or oversized branding document."""


def clean_settings(raw: object) -> dict:
    """Reject unknown fields, URLs, wrong types and out-of-range values."""
    legacy = {"brand_name", "tab_title", "overview_name", "overview_icon", "logo_size"}
    if not isinstance(raw, dict) or not legacy <= raw.keys() <= ORIGINAL.keys():
        raise InvalidBranding("Invalid settings fields")
    if "surface_branding" not in raw:
        raw = {
            **raw,
            "surface_branding": "ado",
            "brand_name": "" if raw["brand_name"] == "ADO Smart System" else raw["brand_name"],
        }
    raw = {**ORIGINAL, **raw}
    result = {}
    for key in (
        "brand_name",
        "tab_title",
        "overview_name",
        "overview_icon",
        "loading_footer_text",
        "login_welcome",
    ):
        value = raw[key]
        if not isinstance(value, str) or len(value) > 80 or any(ord(c) < 32 for c in value):
            raise InvalidBranding(f"Invalid {key}")
        result[key] = value.strip()
    if result["overview_icon"] and not re.fullmatch(
        r"mdi:[a-z0-9-]{1,64}", result["overview_icon"]
    ):
        raise InvalidBranding("Use an mdi: icon name")
    for key, options in {
        "surface_branding": ("ado", "original"),
        "loading_logo_mode": ("original", "ado", "upload"),
        "login_logo_mode": ("original", "ado", "upload"),
        "loading_footer_mode": ("original", "hidden", "custom"),
    }.items():
        if raw[key] not in options:
            raise InvalidBranding(f"Invalid {key}")
        result[key] = raw[key]
    if result["surface_branding"] == "ado" and result["loading_footer_mode"] == "original":
        result["loading_footer_mode"] = "hidden"
    size = raw["logo_size"]
    if type(size) is not int or not 16 <= size <= 40:
        raise InvalidBranding("Logo size must be 16–40 px")
    result["logo_size"] = size
    return result


def clean_image(encoded: object) -> tuple[str, bytes]:
    """Decode the entire raster, reject animated/decompression bombs, strip metadata.

    No SVG, ICO, URLs, file paths or supplied MIME types are accepted. All stored
    images are re-encoded PNG, so embedded EXIF/location metadata is discarded.
    """
    if not isinstance(encoded, str) or len(encoded) > (MAX_IMAGE * 4 // 3 + 8):
        raise InvalidBranding("Image exceeds 2 MiB")
    try:
        raw = base64.b64decode(encoded, validate=True)
        if not raw or len(raw) > MAX_IMAGE:
            raise InvalidBranding("Image exceeds 2 MiB")
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(raw)) as source:
                if source.format not in ("PNG", "JPEG", "WEBP"):
                    raise InvalidBranding("Use PNG, JPEG or WebP")
                if getattr(source, "n_frames", 1) != 1:
                    raise InvalidBranding("Animated images are unsupported")
                if (
                    not (1 <= source.width <= 4096 and 1 <= source.height <= 4096)
                    or source.width * source.height > 8_000_000
                ):
                    raise InvalidBranding("Image dimensions exceed limits")
                source.load()
                pixels = source.convert("RGBA")
                # A fresh image deliberately excludes all source metadata.
                image = Image.new("RGBA", pixels.size)
                image.paste(pixels)
                output = BytesIO()
                image.save(output, format="PNG")
        data = output.getvalue()
        if len(data) > MAX_IMAGE:
            raise InvalidBranding("Decoded PNG exceeds 2 MiB")
        return base64.b64encode(data).decode("ascii"), data
    except (
        ValueError,
        binascii.Error,
        OSError,
        UnidentifiedImageError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
    ) as err:
        raise InvalidBranding("Invalid or unsafe raster image") from err


def clean_bundle(raw: object) -> dict:
    """A small JSON package includes only branding and the local images."""
    if not isinstance(raw, dict) or set(raw) != {"format", "version", "settings", "assets"}:
        raise InvalidBranding("Invalid package fields")
    if (
        raw["format"] != "ado-smart-branding"
        or type(raw["version"]) is not int
        or raw["version"] != 1
    ):
        raise InvalidBranding("Unsupported package version")
    assets = raw["assets"]
    if not isinstance(assets, dict) or set(assets) - set(ASSETS):
        raise InvalidBranding("Invalid image fields")
    return {
        "format": "ado-smart-branding",
        "version": 1,
        "settings": clean_settings(raw["settings"]),
        "assets": {key: clean_image(value)[0] for key, value in assets.items()},
    }


def image_id(data: str) -> str:
    return hashlib.sha256(data.encode("ascii")).hexdigest()[:24]
