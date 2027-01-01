'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "uk-100k-trap",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "GB",
    "jurisdiction": "GB-UK-rUK-and-Scotland",
    "taxYear": "2026/27",
    "effectiveFrom": "2026-04-06",
    "effectiveTo": "2027-04-05",
    "reviewDue": "2027-04-01",
    "authority": "HM Revenue & Customs (GOV.UK) & Scottish Government (mygov.scot)",
    "officialUrl": "https://www.gov.uk/income-tax-rates",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/London",
    "sources": [
      "Income Tax Act 2007 s.35 — HMRC 2026-27 Personal Allowance £12,570 tapered £1 per £2 above £100,000 to £0 at £125,140 (https://www.gov.uk/income-tax-rates)",
      "Scottish Income Tax 2026-27 rates & bands (19%/20%/21%/42%/45%/48%) (https://www.mygov.scot/scottish-income-tax)",
      "Class 1 Employee National Insurance 2026-27 (8% £12,570-£50,270, 2% >£50,270) (https://www.gov.uk/national-insurance-rates-letters)",
      "Childcare Payments Act 2014 — £100,000 Adjusted Net Income cliff for 30h Free Childcare & Tax-Free Childcare (https://www.gov.uk/check-eligible-free-childcare-if-youre-working)"
    ],
    "exclusions": [
      "Does not model pension carry-forward from prior 3 tax years, Tapered Annual Allowance (>£260k threshold income), Student Loan repayments, or Marriage Allowance.",
      "Local estimate only — not formal tax or legal advice."
    ],
    "assumptions": [
      "Individual non-savings, non-dividend earnings for the 2026/27 UK tax year (6 April 2026 – 5 April 2027).",
      "Relief at Source extends basic and higher rate bands by gross pension contribution while Starter (19%) width in Scotland stays £3,967."
    ]
  },
  "ruleSets": [
    {
      "id": "uk-hmrc-2026-27",
      "from": "2026-04-06",
      "toExclusive": "2027-04-06",
      "paramsRef": "uk2026_27"
    }
  ],
  "format": {
    "currency": "GBP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "region",
      "type": "enum",
      "options": [
        "ewni",
        "scotland"
      ],
      "default": "ewni",
      "privacy": "public",
      "required": true
    },
    {
      "id": "salary",
      "type": "money",
      "min": "0",
      "max": "200000000",
      "default": "115000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherIncome",
      "type": "money",
      "min": "0",
      "max": "200000000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pensionMode",
      "type": "enum",
      "options": [
        "pct",
        "amount"
      ],
      "default": "pct",
      "privacy": "public",
      "required": true
    },
    {
      "id": "pensionMethod",
      "type": "enum",
      "options": [
        "sacrifice",
        "relief"
      ],
      "default": "sacrifice",
      "privacy": "public",
      "required": true
    },
    {
      "id": "pensionValue",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "50000000",
      "default": "5",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "children",
      "type": "integer",
      "min": "0",
      "max": "6",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "childcarePerChild",
      "type": "money",
      "min": "0",
      "max": "3000000",
      "default": "6500",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "preset-105k-1child",
      "kind": "synthetic",
      "values": {
        "region": "ewni",
        "salary": "105000",
        "otherIncome": "0",
        "pensionMode": "pct",
        "pensionMethod": "sacrifice",
        "pensionValue": "0",
        "children": "1",
        "childcarePerChild": "6500"
      }
    },
    {
      "id": "preset-120k-2child",
      "kind": "synthetic",
      "values": {
        "region": "ewni",
        "salary": "120000",
        "otherIncome": "0",
        "pensionMode": "pct",
        "pensionMethod": "sacrifice",
        "pensionValue": "5",
        "children": "2",
        "childcarePerChild": "6500"
      }
    },
    {
      "id": "preset-135k-scotland",
      "kind": "synthetic",
      "values": {
        "region": "scotland",
        "salary": "135000",
        "otherIncome": "0",
        "pensionMode": "pct",
        "pensionMethod": "sacrifice",
        "pensionValue": "5",
        "children": "1",
        "childcarePerChild": "6500"
      }
    }
  ],
  "params": {
    "uk2026_27": {
      "maxSalary": "200000000",
      "maxOtherIncome": "200000000",
      "maxPensionPctCent": "10000",
      "maxPensionAmt": "50000000",
      "maxChildren": "6",
      "maxChildcarePerChild": "3000000",
      "personalAllowance": "1257000",
      "taperStart": "10000000",
      "taperEnd": "12514000",
      "taperWidth": "2514000",
      "annualAllowance": "6000000",
      "niPrimaryThreshold": "1257000",
      "niUpperEarningsLimit": "5027000",
      "reliefBasicRateBps": "2000",
      "reliefNetFactorBps": "8000",
      "rate19Bps": "1900",
      "rate20Bps": "2000",
      "ewniBasicUpTo": "3770000",
      "ewniHigherUpTo": "12514000",
      "scotStarterUpTo": "396700",
      "scotBasicUpTo": "1695600",
      "scotInterUpTo": "3109200",
      "scotHigherUpTo": "6243000",
      "scotAdvUpTo": "12514000",
      "ewniTiers": [
        {
          "upTo": "3770000",
          "rateNum": "2000"
        },
        {
          "upTo": "12514000",
          "rateNum": "4000"
        },
        {
          "upTo": null,
          "rateNum": "4500"
        }
      ],
      "scotAboveStarterTiers": [
        {
          "upTo": "1298900",
          "rateNum": "2000"
        },
        {
          "upTo": "2712500",
          "rateNum": "2100"
        },
        {
          "upTo": "5846300",
          "rateNum": "4200"
        },
        {
          "upTo": "12117300",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "4800"
        }
      ],
      "niTiers": [
        {
          "upTo": "3770000",
          "rateNum": "800"
        },
        {
          "upTo": null,
          "rateNum": "200"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "cSalary",
      "op": "round.clamp",
      "args": [
        "$in.salary"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": "$p.maxSalary"
    },
    {
      "id": "cOther",
      "op": "round.clamp",
      "args": [
        "$in.otherIncome"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": "$p.maxOtherIncome"
    },
    {
      "id": "cChildren",
      "op": "round.clamp",
      "args": [
        "$in.children"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxChildren"
    },
    {
      "id": "cChildVal",
      "op": "round.clamp",
      "args": [
        "$in.childcarePerChild"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": "$p.maxChildcarePerChild"
    },
    {
      "id": "isScotland",
      "op": "logic.eq",
      "args": [
        "$in.region",
        {
          "literal": "scotland"
        }
      ]
    },
    {
      "id": "isPensionPct",
      "op": "logic.eq",
      "args": [
        "$in.pensionMode",
        {
          "literal": "pct"
        }
      ]
    },
    {
      "id": "isSacrifice",
      "op": "logic.eq",
      "args": [
        "$in.pensionMethod",
        {
          "literal": "sacrifice"
        }
      ]
    },
    {
      "id": "pensionMax",
      "op": "logic.if",
      "args": [
        "$n.isPensionPct",
        "$p.maxPensionPctCent",
        "$p.maxPensionAmt"
      ]
    },
    {
      "id": "cPensionVal",
      "op": "round.clamp",
      "args": [
        "$in.pensionValue"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": "$n.pensionMax"
    },
    {
      "id": "totalGross",
      "op": "math.add",
      "args": [
        "$n.cSalary",
        "$n.cOther"
      ]
    },
    {
      "id": "childcareTotal",
      "op": "math.mul",
      "args": [
        "$n.cChildren",
        "$n.cChildVal"
      ]
    },
    {
      "id": "hasChildren",
      "op": "logic.gt",
      "args": [
        "$n.cChildren",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "basePctGross",
      "op": "math.mulDivRound",
      "args": [
        "$n.cSalary",
        "$n.cPensionVal",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawBasePension",
      "op": "logic.if",
      "args": [
        "$n.isPensionPct",
        "$n.basePctGross",
        "$n.cPensionVal"
      ]
    },
    {
      "id": "baseCapLimit",
      "op": "logic.if",
      "args": [
        "$n.isSacrifice",
        "$n.cSalary",
        "$n.totalGross"
      ]
    },
    {
      "id": "curTotalPension",
      "op": "math.min",
      "args": [
        "$n.rawBasePension",
        "$n.baseCapLimit"
      ]
    },
    {
      "id": "curSacrifice",
      "op": "logic.if",
      "args": [
        "$n.isSacrifice",
        "$n.curTotalPension",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "curRelief",
      "op": "logic.if",
      "args": [
        "$n.isSacrifice",
        {
          "minor": "0"
        },
        "$n.curTotalPension"
      ]
    },
    {
      "id": "curAni",
      "op": "math.sub",
      "args": [
        "$n.totalGross",
        "$n.curTotalPension"
      ]
    },
    {
      "id": "grossOver100kPre",
      "op": "math.sub",
      "args": [
        "$n.totalGross",
        "$p.taperStart"
      ]
    },
    {
      "id": "grossOver100k",
      "op": "round.clamp",
      "args": [
        "$n.grossOver100kPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtTotalPension",
      "op": "math.max",
      "args": [
        "$n.curTotalPension",
        "$n.grossOver100k"
      ]
    },
    {
      "id": "tgtSacCap",
      "op": "math.min",
      "args": [
        "$n.cSalary",
        "$n.tgtTotalPension"
      ]
    },
    {
      "id": "targetSacInput",
      "op": "logic.if",
      "args": [
        "$n.isSacrifice",
        "$n.tgtSacCap",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "targetRelInput",
      "op": "math.sub",
      "args": [
        "$n.tgtTotalPension",
        "$n.targetSacInput"
      ]
    },
    {
      "id": "tgtAni",
      "op": "math.min",
      "args": [
        "$n.curAni",
        "$p.taperStart"
      ]
    },
    {
      "id": "excessOver100k",
      "op": "math.sub",
      "args": [
        "$n.tgtTotalPension",
        "$n.curTotalPension"
      ]
    },
    {
      "id": "recNeeded",
      "op": "logic.gt",
      "args": [
        "$n.excessOver100k",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "extraSacrifice",
      "op": "math.sub",
      "args": [
        "$n.targetSacInput",
        "$n.curSacrifice"
      ]
    },
    {
      "id": "extraReliefGross",
      "op": "math.sub",
      "args": [
        "$n.targetRelInput",
        "$n.curRelief"
      ]
    },
    {
      "id": "extraGross",
      "op": "math.add",
      "args": [
        "$n.extraSacrifice",
        "$n.extraReliefGross"
      ]
    },
    {
      "id": "capWarning",
      "op": "logic.gt",
      "args": [
        "$n.extraReliefGross",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "capWarningSacOnly",
      "op": "logic.and",
      "args": [
        "$n.isSacrifice",
        "$n.capWarning"
      ]
    },
    {
      "id": "extraReliefNetCash",
      "op": "math.mulDivRound",
      "args": [
        "$n.extraReliefGross",
        "$p.reliefNetFactorBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "extraPensionNetOutlay",
      "op": "math.add",
      "args": [
        "$n.extraSacrifice",
        "$n.extraReliefNetCash"
      ]
    },
    {
      "id": "extraMonthlyGross",
      "op": "math.divRound",
      "args": [
        "$n.extraGross",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "curPostSac",
      "op": "math.sub",
      "args": [
        "$n.cSalary",
        "$n.curSacrifice"
      ]
    },
    {
      "id": "curNonSacEarn",
      "op": "math.sub",
      "args": [
        "$n.totalGross",
        "$n.curSacrifice"
      ]
    },
    {
      "id": "curRelNet",
      "op": "math.mulDivRound",
      "args": [
        "$n.curRelief",
        "$p.reliefNetFactorBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "curBasicAtSource",
      "op": "math.mulDivRound",
      "args": [
        "$n.curRelief",
        "$p.reliefBasicRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "curPaExcessPre",
      "op": "math.sub",
      "args": [
        "$n.curAni",
        "$p.taperStart"
      ]
    },
    {
      "id": "curPaExcess",
      "op": "round.clamp",
      "args": [
        "$n.curPaExcessPre"
      ],
      "clampMin": {
        "minor": "0"
      },
      "clampMax": "$p.taperWidth"
    },
    {
      "id": "curPaRed",
      "op": "math.divRound",
      "args": [
        "$n.curPaExcess",
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "curPa",
      "op": "math.sub",
      "args": [
        "$p.personalAllowance",
        "$n.curPaRed"
      ]
    },
    {
      "id": "curTaxablePre",
      "op": "math.sub",
      "args": [
        "$n.curNonSacEarn",
        "$n.curPa"
      ]
    },
    {
      "id": "curTaxable",
      "op": "round.clamp",
      "args": [
        "$n.curTaxablePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curEBasePre",
      "op": "math.sub",
      "args": [
        "$n.curTaxable",
        "$n.curRelief"
      ]
    },
    {
      "id": "curEBase",
      "op": "round.clamp",
      "args": [
        "$n.curEBasePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curEExt",
      "op": "math.min",
      "args": [
        "$n.curTaxable",
        "$n.curRelief"
      ]
    },
    {
      "id": "curEExtNum",
      "op": "math.mul",
      "args": [
        "$n.curEExt",
        "$p.rate20Bps"
      ]
    },
    {
      "id": "curETierNum",
      "op": "tier.progressive",
      "args": [
        "$n.curEBase",
        "$p.ewniTiers"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "curENum",
      "op": "math.add",
      "args": [
        "$n.curETierNum",
        "$n.curEExtNum"
      ]
    },
    {
      "id": "curSStart",
      "op": "math.min",
      "args": [
        "$n.curTaxable",
        "$p.scotStarterUpTo"
      ]
    },
    {
      "id": "curSStartNum",
      "op": "math.mul",
      "args": [
        "$n.curSStart",
        "$p.rate19Bps"
      ]
    },
    {
      "id": "curSAftPre",
      "op": "math.sub",
      "args": [
        "$n.curTaxable",
        "$p.scotStarterUpTo"
      ]
    },
    {
      "id": "curSAft",
      "op": "round.clamp",
      "args": [
        "$n.curSAftPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curSExt",
      "op": "math.min",
      "args": [
        "$n.curSAft",
        "$n.curRelief"
      ]
    },
    {
      "id": "curSExtNum",
      "op": "math.mul",
      "args": [
        "$n.curSExt",
        "$p.rate20Bps"
      ]
    },
    {
      "id": "curSRestPre",
      "op": "math.sub",
      "args": [
        "$n.curSAft",
        "$n.curRelief"
      ]
    },
    {
      "id": "curSRest",
      "op": "round.clamp",
      "args": [
        "$n.curSRestPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curSTierNum",
      "op": "tier.progressive",
      "args": [
        "$n.curSRest",
        "$p.scotAboveStarterTiers"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "curSHeadNum",
      "op": "math.add",
      "args": [
        "$n.curSStartNum",
        "$n.curSExtNum"
      ]
    },
    {
      "id": "curSNum",
      "op": "math.add",
      "args": [
        "$n.curSHeadNum",
        "$n.curSTierNum"
      ]
    },
    {
      "id": "curTaxNum",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.curSNum",
        "$n.curENum"
      ]
    },
    {
      "id": "curSaTax",
      "op": "math.divRound",
      "args": [
        "$n.curTaxNum",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "curItPre",
      "op": "math.sub",
      "args": [
        "$n.curSaTax",
        "$n.curBasicAtSource"
      ]
    },
    {
      "id": "curIt",
      "op": "round.clamp",
      "args": [
        "$n.curItPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curNiBasePre",
      "op": "math.sub",
      "args": [
        "$n.curPostSac",
        "$p.niPrimaryThreshold"
      ]
    },
    {
      "id": "curNiBase",
      "op": "round.clamp",
      "args": [
        "$n.curNiBasePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curNi",
      "op": "tier.progressive",
      "args": [
        "$n.curNiBase",
        "$p.niTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "curDed1",
      "op": "math.add",
      "args": [
        "$n.curSaTax",
        "$n.curNi"
      ]
    },
    {
      "id": "curDedAll",
      "op": "math.add",
      "args": [
        "$n.curDed1",
        "$n.curRelNet"
      ]
    },
    {
      "id": "curTakeHomePre",
      "op": "math.sub",
      "args": [
        "$n.curNonSacEarn",
        "$n.curDedAll"
      ]
    },
    {
      "id": "curTakeHome",
      "op": "round.clamp",
      "args": [
        "$n.curTakeHomePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curAniWithin100k",
      "op": "logic.lte",
      "args": [
        "$n.curAni",
        "$p.taperStart"
      ]
    },
    {
      "id": "curChildcareElig",
      "op": "logic.and",
      "args": [
        "$n.hasChildren",
        "$n.curAniWithin100k"
      ]
    },
    {
      "id": "curChildcareKept",
      "op": "logic.if",
      "args": [
        "$n.curChildcareElig",
        "$n.childcareTotal",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "curChildcareLost",
      "op": "math.sub",
      "args": [
        "$n.childcareTotal",
        "$n.curChildcareKept"
      ]
    },
    {
      "id": "curNetCash",
      "op": "math.add",
      "args": [
        "$n.curTakeHome",
        "$n.curChildcareKept"
      ]
    },
    {
      "id": "curTotalWealth",
      "op": "math.add",
      "args": [
        "$n.curNetCash",
        "$n.curTotalPension"
      ]
    },
    {
      "id": "curExceedsAa",
      "op": "logic.gt",
      "args": [
        "$n.curTotalPension",
        "$p.annualAllowance"
      ]
    },
    {
      "id": "curAniOver100k",
      "op": "logic.gt",
      "args": [
        "$n.curAni",
        "$p.taperStart"
      ]
    },
    {
      "id": "curAniLteEnd",
      "op": "logic.lte",
      "args": [
        "$n.curAni",
        "$p.taperEnd"
      ]
    },
    {
      "id": "curInTaperZone",
      "op": "logic.and",
      "args": [
        "$n.curAniOver100k",
        "$n.curAniLteEnd"
      ]
    },
    {
      "id": "curAboveTaperZone",
      "op": "logic.gt",
      "args": [
        "$n.curAni",
        "$p.taperEnd"
      ]
    },
    {
      "id": "curTaxableAniPre",
      "op": "math.sub",
      "args": [
        "$n.curAni",
        "$n.curPa"
      ]
    },
    {
      "id": "curTaxableAni",
      "op": "round.clamp",
      "args": [
        "$n.curTaxableAniPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "curAniAbovePa",
      "op": "logic.gt",
      "args": [
        "$n.curAni",
        "$n.curPa"
      ]
    },
    {
      "id": "ewniLtBasic",
      "op": "logic.lt",
      "args": [
        "$n.curTaxableAni",
        "$p.ewniBasicUpTo"
      ]
    },
    {
      "id": "ewniLtHigher",
      "op": "logic.lt",
      "args": [
        "$n.curTaxableAni",
        "$p.ewniHigherUpTo"
      ]
    },
    {
      "id": "ewniBandHi",
      "op": "logic.if",
      "args": [
        "$n.ewniLtHigher",
        {
          "int": "400"
        },
        {
          "int": "450"
        }
      ]
    },
    {
      "id": "ewniBandRate",
      "op": "logic.if",
      "args": [
        "$n.ewniLtBasic",
        {
          "int": "200"
        },
        "$n.ewniBandHi"
      ]
    },
    {
      "id": "sLt1",
      "op": "logic.lt",
      "args": [
        "$n.curTaxableAni",
        "$p.scotStarterUpTo"
      ]
    },
    {
      "id": "sLt2",
      "op": "logic.lt",
      "args": [
        "$n.curTaxableAni",
        "$p.scotBasicUpTo"
      ]
    },
    {
      "id": "sLt3",
      "op": "logic.lt",
      "args": [
        "$n.curTaxableAni",
        "$p.scotInterUpTo"
      ]
    },
    {
      "id": "sLt4",
      "op": "logic.lt",
      "args": [
        "$n.curTaxableAni",
        "$p.scotHigherUpTo"
      ]
    },
    {
      "id": "sLt5",
      "op": "logic.lt",
      "args": [
        "$n.curTaxableAni",
        "$p.scotAdvUpTo"
      ]
    },
    {
      "id": "sR56",
      "op": "logic.if",
      "args": [
        "$n.sLt5",
        {
          "int": "450"
        },
        {
          "int": "480"
        }
      ]
    },
    {
      "id": "sR46",
      "op": "logic.if",
      "args": [
        "$n.sLt4",
        {
          "int": "420"
        },
        "$n.sR56"
      ]
    },
    {
      "id": "sR36",
      "op": "logic.if",
      "args": [
        "$n.sLt3",
        {
          "int": "210"
        },
        "$n.sR46"
      ]
    },
    {
      "id": "sR26",
      "op": "logic.if",
      "args": [
        "$n.sLt2",
        {
          "int": "200"
        },
        "$n.sR36"
      ]
    },
    {
      "id": "scotBandRate",
      "op": "logic.if",
      "args": [
        "$n.sLt1",
        {
          "int": "190"
        },
        "$n.sR26"
      ]
    },
    {
      "id": "rawRegionItRate",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.scotBandRate",
        "$n.ewniBandRate"
      ]
    },
    {
      "id": "baseItMarginalTenths",
      "op": "logic.if",
      "args": [
        "$n.curAniAbovePa",
        "$n.rawRegionItRate",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "curAniLtTaperEnd",
      "op": "logic.lt",
      "args": [
        "$n.curAni",
        "$p.taperEnd"
      ]
    },
    {
      "id": "curInStrictTaper",
      "op": "logic.and",
      "args": [
        "$n.curAniOver100k",
        "$n.curAniLtTaperEnd"
      ]
    },
    {
      "id": "taperItMarginalTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseItMarginalTenths",
        {
          "int": "3"
        },
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "marginalItTenths",
      "op": "logic.if",
      "args": [
        "$n.curInStrictTaper",
        "$n.taperItMarginalTenths",
        "$n.baseItMarginalTenths"
      ]
    },
    {
      "id": "niGtUel",
      "op": "logic.gt",
      "args": [
        "$n.curPostSac",
        "$p.niUpperEarningsLimit"
      ]
    },
    {
      "id": "niGtPt",
      "op": "logic.gt",
      "args": [
        "$n.curPostSac",
        "$p.niPrimaryThreshold"
      ]
    },
    {
      "id": "niLowerRateTenths",
      "op": "logic.if",
      "args": [
        "$n.niGtPt",
        {
          "int": "80"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "marginalNiTenths",
      "op": "logic.if",
      "args": [
        "$n.niGtUel",
        {
          "int": "20"
        },
        "$n.niLowerRateTenths"
      ]
    },
    {
      "id": "marginalCombinedTenths",
      "op": "math.add",
      "args": [
        "$n.marginalItTenths",
        "$n.marginalNiTenths"
      ]
    },
    {
      "id": "tgtPostSac",
      "op": "math.sub",
      "args": [
        "$n.cSalary",
        "$n.targetSacInput"
      ]
    },
    {
      "id": "tgtNonSacEarn",
      "op": "math.sub",
      "args": [
        "$n.totalGross",
        "$n.targetSacInput"
      ]
    },
    {
      "id": "tgtRelNet",
      "op": "math.mulDivRound",
      "args": [
        "$n.targetRelInput",
        "$p.reliefNetFactorBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tgtBasicAtSource",
      "op": "math.mulDivRound",
      "args": [
        "$n.targetRelInput",
        "$p.reliefBasicRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tgtPaExcessPre",
      "op": "math.sub",
      "args": [
        "$n.tgtAni",
        "$p.taperStart"
      ]
    },
    {
      "id": "tgtPaExcess",
      "op": "round.clamp",
      "args": [
        "$n.tgtPaExcessPre"
      ],
      "clampMin": {
        "minor": "0"
      },
      "clampMax": "$p.taperWidth"
    },
    {
      "id": "tgtPaRed",
      "op": "math.divRound",
      "args": [
        "$n.tgtPaExcess",
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tgtPa",
      "op": "math.sub",
      "args": [
        "$p.personalAllowance",
        "$n.tgtPaRed"
      ]
    },
    {
      "id": "tgtTaxablePre",
      "op": "math.sub",
      "args": [
        "$n.tgtNonSacEarn",
        "$n.tgtPa"
      ]
    },
    {
      "id": "tgtTaxable",
      "op": "round.clamp",
      "args": [
        "$n.tgtTaxablePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtEBasePre",
      "op": "math.sub",
      "args": [
        "$n.tgtTaxable",
        "$n.targetRelInput"
      ]
    },
    {
      "id": "tgtEBase",
      "op": "round.clamp",
      "args": [
        "$n.tgtEBasePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtEExt",
      "op": "math.min",
      "args": [
        "$n.tgtTaxable",
        "$n.targetRelInput"
      ]
    },
    {
      "id": "tgtEExtNum",
      "op": "math.mul",
      "args": [
        "$n.tgtEExt",
        "$p.rate20Bps"
      ]
    },
    {
      "id": "tgtETierNum",
      "op": "tier.progressive",
      "args": [
        "$n.tgtEBase",
        "$p.ewniTiers"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "tgtENum",
      "op": "math.add",
      "args": [
        "$n.tgtETierNum",
        "$n.tgtEExtNum"
      ]
    },
    {
      "id": "tgtSStart",
      "op": "math.min",
      "args": [
        "$n.tgtTaxable",
        "$p.scotStarterUpTo"
      ]
    },
    {
      "id": "tgtSStartNum",
      "op": "math.mul",
      "args": [
        "$n.tgtSStart",
        "$p.rate19Bps"
      ]
    },
    {
      "id": "tgtSAftPre",
      "op": "math.sub",
      "args": [
        "$n.tgtTaxable",
        "$p.scotStarterUpTo"
      ]
    },
    {
      "id": "tgtSAft",
      "op": "round.clamp",
      "args": [
        "$n.tgtSAftPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtSExt",
      "op": "math.min",
      "args": [
        "$n.tgtSAft",
        "$n.targetRelInput"
      ]
    },
    {
      "id": "tgtSExtNum",
      "op": "math.mul",
      "args": [
        "$n.tgtSExt",
        "$p.rate20Bps"
      ]
    },
    {
      "id": "tgtSRestPre",
      "op": "math.sub",
      "args": [
        "$n.tgtSAft",
        "$n.targetRelInput"
      ]
    },
    {
      "id": "tgtSRest",
      "op": "round.clamp",
      "args": [
        "$n.tgtSRestPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtSTierNum",
      "op": "tier.progressive",
      "args": [
        "$n.tgtSRest",
        "$p.scotAboveStarterTiers"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "tgtSHeadNum",
      "op": "math.add",
      "args": [
        "$n.tgtSStartNum",
        "$n.tgtSExtNum"
      ]
    },
    {
      "id": "tgtSNum",
      "op": "math.add",
      "args": [
        "$n.tgtSHeadNum",
        "$n.tgtSTierNum"
      ]
    },
    {
      "id": "tgtTaxNum",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.tgtSNum",
        "$n.tgtENum"
      ]
    },
    {
      "id": "tgtSaTax",
      "op": "math.divRound",
      "args": [
        "$n.tgtTaxNum",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tgtItPre",
      "op": "math.sub",
      "args": [
        "$n.tgtSaTax",
        "$n.tgtBasicAtSource"
      ]
    },
    {
      "id": "tgtIt",
      "op": "round.clamp",
      "args": [
        "$n.tgtItPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtNiBasePre",
      "op": "math.sub",
      "args": [
        "$n.tgtPostSac",
        "$p.niPrimaryThreshold"
      ]
    },
    {
      "id": "tgtNiBase",
      "op": "round.clamp",
      "args": [
        "$n.tgtNiBasePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtNi",
      "op": "tier.progressive",
      "args": [
        "$n.tgtNiBase",
        "$p.niTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "tgtDed1",
      "op": "math.add",
      "args": [
        "$n.tgtSaTax",
        "$n.tgtNi"
      ]
    },
    {
      "id": "tgtDedAll",
      "op": "math.add",
      "args": [
        "$n.tgtDed1",
        "$n.tgtRelNet"
      ]
    },
    {
      "id": "tgtTakeHomePre",
      "op": "math.sub",
      "args": [
        "$n.tgtNonSacEarn",
        "$n.tgtDedAll"
      ]
    },
    {
      "id": "tgtTakeHome",
      "op": "round.clamp",
      "args": [
        "$n.tgtTakeHomePre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "tgtAniWithin100k",
      "op": "logic.lte",
      "args": [
        "$n.tgtAni",
        "$p.taperStart"
      ]
    },
    {
      "id": "tgtChildcareElig",
      "op": "logic.and",
      "args": [
        "$n.hasChildren",
        "$n.tgtAniWithin100k"
      ]
    },
    {
      "id": "tgtChildcareKept",
      "op": "logic.if",
      "args": [
        "$n.tgtChildcareElig",
        "$n.childcareTotal",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "tgtChildcareLost",
      "op": "math.sub",
      "args": [
        "$n.childcareTotal",
        "$n.tgtChildcareKept"
      ]
    },
    {
      "id": "tgtNetCash",
      "op": "math.add",
      "args": [
        "$n.tgtTakeHome",
        "$n.tgtChildcareKept"
      ]
    },
    {
      "id": "tgtTotalWealth",
      "op": "math.add",
      "args": [
        "$n.tgtNetCash",
        "$n.tgtTotalPension"
      ]
    },
    {
      "id": "tgtExceedsAa",
      "op": "logic.gt",
      "args": [
        "$n.tgtTotalPension",
        "$p.annualAllowance"
      ]
    },
    {
      "id": "taxSavedPre",
      "op": "math.sub",
      "args": [
        "$n.curIt",
        "$n.tgtIt"
      ]
    },
    {
      "id": "taxSaved",
      "op": "round.clamp",
      "args": [
        "$n.taxSavedPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "niSavedPre",
      "op": "math.sub",
      "args": [
        "$n.curNi",
        "$n.tgtNi"
      ]
    },
    {
      "id": "niSaved",
      "op": "round.clamp",
      "args": [
        "$n.niSavedPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "childcareRestoredPre",
      "op": "math.sub",
      "args": [
        "$n.tgtChildcareKept",
        "$n.curChildcareKept"
      ]
    },
    {
      "id": "childcareRestored",
      "op": "round.clamp",
      "args": [
        "$n.childcareRestoredPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "takeHomeDropPre",
      "op": "math.sub",
      "args": [
        "$n.curTakeHome",
        "$n.tgtTakeHome"
      ]
    },
    {
      "id": "takeHomeDrop",
      "op": "round.clamp",
      "args": [
        "$n.takeHomeDropPre"
      ],
      "clampMin": {
        "minor": "0"
      }
    },
    {
      "id": "netCashGainWithChildcare",
      "op": "math.sub",
      "args": [
        "$n.tgtNetCash",
        "$n.curNetCash"
      ]
    },
    {
      "id": "totalWealthGain",
      "op": "math.sub",
      "args": [
        "$n.tgtTotalWealth",
        "$n.curTotalWealth"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalGrossIncome",
      "ref": "$n.totalGross",
      "type": "money"
    },
    {
      "id": "curPostSacrificeSalary",
      "ref": "$n.curPostSac",
      "type": "money"
    },
    {
      "id": "curSacrificeGross",
      "ref": "$n.curSacrifice",
      "type": "money"
    },
    {
      "id": "curReliefGross",
      "ref": "$n.curRelief",
      "type": "money"
    },
    {
      "id": "curReliefNetPaid",
      "ref": "$n.curRelNet",
      "type": "money"
    },
    {
      "id": "curTotalPensionGross",
      "ref": "$n.curTotalPension",
      "type": "money"
    },
    {
      "id": "curAdjustedNetIncome",
      "ref": "$n.curAni",
      "type": "money"
    },
    {
      "id": "curPersonalAllowance",
      "ref": "$n.curPa",
      "type": "money"
    },
    {
      "id": "curIncomeTax",
      "ref": "$n.curIt",
      "type": "money"
    },
    {
      "id": "curSaTax",
      "ref": "$n.curSaTax",
      "type": "money"
    },
    {
      "id": "curNi",
      "ref": "$n.curNi",
      "type": "money"
    },
    {
      "id": "curTakeHome",
      "ref": "$n.curTakeHome",
      "type": "money"
    },
    {
      "id": "childcareTotalValue",
      "ref": "$n.childcareTotal",
      "type": "money"
    },
    {
      "id": "curAniWithin100k",
      "ref": "$n.curAniWithin100k",
      "type": "boolean"
    },
    {
      "id": "curChildcareEligible",
      "ref": "$n.curChildcareElig",
      "type": "boolean"
    },
    {
      "id": "curChildcareKept",
      "ref": "$n.curChildcareKept",
      "type": "money"
    },
    {
      "id": "curChildcareLost",
      "ref": "$n.curChildcareLost",
      "type": "money"
    },
    {
      "id": "curNetCashWithChildcare",
      "ref": "$n.curNetCash",
      "type": "money"
    },
    {
      "id": "curTotalWealth",
      "ref": "$n.curTotalWealth",
      "type": "money"
    },
    {
      "id": "curInTaperZone",
      "ref": "$n.curInTaperZone",
      "type": "boolean"
    },
    {
      "id": "curAboveTaperZone",
      "ref": "$n.curAboveTaperZone",
      "type": "boolean"
    },
    {
      "id": "curExceedsAnnualAllowance",
      "ref": "$n.curExceedsAa",
      "type": "boolean"
    },
    {
      "id": "marginalIncomeTaxTenths",
      "ref": "$n.marginalItTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "marginalNiTenths",
      "ref": "$n.marginalNiTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "marginalCombinedTenths",
      "ref": "$n.marginalCombinedTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "marginalInStrictTaper",
      "ref": "$n.curInStrictTaper",
      "type": "boolean"
    },
    {
      "id": "tgtPostSacrificeSalary",
      "ref": "$n.tgtPostSac",
      "type": "money"
    },
    {
      "id": "tgtSacrificeGross",
      "ref": "$n.targetSacInput",
      "type": "money"
    },
    {
      "id": "tgtReliefGross",
      "ref": "$n.targetRelInput",
      "type": "money"
    },
    {
      "id": "tgtReliefNetPaid",
      "ref": "$n.tgtRelNet",
      "type": "money"
    },
    {
      "id": "tgtTotalPensionGross",
      "ref": "$n.tgtTotalPension",
      "type": "money"
    },
    {
      "id": "tgtAdjustedNetIncome",
      "ref": "$n.tgtAni",
      "type": "money"
    },
    {
      "id": "tgtPersonalAllowance",
      "ref": "$n.tgtPa",
      "type": "money"
    },
    {
      "id": "tgtIncomeTax",
      "ref": "$n.tgtIt",
      "type": "money"
    },
    {
      "id": "tgtSaTax",
      "ref": "$n.tgtSaTax",
      "type": "money"
    },
    {
      "id": "tgtNi",
      "ref": "$n.tgtNi",
      "type": "money"
    },
    {
      "id": "tgtTakeHome",
      "ref": "$n.tgtTakeHome",
      "type": "money"
    },
    {
      "id": "tgtChildcareEligible",
      "ref": "$n.tgtChildcareElig",
      "type": "boolean"
    },
    {
      "id": "tgtChildcareKept",
      "ref": "$n.tgtChildcareKept",
      "type": "money"
    },
    {
      "id": "tgtChildcareLost",
      "ref": "$n.tgtChildcareLost",
      "type": "money"
    },
    {
      "id": "tgtNetCashWithChildcare",
      "ref": "$n.tgtNetCash",
      "type": "money"
    },
    {
      "id": "tgtTotalWealth",
      "ref": "$n.tgtTotalWealth",
      "type": "money"
    },
    {
      "id": "tgtExceedsAnnualAllowance",
      "ref": "$n.tgtExceedsAa",
      "type": "boolean"
    },
    {
      "id": "recNeeded",
      "ref": "$n.recNeeded",
      "type": "boolean"
    },
    {
      "id": "pensionNeededToClearCliff",
      "ref": "$n.excessOver100k",
      "type": "money"
    },
    {
      "id": "recExtraGross",
      "ref": "$n.extraGross",
      "type": "money"
    },
    {
      "id": "recExtraSacrifice",
      "ref": "$n.extraSacrifice",
      "type": "money"
    },
    {
      "id": "recExtraReliefGross",
      "ref": "$n.extraReliefGross",
      "type": "money"
    },
    {
      "id": "recExtraReliefNetCash",
      "ref": "$n.extraReliefNetCash",
      "type": "money"
    },
    {
      "id": "recExtraMonthlyGross",
      "ref": "$n.extraMonthlyGross",
      "type": "money"
    },
    {
      "id": "recExtraPensionNetOutlay",
      "ref": "$n.extraPensionNetOutlay",
      "type": "money"
    },
    {
      "id": "recTaxSaved",
      "ref": "$n.taxSaved",
      "type": "money"
    },
    {
      "id": "recNiSaved",
      "ref": "$n.niSaved",
      "type": "money"
    },
    {
      "id": "recChildcareRestored",
      "ref": "$n.childcareRestored",
      "type": "money"
    },
    {
      "id": "recTakeHomeDrop",
      "ref": "$n.takeHomeDrop",
      "type": "money"
    },
    {
      "id": "recNetCashGainWithChildcare",
      "ref": "$n.netCashGainWithChildcare",
      "type": "money"
    },
    {
      "id": "recTotalWealthGain",
      "ref": "$n.totalWealthGain",
      "type": "money"
    },
    {
      "id": "recCapWarning",
      "ref": "$n.capWarningSacOnly",
      "type": "boolean"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "recExtraGross",
          "curAdjustedNetIncome",
          "marginalCombinedTenths",
          "recNetCashGainWithChildcare"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "chart"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "localOnly",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "UK-LAW-SPEC-C1-100K-EXACT",
      "UK-LAW-SPEC-C2-100001-CLIFF",
      "UK-LAW-SPEC-C3-110K-60PCT",
      "UK-LAW-SPEC-C4-125140-PA-ZERO",
      "UK-LAW-SPEC-C5-130K-45PCT",
      "UK-EWNI-105K-SACRIFICE-RESTORE",
      "UK-EWNI-110K-RELIEF-AT-SOURCE",
      "UK-SCOTLAND-100K-TO-125140-TRAP",
      "UK-NI-EXACT-UEL-50270",
      "UK-CAP-WARNING-OTHER-INCOME-140K",
      "UK-AA-WARNING-60K-EXCEEDED",
      "UK-RELIEF-SCOTLAND-BAND-EXTENSION",
      "UK-LEGACY-IEEE754-CLIFF-BUG-182132"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
