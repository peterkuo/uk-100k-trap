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

## v003 `calculator-kit` 同位取代完成（2027-01-01）

- **架構換代**：已以 `calculator-kit`（`ENGINE_VERSION 1.1.0`）單一 BigInt 便士精確 DAG 引擎同位取代舊 `calc.js`（168 節點、深度 ≤32、自包含 `calc-kit.js` / `calc-descriptor.js` / `tools/calculator-kit/*` / `tools/oracles/index.json` / `tools/batch-profile.json` / `tools/batch-probes.mjs`），`calc.js` 轉為零重複公式薄轉接層。
- **保留既有未提交修補與賣點**：完整承接 `v003` 工作樹之 `R110 #moreApps` 作品目錄入口、`copyWithSelection`、`grid-template-columns: minmax(0, 1fr)`、手機 `--top-gap: 12px` 與 `UK-100K-TRAP-P1-001` 修復（升級為統一由 `validateInputs()` 嚴格攔截全部數字欄位負值／空值／非法字元／超上限／`pct > 100%`，錯誤時撤回衍生結果、停用 CTA 並保護 `localStorage` 不被覆寫）；另補 `data-region="GB"`（R130/R196）、情境按鈕 `aria-pressed` 選取態與 `At £100k — Threshold Met` 剛好達標文案。
- **抓出並修復舊版隱藏 Bug**：2,500 組三方對拍抓出 **25 筆** 舊版 JS IEEE-754 浮點誤差（目標 ANI 算出 `100000.00000000001`、`> 100000 === true`）誤殺整家育兒補助（最大如蘇格蘭 £182,132 / 5.5% / 5 孩誤失 £72,225），已列為永久回歸 Oracle `UK-LEGACY-IEEE754-CLIFF-BUG-182132`。
- **驗收全綠**：
  - `check-law-spec.mjs uk-100k-trap --require-r0-verified`：`R0-VERIFIED`
  - 三方對拍（舊引擎 × 新引擎 × 13 筆獨立 Oracle，共 2,500 組）：0 regression、0 bothWrong、0 trueUnresolved（1,918 逐便士完全一致、556 為 1p 進位順序改善、25 為舊浮點懸崖 Bug 修復）、10,000 條守恆恆等式 0 失敗
  - 突變測試 5/5 全數攔截、無效輸入撤回 13/13、過期稅年 `2027-04-06` 撤回、`uk-100k-trap.state.v1` 雙向升級＋回退演練通過
  - `node --test tools/verify.mjs`：22/22 PASS、`node tools/state-test.mjs`：PASS
  - `verify-calc-app.mjs uk-100k-trap --require-law-spec --smoke`：全綠（13 Oracles、8 R230 probes、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` 8/8 gates）
  - CDP 截圖（1280×800 / 390×844 / 844×390 / `offline.html` / A4 print）零水平溢位、互動測試（情境選取態／剛好達標／`-10` 撤回與保護／Reset／Help `#moreApps`／`#fragment`）全通過；評審團 2.1 自評 **94/100（0 P0 / 0 P1）**
- **備註**：`uk-100k-trap` 尚未 `audit.mjs enroll`，故無法自動 `audit.mjs submit` 投遞 IEEE-754 浮點懸崖案例；已於本交接與 `KNOWLEDGE.md` 留存完整證據，供共通規範視需要統一登錄立案。
- **下一步**：確認 GitHub Pages `v003` 上線後複驗；轉正式版（移除 `Beta`）前補齊 18 語系 UI 與 5 角色 Persona QA。
