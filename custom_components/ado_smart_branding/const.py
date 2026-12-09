"""Constants; no customer or instance data is stored in portable bundles."""

DOMAIN = "ado_smart_branding"
VERSION = "0.2.0"
PANEL = "ado-smart-branding"
BASE = "/ado_smart_branding"
EVENT = f"{DOMAIN}_updated"
DEFAULTS = {
    "brand_name": "ADO Smart System",
    "tab_title": "ADO Smart System",
    "overview_name": "",
    "overview_icon": "",
    "logo_size": 28,
    "loading_logo_mode": "original",
    "loading_footer_mode": "original",
    "loading_footer_text": "",
    "login_logo_mode": "original",
    "login_welcome": "",
}
ORIGINAL = {**DEFAULTS, "brand_name": "", "tab_title": ""}
ASSETS = ("logo", "dark_logo", "favicon", "loading_logo", "login_logo")
MAX_IMAGE = 2 * 1024 * 1024
MAX_BODY = 15 * 1024 * 1024
