# Changelog

## 1.0.9

- 保留靠左的頂欄，恢復主內容居中排列，改善窄螢幕顯示。

## 1.0.8 — 2026-12-30

- 管理頁靠左排列，統一卡片與行動版導覽，自動外觀優先跟隨 HA。

## 1.0.7 — 2026-12-10

- 載入頁及登入頁會按瀏覽器深淺外觀選擇內建的 ADO 分頁圖標，減少刷新時的顏色跳變。
## 1.0.6 — 2026-12-10

- 將內建 ADO 載入標誌直接放進初始 HTML，減少冷啟動與刷新時的標誌閃爍。
- 保留側邊欄現有的標誌節點，避免定期同步時重建圖片。
## 1.0.5 — 2026-12-09

- Apply the configured browser tab title to the login page before sign-in.

## 1.0.4 — 2026-12-09

- Leave the title field empty by default and show ADO Smart System as the tab fallback.
- Declare the PNG favicon in initial HTML and simplify the saved-message copy.

## 1.0.3 — 2026-12-09

- Order appearance options as System, Dark, then Light.

## 1.0.2 — 2026-12-09

- Restore the ADO defaults button. Applying the preset keeps the loading footer hidden.

## 1.0.1 — 2026-12-09

- Migrate the original loading footer to hidden when ADO branding is active. Keep custom text and preserve the stock footer after full Home Assistant restoration.
- Remove the ADO defaults button from the management panel.

## 1.0.0 — 2026-12-09

- Default to a hidden loading-screen footer for new installations and the ADO preset.
- Render loading footer options in the initial HTML and refresh the branding adapter immediately when a webview returns to the foreground.
- Simplify the manager appearance to Light, Dark and System, using Home Assistant's palette.
- Revise installation, configuration and Companion compatibility documentation.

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
