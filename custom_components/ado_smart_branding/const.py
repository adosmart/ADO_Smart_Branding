"""Constants; no customer or instance data is stored in portable bundles."""

DOMAIN = "ado_smart_branding"
VERSION = "0.1.0"
PANEL = "ado-smart-branding"
BASE = "/ado_smart_branding"
EVENT = f"{DOMAIN}_updated"
DEFAULTS = {
    "brand_name": "ADO Smart System",
    "tab_title": "ADO Smart System",
    "overview_name": "",
    "overview_icon": "",
    "logo_size": 28,
}
ORIGINAL = {**DEFAULTS, "brand_name": "", "tab_title": ""}
ASSETS = ("logo", "dark_logo", "favicon")
MAX_IMAGE = 2 * 1024 * 1024
MAX_BODY = 9 * 1024 * 1024
