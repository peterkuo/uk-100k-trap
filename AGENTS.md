# uk-100k-trap 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes uk-100k-trap`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- 預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置離線單檔，再跑 `node --test tools/verify.mjs`、`node tools/state-test.mjs` 及無頭煙霧測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。
- 明確同意 Git 與 GH 後才依共用流程存檔並發布。乾淨的 `main` 經由共用庫執行 `node tools/publish-app.mjs uk-100k-trap --publish --queue`（或 `--publish`），只核對並使用已預覽的版號，不再加一。

## 本專案特有需求與地區例外

- **地區類別與代碼**：依 `languages.md` 與 `publishing.md`，本專案屬於 **(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`GB`**（英國英國稅制與 30h 育兒補助門檻，公開清單需標記 `data-region="GB"`）。
- **Beta 期單語系例外**：目前為 `v001 · Beta` 試作階段，依授權與 `publishing.md` Beta 期條款，介面語系僅提供目標地區英式英文（`en` / en-GB 拼字與英國稅務術語），免硬翻 18 語 UI；公開清單用的 `tools/directory-names.json` 仍完整填寫 18 語系簡短名稱並註明英國（UK），轉正式版前再補齊全 18 語 UI。
- **免責聲明**：本工具涉及英國所得稅、National Insurance、退休金與育兒補助門檻試算，結果區與「？」說明頁須永久清楚標示「Local estimate only — not formal tax or legal advice.」及所依據的 HMRC / Scottish Government 2026/27 年度常數來源。
