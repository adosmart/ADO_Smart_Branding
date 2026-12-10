"""Compatibility bridge for the two stock HTML documents served before login."""

import asyncio
import json
import logging
import re
from html import escape
from pathlib import Path

from aiohttp import web

from .const import BASE, VERSION

_LOGGER = logging.getLogger(__name__)


def decorate(
    body: str, page: str, config: dict, inline_logos: tuple[str, str] | None = None
) -> str:
    """Apply branding only to a recognized HA document."""
    marker = 'id="ha-launch-screen"' if page == "loading" else "<ha-authorize>"
    if marker not in body or "</head>" not in body:
        return body
    settings = config["settings"]
    assets = config["assets"]
    if page == "login":
        title = settings["tab_title"]
        if not title and settings["surface_branding"] == "ado":
            title = "ADO Smart System"
        if title:
            body = body.replace(
                "<title>Home Assistant</title>",
                f"<title>{escape(title)}</title>",
                1,
            )
    favicon = assets.get("favicon")
    if favicon:
        icon_links = (
            f'<link rel="icon" type="image/png" href="{escape(favicon, quote=True)}" '
            "data-ado-initial-icon>"
        )
    elif settings["surface_branding"] == "ado":
        icon_links = (
            f'<link rel="icon" type="image/png" href="{BASE}/brand/icon.png?v={VERSION}" '
            'data-ado-initial-icon>'
            f'<link rel="icon" type="image/png" href="{BASE}/brand/dark_icon.png?v={VERSION}" '
            'media="(prefers-color-scheme: dark)" data-ado-initial-icon>'
        )
    else:
        icon_links = ""
    if icon_links:
        body = re.sub(
            r'<link\s+rel="icon"\s+href="/static/icons/favicon\.ico"\s*/?>',
            lambda _match: icon_links,
            body,
            count=1,
        )
    mode = settings[f"{page}_logo_mode"]
    logo = assets.get(f"{page}_logo", "") if mode == "upload" else mode
    if logo not in ("", "original"):
        stock = (
            "/static/images/home-assistant-logo-loading.svg"
            if page == "loading"
            else "/static/icons/favicon-192x192.png"
        )
        width = 180 if page == "loading" else 144

        def replace_logo(match):
            light, dark = inline_logos or (f"{BASE}/brand/logo.png", f"{BASE}/brand/dark_logo.png")
            src = light if logo == "ado" else escape(logo, quote=True)
            picture = (
                f'<source media="(prefers-color-scheme: dark)" srcset="{dark}">'
                if logo == "ado"
                else ""
            )
            return (
                f'<picture>{picture}<img class="ha-logo" src="{src}" alt="Brand logo" '
                f'style="width:min(42vw,{width}px);height:auto;max-height:96px;'
                'object-fit:contain;display:block"></picture>'
            )

        body = re.sub(rf'<img\b[^>]*\bsrc="{re.escape(stock)}"[^>]*>', replace_logo, body, count=1)
    options = {"page": page}
    if page == "loading":
        footer_mode = settings["loading_footer_mode"]
        if footer_mode == "hidden":
            return body.replace(
                "</head>",
                "<style>#ha-launch-screen .ohf-logo{visibility:hidden!important}</style></head>",
                1,
            )
        if footer_mode == "custom" and (footer := settings["loading_footer_text"]):
            # Keep HA's original attribution node so its runtime can still look it up.
            return body.replace(
                '<div class="ohf-logo">',
                '<div class="ohf-logo"><span>' + escape(footer) + "</span>",
                1,
            ).replace(
                "</head>",
                "<style>#ha-launch-screen .ohf-logo>picture,"
                "#ha-launch-screen-attribution{display:none!important}</style></head>",
                1,
            )
        return body
    else:
        options["text"] = settings["login_welcome"]
        if not options["text"]:
            return body
    data = escape(json.dumps(options, ensure_ascii=True), quote=True)
    script = f'<script src="{BASE}/frontend/early.js?v={VERSION}" data-ado="{data}" defer></script>'
    return body.replace("</head>", script + "</head>", 1)


def install(hass, manager) -> None:
    """Wrap discovered GET responses; preserve HA route resolution and authentication."""
    for resource in hass.http.app.router.resources():
        if resource.name == "frontend:index":
            routes, page = resource, "loading"
        elif resource.canonical == "/auth/authorize":
            routes, page = resource, "login"
        else:
            continue
        for route in routes:
            if route.method == "GET":
                route._handler = _wrap(hass, manager, route.handler, page)


def _wrap(hass, manager, handler, page):
    async def wrapped(request):
        if not manager.startup_ready.is_set() and not hass.config.safe_mode:
            # Wait only during integration startup, with a bounded fail-open path.
            try:
                async with asyncio.timeout(2):
                    await manager.startup_ready.wait()
            except TimeoutError:
                pass
        response = await handler(request)
        if not manager.active or hass.config.safe_mode or response.status != 200:
            return response
        try:
            if page == "login" and isinstance(response, web.FileResponse):
                path = Path(response._path)
                if path.name != "authorize.html":
                    return response
                original = await hass.async_add_executor_job(path.read_text, "utf-8")
            elif isinstance(response, web.Response) and response.content_type == "text/html":
                original = response.text
            else:
                return response
            if (
                original
                and (updated := decorate(original, page, manager.public(), manager.inline_logos))
                != original
            ):
                headers = response.headers.copy()
                for key in (
                    "Content-Length",
                    "Content-Encoding",
                    "ETag",
                    "Last-Modified",
                    "Content-Type",
                ):
                    headers.pop(key, None)
                headers["Cache-Control"] = "no-store"
                branded = web.Response(text=updated, content_type="text/html", headers=headers)
                branded.enable_compression()
                return branded
        except Exception:
            _LOGGER.warning("Could not apply %s branding; using stock HTML", page, exc_info=True)
        return response

    return wrapped
