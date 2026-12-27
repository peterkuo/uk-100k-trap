# uk-100k-trap 接手紀錄

## 施工前查核與適用條件

- 查核日期：2026-12-26。已閱讀 `webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`webapp-kit/languages.md`、`webapp-kit/publishing.md`、`webapp-kit/docs/TASTE.md` 與 `webapp-kit/design.md`、`legal.md`。
- **(A) 類硬地區限定 App**：地區代碼 **`GB`**（英國 Great Britain & Northern Ireland，公開清單應標記 `data-region="GB"`）。綁定 HMRC & Scottish Government 2026/27 所得稅級距、Employee Class 1 NI、Personal Allowance £12,570 退坡（£100,000–£125,140）、£60,000 退休金年度額度及 30h Free Childcare / Tax-Free Childcare £100,000 Adjusted Net Income 懸崖門檻。
- **Beta 標記與語系例外**：標記為 `v001 · Beta`。介面採 `en`（en-GB 英式英文與術語），公開清單 `tools/directory-names.json` 已備齊全 18 語系簡短名稱並註明 UK/英國。轉正式版（移除 `Beta`）前需補齊 18 語 UI 並通過 5 角色 Persona QA。
- **主要裝置與互動**：全裝置支援（行動裝置優先，桌面雙欄並排），單手大拇指可調薪資滑桿與快捷場景按鈕（`>= 44×44px`），支援分享情境連結（R053 `#` 片段參數，含摘要文字 + 連結）。不適用 Siri 捷徑與多份獨立安裝教學（無需保留多組帳號，且輸入含個資傾向不鼓勵將薪資寫入系統捷徑）。

## 預覽編號與 Beta 狀態

- 本輪預覽與首發版號：`v001`（畫面顯示 `v001 · Beta by TaiOne`，`version.js` 維持 `const RELEASE = 'v001';`）。
- 已執行 `node tools/prepare-preview.mjs` 產生同步的 `offline.html`。

## 歷史版本與正式站瀏覽統計

- 首版無舊版，`history/index.json` 為 `[]`。
- 正式站以 GoatCounter 統計 `/uk-100k-trap/` 線上頁面瀏覽，嚴格排除本機、離線檔、iframe 及所有網址參數與輸入數值。

## 共用測試清單與 GitHub 公開目錄

- `tools/directory-names.json` 已填齊 18 語系名稱並註明 UK / 英國（無 `/` 等違禁字元）。
- 已登記至共用測試清單 `webapp-kit/catalog.local`（`uk-100k-trap`）。
- 公開清單標記屬性：`data-region="GB"`（(A) 類硬地區限定），正式網址 `https://peterkuo.github.io/uk-100k-trap/`，Beta 標籤 `Beta`。
- 公關投遞箱：已透過 `publish-app.mjs uk-100k-trap --publish --queue` 投遞至 `directory_queue`（等待 `webApps` 公關批次 `flush`）。

## GitHub 儲存庫、Pages 與線上驗收狀態

- GitHub 儲存庫：`https://github.com/peterkuo/uk-100k-trap`（public，`main` 分支）
- GitHub Pages 來源：`main` / `/`（HTTPS 強制啟用）
- 正式網址：`https://peterkuo.github.io/uk-100k-trap/`
- 線上驗收：`PASS pages-smoke: https://peterkuo.github.io/uk-100k-trap/ (v001, index/version/offline 200)`、`verify.mjs` 20/20 PASS、`state-test.mjs` PASS、`stability-lint` 0 errors / 0 warns、`stability-smoke` 5/5 gates PASS、深層無頭 `elementFromPoint` Hit-Test 與 `file://offline.html` PASS。

## 本機預覽、測試與發布指令

```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/state-test.mjs
node tools/preview.mjs
```

共用庫自動化驗收：

```powershell
cd C:\projects\webApp\webapp-kit
node tools/stability-lint.mjs uk-100k-trap
node tools/stability-smoke.mjs uk-100k-trap
```

## 已知限制與下一步

- 目前僅內建 HMRC 2026/27 單一年度稅制常數，未自動換算前三年退休金結轉額度（carry-forward）、£260k 以上年度額度縮減（tapered annual allowance）或學生貸款還款（Plan 1/2/4/5/PGL），於免責聲明與介面提示中已明確告知。
- 待實際 iPhone Safari、iPad、Android Chrome 實機驗證鍵盤遮擋與加到主畫面啟動效果。
- 轉正式版前待辦：補齊 18 語系 UI 翻譯、通過 5 角色 Persona QA 畢業考並移除 `Beta` 標記。
- GitHub Actions：本機 `gh` OAuth 權杖僅含 `gist, read:org, repo` 權限（無 `workflow` scope），故首版未推送 `.github/workflows/verify.yml`；後續若需啟用 CI，可於授權 `workflow` scope 後補入。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
