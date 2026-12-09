# ADO Smart Branding

[简体中文](README.md) · [繁體中文（香港）](README.zh-HK.md)

A local Home Assistant integration for managing and deploying visual branding across installations. Default brand: **ADO Smart System**. Domain: `ado_smart_branding`. The frontend bundle is included; end users do not compile anything.

Version **1.0.4**, minimum HA **2026.12**. Tested on Linux x86-64 with **Core 2026.12.1 / Frontend 20261125.5**. See [validation evidence and platform limits](docs/VALIDATION.md).

## Features

- The sidebar displays the theme-aware ADO mark by default, or a single uploaded image. A custom name takes precedence over the logo.
- The browser tab uses a light or dark ADO favicon by default, with optional upload and an independent custom title.
- Administrator-only manager with draft preview, save, cancel, individual original-value restoration, full HA restoration.
- Local image upload, replacement, deletion and preview; versioned JSON packages containing settings and images.
- English, Simplified Chinese and Hong Kong Traditional Chinese, following the HA user language by default. The manager offers Light, Dark and System modes using Home Assistant colors.
- Page language and appearance are stored per administrator account in the current browser; they never change HA user preferences.

Choose the stock, transparent ADO or uploaded logo independently for the loading and sign-in screens. The loading footer is hidden by default with ADO branding. Existing custom text is preserved. Full Home Assistant restoration brings back its original footer. The sign-in welcome message can be edited. Refresh the page after saving. The Companion app displays this branding inside the Home Assistant webview. Its native launch, standby and pull-to-refresh UI are controlled by the app. Mobile web layout and reload are tested in browser automation. Physical iOS and Android devices have not been tested.

## Installation

### HACS custom repository, after the source is pushed and published

1. In HACS custom repositories, add the company-approved GitHub URL as **Integration**. The current checkout is `https://github.com/adosmart/ADO_Smart_Branding`; this existing repository is the confirmed target.
2. Download ADO Smart Branding and restart HA.
3. Settings → Devices & services → Add integration → **ADO Smart Branding**.
4. Open **ADO Smart Branding** in the sidebar as an administrator.

HACS cannot access private repositories. No repository visibility is changed by this project. Use manual installation for private distribution. Remote HACS download/update has not been exercised; consult the repository Releases page for publication status.

### Manual

Copy the entire `custom_components/ado_smart_branding` directory to `/config/custom_components/ado_smart_branding`, restart HA and add the integration. A release ZIP can be extracted into the HA configuration directory; avoid nested custom_components directories.

HA OS, Container and Green use the same custom integration layout. This integration relies on HA's Python and Pillow, without architecture-specific binaries or external services. ARM64, Green and HA OS have not been tested on actual hardware.

## Configuration and restoration

**Restore ADO Default Branding** under **More options** previews the defaults with the loading footer hidden. Select **Save settings** to apply.

Edit the draft and inspect the preview, then **Save settings**. An authenticated subscription updates online sessions automatically without restarting HA. **Cancel changes** reloads the latest server configuration. Concurrent edits are checked with revisions; stale saves are rejected.

Blank text or the individual restore button returns that field to HA's original display after saving. Removing an image restores its original resource; a missing dark logo falls back to the light logo. **Restore Home Assistant** asks for confirmation and immediately saves a full reset.

Images must be static PNG, JPEG or WebP, at most 2 MiB each, 4096 pixels per side and 8 million pixels total. The server fully decodes and re-encodes PNG, removing metadata. SVG, ICO, animation and malformed images are rejected. Convert ICO to PNG before uploading.

An already-open browser or Companion webview may cache its favicon; refresh if needed. First installation and code updates require a HA restart and browser refresh. Settings-only changes do not.

## Portable project branding

**Export saved package** downloads `ado-smart-branding.json`, containing only branding fields and uploaded images. It excludes account information, passwords, tokens, devices, entities, instance addresses and administrator page preferences. Do not use private images: sanitized brand image endpoints are publicly readable on the local HA instance.

On another instance, import the package, inspect the preview and save. Maximum package size is 15 MiB. Unknown fields, unsupported versions and unsafe images are rejected without changing saved branding. Export includes saved state, never the unsaved draft.

## Storage, updates and removal

Settings and images live in `/config/.storage/ado_smart_branding`, written atomically with HA Store. Normal code updates do not replace it, and restart restores the saved state. Include it in HA backups; do not edit it manually.

Remove the integration from Devices & services to restore online web clients and delete branding storage. Export first if needed. Then remove code through HACS. Offline or sleeping clients require a refresh. Disabling preserves stored settings. Core files and other integrations are untouched.

## Development and release

Use Python **3.14.2+** (tested: 3.14.10) and Node.js **24**:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.lock
npm ci
npm run build
ruff check custom_components tests scripts
python -m pytest -q
npm test
python scripts/package.py
```

Browser tests use `/usr/bin/chromium`, overridden by `CHROMIUM_PATH`. `frontend/compat.js` is the sole HA DOM adapter. The committed module is `custom_components/ado_smart_branding/frontend/branding.js`. See [research](docs/RESEARCH.md) and [validation](docs/VALIDATION.md).

CI runs Python and Chromium tests, verifies the committed bundle and builds the ZIP. Confirm the target repository and permissions before pushing or releasing. Manually dispatch **Prepare draft release** with a tag matching manifest.json; it creates a draft only. A responsible reviewer publishes it. Configure approvers on the GitHub `release` environment if desired. HACS installs the custom_components directory from source without a frontend build.

Local archive: `dist/ado-smart-branding-1.0.4.zip`. MIT licensed. [ha-custom-branding](https://github.com/DELACROZ/ha-custom-branding) was studied as a reference; this is an independent implementation.
