# ADO Smart Branding

[简体中文](README.md) · [English](README.en.md)

輕量、本地運作的 Home Assistant 企業品牌整合。預設品牌 **ADO Smart System**，Domain：`ado_smart_branding`。隨附已建置的前端，安裝時無須 Node.js 或自行編譯。

目前版本 **0.2.0**，最低 HA **2026.12**。已在 **Core 2026.12.1 / Frontend 20261125.5** 的 Linux x86-64 測試實例驗證。其他平台的測試狀態見 [驗證記錄](docs/VALIDATION.md)。

## 功能

- 側邊欄左上角品牌名稱及 Logo，分別上載淺色／深色 Logo，尺寸 16–40 像素。
- 獨立瀏覽器分頁標題及圖示。
- 新版自動產生的 `home` 總覽名稱、圖示及根頁工具列標題；保留自動產生方式。沒有 `home` 時才回退至舊 `lovelace`。不修改自訂儀表板、區域子頁面、面板資料或預設頁面選擇。
- 管理員專用圖形介面：即時草稿預覽、儲存、取消、逐項還原、還原 HA 原有品牌及 ADO 預設品牌。
- 本地圖片上載、更換、預覽及刪除；支援包含圖片的版本化 JSON 品牌設定套件匯入／匯出，無須編輯 YAML 或使用 www 目錄。
- 香港繁體中文、簡體中文、英文；預設跟隨 HA 使用者語言。頁面主題可跟隨 HA、淺色、深色或系統。
- 頁面語言及主題只儲存在目前瀏覽器、目前管理員帳戶下，不更改 HA 使用者設定。

載入頁及登入頁可分別選用 HA 原有樣式、透明 ADO 標誌或自訂圖片。載入頁底部可保留、隱藏或自訂，登入頁歡迎語亦可編輯。儲存後重新整理網頁查看效果。Companion 內部網頁使用相同機制，但 **iOS/Android 真機尚未驗證**；不能修改原生應用程式名稱及手機主畫面圖示。流動版側邊欄關閉時不顯示品牌，沿用 HA 原有版面。

## 安裝

### HACS 自訂儲存庫（程式碼推送及發佈後可用）

1. 在 HACS 自訂儲存庫新增公司確認的 GitHub 網址，類別選 **Integration**。目前檢出的是 `https://github.com/adosmart/ADO_Smart_Branding`，已確認使用此現有儲存庫。
2. 下載 ADO Smart Branding，重新啟動 HA。
3. 設定 → 裝置與服務 → 新增整合 → **ADO Smart Branding**。
4. 管理員開啟側邊欄的 **ADO Smart Branding**。

HACS 無法存取私人儲存庫。本項目不會更改公司儲存庫的可見性；私人分發請手動安裝。尚未實測遠端 HACS 下載／更新；發佈狀態以儲存庫 Releases 頁面為準。

### 手動安裝

把整個 `custom_components/ado_smart_branding` 目錄複製到 `/config/custom_components/ado_smart_branding`，重新啟動 HA，再新增整合。發佈 ZIP 可解壓縮至設定目錄，避免多層 custom_components 目錄。

HA OS、Container、Green 使用相同 custom integration 目錄結構，使用 HA 隨附的 Python 及 Pillow，不依賴外部服務或特定架構二進位檔。ARM64、Green、HA OS 尚未實機驗證。

## 設定及還原

在管理頁面編輯，查看即時預覽，再按 **儲存設定**。透過認證訂閱自動更新所有在線網頁，無須重新啟動 HA。**取消修改**重新載入伺服器最新設定。版本檢查會拒絕過期草稿，避免多位管理員互相覆寫。

文字留空或按單項 **還原原有設定**，儲存後恢復 HA 原有顯示。刪除圖片會還原原有資源；沒有深色 Logo 時使用淺色 Logo。**還原 Home Assistant 原有品牌**經確認後即時儲存完整還原結果；**使用 ADO 預設品牌**先修改草稿，儲存後生效。

圖片支援靜態 PNG、JPEG、WebP，每張最多 2 MiB、每邊最多 4096 像素、總共最多 800 萬像素。伺服器完整解碼及重新編碼 PNG，移除中繼資料。拒絕 SVG、ICO、動畫及損壞圖片；ICO 請先轉成 PNG。總覽圖示使用 `mdi:home` 等 `mdi:` 名稱。

瀏覽器或 Companion 網頁可能快取分頁圖示；如未更新，請重新整理。首次安裝或程式碼更新需重新啟動 HA 並重新整理網頁；單純儲存品牌設定無須重新啟動。

## 客戶項目匯入／匯出

**匯出已儲存設定**下載 `ado-smart-branding.json`，包含品牌欄位及已上載的圖片，不包含帳戶、密碼、令牌、裝置、實體、實例網址或管理頁面的個人偏好。品牌圖片由本地公開唯讀端點提供，請勿上載私密圖片。

在另一實例匯入套件，預覽後儲存。套件最多 15 MiB。未知欄位、不支援版本及不安全圖片會被拒絕，不更改已儲存設定。匯出不包含未儲存草稿。

## 儲存、更新及移除

所有設定和圖片以 HA Store 原子方式寫入 `/config/.storage/ado_smart_branding`，正常程式碼更新不會覆蓋，重新啟動 HA 後會還原。可納入 HA 備份，請勿手動編輯。

在裝置與服務刪除整合後，會盡可能還原在線網頁並清除品牌儲存；有需要請先匯出。之後才經 HACS 移除程式碼。離線或休眠網頁請重新整理。暫時停用不會清除設定。不修改核心檔案或其他整合。

## 開發及發佈

Python **3.14.2+**（目前測試 3.14.10）、Node.js **24**：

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

瀏覽器測試預設使用 `/usr/bin/chromium`，可透過 `CHROMIUM_PATH` 覆寫。`frontend/compat.js` 是唯一 HA DOM 相容層，已建置模組在 `custom_components/ado_smart_branding/frontend/branding.js`。詳見 [研究記錄](docs/RESEARCH.md) 及 [驗證記錄](docs/VALIDATION.md)。

GitHub Actions 執行 Python、Chromium 測試，檢查建置產物一致性並建立 ZIP。推送及正式發佈前先確認目標儲存庫和權限，再手動執行 **Prepare draft release**，標籤必須符合 manifest 版本；流程只建立草稿 Release，由負責人審核後發佈。建議為 GitHub `release` environment 設定審核人。HACS 從 custom_components 目錄安裝，客戶無須建置前端。

本地安裝包：`dist/ado-smart-branding-0.2.0.zip`。MIT 授權。參考研究來自 [ha-custom-branding](https://github.com/DELACROZ/ha-custom-branding)，本項目為獨立實作。
