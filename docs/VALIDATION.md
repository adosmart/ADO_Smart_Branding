# Validation / 实际验证记录

Date: 2026-12-09 (Hong Kong). All user/device data in this report and screenshots is synthetic.

## Current-instance evidence

- Linux x86-64, Python 3.14.10, Node 24.22.3, HA Core **2026.12.1**, actual packaged HA Frontend **20261125.5**.
- Frontend built locally with esbuild; no runtime npm dependencies or CDN resources. Prebuilt bundle included.
- **21 pytest tests passed**: complete raster decoding, PNG/JPEG/WebP conversion, metadata stripping, animation/oversize/truncation rejection, strict settings and package allowlists, portable round trip, actual HA Store persistence/event notification, stale-write rejection, read/write permissions, safe image routing, inactive-image rejection and disk-failure preservation.
- **4 Chromium component/browser tests passed**: actual shadow DOM text/image/icon updates, safe text rendering, title changes on route updates, original favicon restoration, preserving panel metadata, preview/save/cancel/individual reset, Hong Kong language, account-scoped preferences, dark mode, 390 px responsive layout and absent-shell fallback. These tests use a small HA shell fixture; they are not substitutes for the live checks below.
- Python lint and JavaScript syntax checks passed. Production npm audit found zero dependencies/vulnerabilities (frontend has no runtime npm dependencies).

## GitHub CI evidence

[Run 48254391972](https://github.com/adosmart/ADO_Smart_Branding/actions/runs/48254391972) passed on Ubuntu 24.04: Python tests/lint, frontend syntax/build and committed-bundle comparison, browser fixture tests with **Chromium, Firefox and WebKit**, and package/artifact creation. The initial ubuntu-latest browser-install step failed; the supported Ubuntu baseline resolved it. This establishes engine coverage of the fixture suite, not Safari devices or live HA sessions in all engines.

## Actual running HA checks

Performed against a disposable HA instance, using real HTTP, authentication, WebSocket, config entries, HA Store and production frontend bundle:

1. Created synthetic owner and temporary ordinary-user accounts through HA's own APIs. Ordinary user can read branding but receives **403** for saving/exporting; anonymous configuration request receives **401**. Temporary permission-test users are removed on successful completion.
2. Added integration with the actual UI configuration-flow API; integration becomes active and provides an admin-only sidebar panel.
3. Saved names, logo size, `mdi:office-building` overview icon and three PNG resources. Verified public image response decodes as PNG, subscription receives the new settings, stale revision receives **409**, invalid SVG receives **400**, rejected save leaves revision/state unchanged and export has only allowed branding fields.
4. Logged in through the actual HA login screen using headless Chromium. Verified `document.title`, favicon URL, decoded sidebar logo dimensions and natural width, brand text, generated `home` sidebar name/icon and actual `hui-root` toolbar name. Confirmed the automatically generated dashboard still renders areas and all captured HA panel/system metadata is unchanged after navigation and saving.
5. Opened actual manager; switched immediately to Hong Kong Traditional Chinese and dark appearance; saved a new name/title and observed live effects. Checked mobile width **390 × 844** for overflow and captured screenshots. No page JavaScript errors occurred in this run.
6. Stopped the HA process and started it again, without the original skip-pip flag. Read the authenticated export after startup and compared **all settings and image bytes** with the pre-restart export; exact match, integration active.
7. Clicked actual full-restore button, accepted its confirmation and verified original HA sidebar name, no custom logo, stock favicon, original Overview sidebar label and HA browser title. No extra save was needed.
8. Imported the exported JSON through the actual file input, inspected preview, saved, downloaded a new export and compared its complete JSON with the original. Exact match.
9. Removed integration through HA's real config-entry API while the browser was open. Sidebar branding restored, `.storage/ado_smart_branding` removed. Re-added without restarting browser; default ADO branding applied via the live subscription.

Repeatable scripts (hard-coded to local disposable port 8123; never run against customers):

```sh
# Start only if the intended test HA is not already listening.
scripts/start_test_ha.sh
# In another terminal, after the HTTP server is responding:
ADO_DISPOSABLE_TEST=1 /workspace/ado-venv/bin/python scripts/prepare_test_instance.py
ADO_DISPOSABLE_TEST=1 /workspace/ado-venv/bin/python scripts/live_api.py
ADO_DISPOSABLE_TEST=1 node scripts/live_ui.mjs
ADO_DISPOSABLE_TEST=1 node scripts/live_lifecycle.mjs
```

The scripts create/reuse synthetic authentication outside the repository at `/workspace/ado-ha/test-auth.json`; never publish or print it. The live API test leaves a specific fixture consumed by live_ui. The lifecycle test deliberately deletes and re-adds only the disposable branding entry. Logs show HA's normal custom-integration warning and an unrelated unavailable turbojpeg acceleration library; no cameras or camera performance were validated.

## Screenshots from actual HA

- [Generated overview, stock strategy retained](images/generated-overview.png)
- [Hong Kong manager in dark mode](images/manager-hk-dark.png)

The blue square is a synthetic test logo, not a company logo design. Welcome text, layouts, login and loading screens remain HA-owned.

## Not verified locally

| Platform / operation | Status |
| --- | --- |
| Chrome / Edge branded vendor binaries | Chromium engine tested; vendor binaries not separately tested |
| Firefox and WebKit | Fixture suite passed in GitHub CI for both engines (run linked above). Local downloads remain blocked with HTTP 403 `Domain forbidden`; optional domain additions saved to environment draft. Actual HA sessions in these engines are not tested. |
| Safari on macOS / iOS | Not tested; WebKit automation alone would not certify actual Safari devices |
| iOS / Android Companion embedded webviews | Intended same authenticated web frontend; no device testing performed |
| HA OS, Green, Container packaging, ARM64 | Architecture-neutral integration layout, but no corresponding hardware/container installation tested |
| HA before 2026.12 / future versions | Unsupported / not tested; DOM adapter may require updates |
| Competing branding integrations / kiosk tools | Not tested; avoid multiple tools editing the same elements |
| Upgrade from a prior released ADO version | First release; process restart and unload/re-add tested, prior-version migration not applicable |
| Remote HACS install/update | Package/layout prepared; actual HACS download/update not yet exercised |

No report of "all platforms supported and tested" is implied. See repository CI and release pages for remote execution outcomes; local execution does not prove a GitHub workflow has run.

## 0.2.0 validation

Verified in Chromium on a disposable HA 2026.12.1 instance: ADO's sidebar label fits with its logo, the editor groups controls and previews by location, the real login page shows a transparent logo and a custom welcome message, standard sign-in succeeds, the real startup screen hides its footer, and HA's Marketplace image endpoint returns the bundled ADO PNG. The transient loading screen was held open by blocking the app's JavaScript in the screenshot session. Marketplace listing as seen by a remote client before installation was not verified.

## 1.0.0 mobile web and Companion boundary

On the disposable HA 2026.12.1 instance, Chromium with a 390 × 844 touch viewport verified sign-in, the four settings cards, three appearance choices, persistence after page reload, and applying a custom sidebar name. JavaScript-disabled dark and light sessions verified that refreshing the document loads the corresponding ADO logo and keeps the default hidden footer on the initial render. Physical Companion devices were not tested.

The [iOS Companion frontend](https://github.com/home-assistant/iOS/blob/fc2ccde/Sources/App/Frontend/WebView/HomeAssistantView/HomeAssistantView.swift) draws its pull-to-refresh indicator and standby overlay separately from the webview. The [Android launch activity](https://github.com/home-assistant/android/blob/4167a61/app/src/main/kotlin/io/homeassistant/companion/android/launch/LaunchActivity.kt) uses the native Android splash screen. Those native surfaces are controlled by the Companion apps. HA's frontend service worker can also serve a cached page when network navigation times out.
