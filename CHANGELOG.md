# Changelog

## 1.0.1 — 2026-12-09

- Migrate the original loading footer to hidden when ADO branding is active. Keep custom text and preserve the stock footer after full Home Assistant restoration.
- Remove the ADO defaults button from the management panel.

## 1.0.0 — 2026-12-09

- Default to a hidden loading-screen footer for new installations and the ADO preset.
- Render loading footer options in the initial HTML and refresh the branding adapter immediately when a webview returns to the foreground.
- Simplify the manager appearance to Light, Dark and System, using Home Assistant's palette.
- Revise installation, configuration and Companion compatibility documentation.

## 0.3.1

- ADO Smart Connect 应用信息页与应用列表图标复用透明 ADO 标志，跟随 HA 深浅主题。
- 只处理 Connect 原生图标，限定在配置页面，支持切换主题和恢复原始状态。

## 0.3.0 — 2026-12-09

- Simplify the manager into four cards with a branded header and no jump menu.
- Use theme-aware ADO logo and favicon defaults; sidebar custom text takes precedence.
- Retire Overview branding, restoring Home Assistant's labels and icons.
- Deliver the branded loading logo in the first HTML response before JavaScript.

## 0.2.0 — 2026-12-09

- Group settings by display location with previews next to their controls.
- Align sidebar artwork and text and fit long names within the sidebar.
- Add transparent ADO and uploaded logos, loading footer controls, and a sign-in welcome message.
- Include light and dark Marketplace brand assets derived from ADO Smart Connect.

## 0.1.0 — 2026-12-09

- Initial independent local branding integration and administrator panel.
- Sidebar brand name, light/dark logo (16–40 px), browser title and PNG favicon.
- Display-only names/icons for `home` and legacy `lovelace` overview, preserving generated dashboards.
- Simplified Chinese, Hong Kong Traditional Chinese and English; per-account browser page appearance preferences.
- Atomic persisted settings and sanitized images; portable, versioned JSON branding packages.
- Live authenticated subscription, independent field restoration and full HA branding reset.
- Committed frontend bundle, security/browser tests, CI and manually dispatched draft release workflow.

Compatibility boundary: frontend 20261125.5 / Core 2026.12.1. See docs/VALIDATION.md for measured coverage and unverified platforms.
