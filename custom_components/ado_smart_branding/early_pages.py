"""Compatibility bridge for the two stock HTML documents served before login."""

import json
import logging
from html import escape
from pathlib import Path

from aiohttp import web

from .const import BASE, VERSION

_LOGGER = logging.getLogger(__name__)


def decorate(body: str, page: str, config: dict) -> str:
    """Add a same-origin script only to a recognized HA document."""
    marker = 'id="ha-launch-screen"' if page == "loading" else "<ha-authorize>"
    if marker not in body or "</head>" not in body:
        return body
    settings = config["settings"]
    assets = config["assets"]
    mode = settings[f"{page}_logo_mode"]
    logo = assets.get(f"{page}_logo", "") if mode == "upload" else mode
    options = {"page": page, "logo": logo}
    if page == "loading":
        options.update(mode=settings["loading_footer_mode"], text=settings["loading_footer_text"])
    else:
        options["text"] = settings["login_welcome"]
    if logo in ("", "original") and not options["text"] and options.get("mode") != "hidden":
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
            if original and (updated := decorate(original, page, manager.public())) != original:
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
                return web.Response(text=updated, content_type="text/html", headers=headers)
        except Exception:
            _LOGGER.warning("Could not apply %s branding; using stock HTML", page, exc_info=True)
        return response

    return wrapped
