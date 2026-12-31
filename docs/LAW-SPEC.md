# LAW-SPEC: UK HMRC 2026–27 £100k Personal Allowance Taper & Childcare Cliff (`uk-100k-trap`)

## 1. Metadata & Effective Window
- **App Slug**: `uk-100k-trap`
- **Jurisdiction**: United Kingdom (UK — HM Revenue & Customs / HMRC — England/Wales/NI Rates)
- **Statute / Scheme**: Income Tax Act 2007 Sec. 35 (£12,570 Personal Allowance Taper £1 per £2 Over £100,000 to £125,140 -> 60% Effective Marginal Rate) & Childcare Payments Act 2014 (£100,000 Adjusted Net Income Cliff)
- **Active Law Window**: `2026-04-06` to `2027-04-05`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: GBP (£); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | HM Revenue & Customs (GOV.UK) | Income Tax Rates and Personal Allowances (2026–27: £12,570 PA, Taper £100,000–£125,140, 20%/40%/45% Bands) | https://www.gov.uk/income-tax-rates |
| S2 | HM Government (GOV.UK) | Free Childcare for Working Parents & Tax-Free Childcare (£100,000 Adjusted Net Income Cliff) | https://www.gov.uk/check-eligible-free-childcare-if-youre-working |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `adjustedNetIncomeGbp` | number | `>= 0` | `110000` | Individual Adjusted Net Income (after gross pension / Gift Aid deductions) in GBP. |

### 3.2 Core Statutory Constants (2026–27, S1, S2)
1. **Standard Personal Allowance**: **`£12,570`** (frozen through 2026–27).
2. **Taper Rule (`£100,000 < ANI <= £125,140`)**: Reduced by **`£1` per `£2`** above `£100,000` -> `£0` at **`£125,140`**.
3. **Effective Marginal Income Tax Rate**: **`60%`** between `£100,000` and `£125,140` (`40%` higher rate + `20%` PA clawback; `62%` with `2%` employee NI); reverts to **`45%`** above `£125,140`.
4. **Childcare Cliff Edge**: `adjustedNetIncomeGbp > 100000` immediately disqualifies working-parent 30-hour free childcare and Tax-Free Childcare.

### 3.3 Exact Calculation Algorithm
```text
paReduction = max(0, (adjustedNetIncomeGbp - 100000) / 2)
personalAllowanceGbp = round2(max(0, 12570 - paReduction))
childcareEligible = (adjustedNetIncomeGbp <= 100000)
pensionNeededToClearCliffGbp = round2(max(0, adjustedNetIncomeGbp - 100000))
marginalIncomeTaxRatePct = (adjustedNetIncomeGbp > 125140) ? 45 : ((adjustedNetIncomeGbp > 100000) ? 60 : 40)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (ANI £100,000 exact -> PA £12,570, childcare eligible, £0 pension needed)**: `adjustedNetIncomeGbp=100000, personalAllowanceGbp=12570, childcareEligible=true, pensionNeededToClearCliffGbp=0` (S1, S2).
2. **Case 2 (ANI £100,001 -> childcare cliff triggered false, PA £12,569.50)**: `adjustedNetIncomeGbp=100001, personalAllowanceGbp=12569.5, childcareEligible=false` (S2).
3. **Case 3 (ANI £110,000 -> PA reduced by £5,000 to £7,570; 60% marginal IT rate; £10k pension needed)**: `adjustedNetIncomeGbp=110000, personalAllowanceGbp=7570, marginalIncomeTaxRatePct=60, pensionNeededToClearCliffGbp=10000` (S1).
4. **Case 4 (ANI £125,140 -> PA £0, £25,140 pension needed to restore £100k)**: `adjustedNetIncomeGbp=125140, personalAllowanceGbp=0, pensionNeededToClearCliffGbp=25140` (S1).
5. **Case 5 (ANI £130,000 -> PA £0, marginal IT rate reverts to 45%)**: `adjustedNetIncomeGbp=130000, personalAllowanceGbp=0, marginalIncomeTaxRatePct=45` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified UK HMRC 2026-27 £12,570 Personal Allowance taper (£100,000-£125,140, 60% marginal trap) and £100,000 childcare cliff across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js 2026/27 HMRC £12,570 PA taper, £100k childcare cliff, 60%/45% marginal rates); upgraded to R0-VERIFIED. | S1, S2 |
