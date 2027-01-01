# uk-100k-trap 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `uk-100k-trap` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓英國高薪家庭與上班族一眼看懂 £100,000–£125,140 的 60%+ 邊際稅率陷阱與 30 小時免費育兒補助懸崖，精算需要多少 Pension Salary Sacrifice（或 Relief at Source）才能把 Adjusted Net Income 壓回 £100,000 以下。

### 🏛️ 不可動憲法原則
- 屬於 **(A) 硬法規地區限定（`data-region="GB"`）** 產品，採用英國 HMRC 2026/27 實際規則（區分 England/Wales/NI 與 Scotland 級距）。
- 100% 本機離線運算，絕不上傳薪資或子女資訊；凡涉及稅制與補助資格試算，結果區與說明頁必須清楚標示免責聲明與年度常數來源。
- 嚴守無印良品式極簡工具美學（`TASTE.md`）：單一主視覺焦點與單一強調色 CTA、等寬數字防抖動、零廉價 emoji。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-26`：「Models the UK £100k-£125,140 60%+ marginal tax trap and 30h Free Childcare cliff, computing exact Pension Salary Sacrifice needed to restore Adjusted Net Income below £100k.」
- `2026-12-26`：「地區代碼（ISO 3166-1 alpha-2）：`GB`... 介面語系：僅提供目標地區英文（`en`，符合 GB 當地拼字與術語，例如 en-GB 英式英文），免硬翻 18 語 UI。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **為何用「可課稅額級距寬度」計算蘇格蘭與 rUK 所得稅**：HMRC 定義 Personal Allowance 退坡時，縮水掉的 £12,570 免稅額會把高所得段往下擠，等效於在 £100k–£125,140 間對每多賺 £1 加課 0.5× 邊際稅率（rUK 40%×1.5=60%，Scotland 45%×1.5=67.5%）。用 `(ANI - PA)` 搭配各區累計課稅上限（含 Relief at Source 延伸 20% 以上門檻）計算，兩邊差異可在驗收測試中精確吻合至 £0.01。
- **為何 Salary Sacrifice 與 Relief at Source 必須分開算**：Salary Sacrifice 直接降低合約總薪資，除了省所得稅外還多省 2%（£50,270 以上）或 8%（£12,570–£50,270）Employee NI；Relief at Source 則由實領扣款、退休金帳戶獲 HMRC 20% 退稅補齊，其餘靠 Self Assessment 退稅，但**不會省到 NI**。且若非薪資所得（如紅利/房租）超過 £100k，Salary Sacrifice 受限於合約薪資上限，溢出部分需改走個人退休金或 Gift Aid。
- **為何 `tools/directory-names.json` 不可含斜線 `/`**：共用庫 `directory-names.mjs` 禁止名稱內出現 `/` 或 `\` 等字元，故英國多語簡稱改用 `&` 或空格（如 `UK £100k Tax Trap & Childcare`）。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

- `2027-01-01`｜**同位取代為 `calculator-kit`（BigInt 精確便士單一引擎）**：2,500 組三方對拍抓出 25 筆舊版 JS IEEE-754 浮點 Bug（如蘇格蘭 £182,132 / 5.5% 提撥 / 5 孩，`target.adjustedNetIncome` 算出 `100000.00000000001` 誤判 `> 100000` 失格，錯失 £72,225/yr 育兒補助），已留永久反例 `UK-LEGACY-IEEE754-CLIFF-BUG-182132`；另全部數字欄位統一由 `validateInputs()` 嚴格攔截負值／空值／非法字元／超上限，徹底根除 `UK-100K-TRAP-P1-001`。
- `2027-01-01`｜**DAG 深度壓在 ≤32 的封閉恆等式技巧**：Relief at Source 稅帶擴張用 `tier_ewni(max(0, taxable - ext)) + min(taxable, ext) * 20%`（蘇格蘭另固定 Starter 19% 寬度 £3,967）搭配 `rateDenominator: 1` 統一最後 `HALF_UP` 除 `10000`，且用 `tgtTotalPension = max(base, gross - 100k)`、`tgtAni = min(curAni, 100k)` 消滅串聯深度，壓縮至 168 節點且零進位誤差。
- `2027-01-01`｜**前瞻邊際稅率口徑**：於恰好 `£50,270` 或 `£125,140` 等級距終點，所得稅採「下一鎊右導數」（40% / 45%，蘇格蘭 48%），NI 與舊 `calc.js` 保持一致；`curInTaperZone` 則涵蓋 `£100k < ANI <= £125,140` 區間。
- `2026-12-26`｜`version.js` 必須保持純淨 `const RELEASE = 'v001';`，`· Beta` 與 `by TaiOne` 分開放在 `index.html` 的 `<small id="version">` 旁同列呈現，以相容 `sw.js`、`public-directory.mjs` 與 `prepare-preview.mjs` 的嚴格正則解析。
- `2026-12-26`｜`site.js` 的 `canApplyUpdate()` 不可擋住 `dialog.open`，因為使用者正是在開啟「？」視窗點擊「檢查更新並安裝」；改為僅檢查目前焦點不在 `<input>` 上即可。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
