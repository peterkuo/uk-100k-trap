'use strict';

// UK 2026/27 Tax Year (6 April 2026 – 5 April 2027) constants sourced from HMRC / mygov.scot
const TAX_2026_27 = Object.freeze({
  taxYear: '2026/27',
  personalAllowance: 12570,
  taperStart: 100000,
  taperEnd: 125140,
  annualAllowance: 60000,
  niPrimaryThreshold: 12570,
  niUpperEarningsLimit: 50270,
  niMainRate: 0.08,
  niUpperRate: 0.02,
  reliefAtSourceBasicRate: 0.20,
  defaultChildcareValuePerChild: 6500,
  regions: Object.freeze({
    ewni: Object.freeze({
      id: 'ewni',
      label: 'England, Wales & NI',
      // Cumulative taxable income upper limits above Personal Allowance
      bands: Object.freeze([
        { upTo: 37700, rate: 0.20, name: 'Basic (20%)' },
        { upTo: 125140, rate: 0.40, name: 'Higher (40%)' },
        { upTo: Infinity, rate: 0.45, name: 'Additional (45%)' }
      ])
    }),
    scotland: Object.freeze({
      id: 'scotland',
      label: 'Scotland',
      // 2026/27 Scottish Income Tax cumulative taxable widths above £12,570 PA:
      // Starter £3,967 (19%), Basic £12,989 (20%), Intermediate £14,136 (21%),
      // Higher £31,338 (42%), Advanced up to £125,140 (45%), Top > £125,140 (48%)
      bands: Object.freeze([
        { upTo: 3967, rate: 0.19, name: 'Starter (19%)' },
        { upTo: 16956, rate: 0.20, name: 'Basic (20%)' },
        { upTo: 31092, rate: 0.21, name: 'Intermediate (21%)' },
        { upTo: 62430, rate: 0.42, name: 'Higher (42%)' },
        { upTo: 125140, rate: 0.45, name: 'Advanced (45%)' },
        { upTo: Infinity, rate: 0.48, name: 'Top (48%)' }
      ])
    })
  })
});

function clampMoney(value, max = 10000000) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, max);
}

function clampChildren(value) {
  const num = Math.round(Number(value));
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, 6);
}

function computePersonalAllowance(adjustedNetIncome) {
  if (adjustedNetIncome <= TAX_2026_27.taperStart) return TAX_2026_27.personalAllowance;
  const reduction = (adjustedNetIncome - TAX_2026_27.taperStart) / 2;
  return Math.max(0, TAX_2026_27.personalAllowance - reduction);
}

function computeEmployeeNI(niableEarnings) {
  const pay = Math.max(0, niableEarnings);
  const mainSlice = Math.max(0, Math.min(pay, TAX_2026_27.niUpperEarningsLimit) - TAX_2026_27.niPrimaryThreshold);
  const upperSlice = Math.max(0, pay - TAX_2026_27.niUpperEarningsLimit);
  return mainSlice * TAX_2026_27.niMainRate + upperSlice * TAX_2026_27.niUpperRate;
}

function computeIncomeTax(taxableIncome, regionId, basicExtension = 0) {
  const region = TAX_2026_27.regions[regionId] || TAX_2026_27.regions.ewni;
  const taxable = Math.max(0, taxableIncome);
  const ext = Math.max(0, basicExtension);
  let tax = 0;
  let prev = 0;
  for (const band of region.bands) {
    // Relief at Source extends the 20% basic rate band and every threshold above it.
    let limit = band.upTo;
    if (limit !== Infinity) {
      if (region.id === 'scotland') {
        // Starter (19%) width stays 3967; Basic (20%) & above shift up by ext.
        if (band.rate >= 0.20) limit += ext;
      } else {
        limit += ext;
      }
    }
    if (taxable <= prev) break;
    const slice = Math.min(taxable, limit) - prev;
    if (slice > 0) tax += slice * band.rate;
    prev = limit;
  }
  return tax;
}

function normalizeInput(raw = {}) {
  const region = raw.region === 'scotland' ? 'scotland' : 'ewni';
  const salary = clampMoney(raw.salary ?? 115000, 2000000);
  const otherIncome = clampMoney(raw.otherIncome ?? 0, 2000000);
  const pensionMode = raw.pensionMode === 'amount' ? 'amount' : 'pct';
  const pensionMethod = raw.pensionMethod === 'relief' ? 'relief' : 'sacrifice';
  const rawPension = clampMoney(raw.pensionValue ?? 5, pensionMode === 'pct' ? 100 : 500000);
  const children = clampChildren(raw.children ?? 1);
  const childcarePerChild = clampMoney(
    raw.childcarePerChild ?? TAX_2026_27.defaultChildcareValuePerChild,
    30000
  );
  return {
    region,
    salary,
    otherIncome,
    pensionMode,
    pensionMethod,
    pensionValue: rawPension,
    children,
    childcarePerChild
  };
}

function resolveBasePensionGross(input) {
  const rawGross = input.pensionMode === 'pct'
    ? input.salary * (input.pensionValue / 100)
    : input.pensionValue;
  if (input.pensionMethod === 'sacrifice') {
    return Math.min(rawGross, input.salary);
  }
  return Math.min(rawGross, input.salary + input.otherIncome);
}

function evaluateSingle(input, extraSacrifice = 0, extraReliefGross = 0) {
  const basePension = resolveBasePensionGross(input);
  const baseSacrifice = input.pensionMethod === 'sacrifice' ? basePension : 0;
  const baseReliefGross = input.pensionMethod === 'relief' ? basePension : 0;

  const sacrificeGross = Math.min(input.salary, baseSacrifice + Math.max(0, extraSacrifice));
  const postSacrificeSalary = Math.max(0, input.salary - sacrificeGross);
  const remainingRelevantEarnings = postSacrificeSalary + input.otherIncome;
  const reliefGross = Math.min(remainingRelevantEarnings, baseReliefGross + Math.max(0, extraReliefGross));
  const reliefNetPaid = reliefGross * (1 - TAX_2026_27.reliefAtSourceBasicRate);

  const totalGrossIncome = input.salary + input.otherIncome;
  const totalPensionGross = sacrificeGross + reliefGross;
  const adjustedNetIncome = Math.max(0, postSacrificeSalary + input.otherIncome - reliefGross);
  const personalAllowance = computePersonalAllowance(adjustedNetIncome);
  const taxableAfterPA = Math.max(0, postSacrificeSalary + input.otherIncome - personalAllowance);

  // Under Relief at Source, HMRC grants 20% at source inside the pension scheme,
  // and higher/additional relief is reflected by extending the tax bands.
  const saTax = computeIncomeTax(taxableAfterPA, input.region, reliefGross);
  const basicAtSource = reliefGross * TAX_2026_27.reliefAtSourceBasicRate;
  // Total effective Income Tax borne on earnings (excluding the 20% put into the pension pot)
  const incomeTax = Math.max(0, saTax - basicAtSource);
  const ni = computeEmployeeNI(postSacrificeSalary);

  // Net take-home pay reaching the bank account after tax, NI, and net pension outlay
  const takeHome = Math.max(0, postSacrificeSalary + input.otherIncome - saTax - ni - reliefNetPaid);

  const childcareTotalValue = input.children * input.childcarePerChild;
  const childcareEligible = input.children > 0 && adjustedNetIncome <= TAX_2026_27.taperStart;
  const childcareKept = childcareEligible ? childcareTotalValue : 0;
  const childcareLost = childcareTotalValue - childcareKept;
  const netCashWithChildcare = takeHome + childcareKept;
  const totalWealth = netCashWithChildcare + totalPensionGross;

  return {
    totalGrossIncome,
    postSacrificeSalary,
    sacrificeGross,
    reliefGross,
    reliefNetPaid,
    totalPensionGross,
    adjustedNetIncome,
    personalAllowance,
    incomeTax,
    saTax,
    ni,
    takeHome,
    childcareTotalValue,
    childcareEligible,
    childcareKept,
    childcareLost,
    netCashWithChildcare,
    totalWealth,
    inTaperZone: adjustedNetIncome > TAX_2026_27.taperStart && adjustedNetIncome <= TAX_2026_27.taperEnd,
    aboveTaperZone: adjustedNetIncome > TAX_2026_27.taperEnd,
    exceedsAnnualAllowance: totalPensionGross > TAX_2026_27.annualAllowance
  };
}

function getMarginalRates(input, current) {
  const ani = current.adjustedNetIncome;
  const region = TAX_2026_27.regions[input.region] || TAX_2026_27.regions.ewni;
  const pa = current.personalAllowance;
  const taxable = Math.max(0, ani - pa);

  let itRate = 0;
  if (ani > pa) {
    for (const band of region.bands) {
      if (taxable < band.upTo) {
        itRate = band.rate;
        break;
      }
    }
  }
  // Between £100,000 and £125,140, every £1 extra income loses £0.50 of PA,
  // exposing another £0.50 to marginal rate -> effective IT rate = 1.5 * itRate.
  const inTaper = ani > TAX_2026_27.taperStart && ani < TAX_2026_27.taperEnd;
  const effectiveItRate = inTaper ? itRate * 1.5 : itRate;

  let niRate = 0;
  if (current.postSacrificeSalary > TAX_2026_27.niUpperEarningsLimit) {
    niRate = TAX_2026_27.niUpperRate;
  } else if (current.postSacrificeSalary > TAX_2026_27.niPrimaryThreshold) {
    niRate = TAX_2026_27.niMainRate;
  }

  return {
    incomeTaxMarginal: effectiveItRate,
    niMarginal: niRate,
    combinedMarginal: effectiveItRate + niRate,
    inTaper
  };
}

function analyseScenario(rawInput = {}) {
  const input = normalizeInput(rawInput);
  const current = evaluateSingle(input, 0, 0);
  const marginal = getMarginalRates(input, current);

  const excessOver100k = Math.max(0, current.adjustedNetIncome - TAX_2026_27.taperStart);
  let extraSacrifice = 0;
  let extraReliefGross = 0;
  let capWarning = false;

  if (excessOver100k > 0) {
    if (input.pensionMethod === 'sacrifice') {
      const remainingSalary = Math.max(0, input.salary - current.sacrificeGross);
      extraSacrifice = Math.min(excessOver100k, remainingSalary);
      if (excessOver100k > remainingSalary) {
        capWarning = true;
        extraReliefGross = Math.min(
          excessOver100k - extraSacrifice,
          Math.max(0, input.otherIncome - current.reliefGross)
        );
      }
    } else {
      extraReliefGross = excessOver100k;
    }
  }

  const target = evaluateSingle(input, extraSacrifice, extraReliefGross);
  const extraPensionGross = extraSacrifice + extraReliefGross;
  const extraPensionNetOutlay = extraSacrifice + extraReliefGross * (1 - TAX_2026_27.reliefAtSourceBasicRate);

  const taxSaved = Math.max(0, current.incomeTax - target.incomeTax);
  const niSaved = Math.max(0, current.ni - target.ni);
  const childcareRestored = Math.max(0, target.childcareKept - current.childcareKept);
  const takeHomeDrop = Math.max(0, current.takeHome - target.takeHome);
  const netCashGainWithChildcare = target.netCashWithChildcare - current.netCashWithChildcare;
  const totalWealthGain = target.totalWealth - current.totalWealth;

  // Build curve points from £80k to £150k gross (at current non-salary otherIncome & current %/£ pension?
  // Plotting gross total income vs Net Cash + Childcare with zero extra sacrifice shows the cliff clearly)
  const curveMin = 80000;
  const curveMax = 150000;
  const curvePoints = [];
  for (let gross = curveMin; gross <= curveMax; gross += 1000) {
    const pointInput = {
      ...input,
      salary: Math.max(0, gross - input.otherIncome),
      pensionMode: 'amount',
      pensionValue: current.totalPensionGross
    };
    const pt = evaluateSingle(pointInput, 0, 0);
    curvePoints.push({
      gross,
      ani: pt.adjustedNetIncome,
      netCashWithChildcare: pt.netCashWithChildcare,
      takeHome: pt.takeHome
    });
  }

  return {
    taxYear: TAX_2026_27.taxYear,
    input,
    current,
    target,
    marginal,
    recommendation: {
      needed: excessOver100k > 0,
      extraGross: extraPensionGross,
      extraSacrifice,
      extraReliefGross,
      extraReliefNetCash: extraReliefGross * (1 - TAX_2026_27.reliefAtSourceBasicRate),
      extraMonthlyGross: extraPensionGross / 12,
      extraPctOfSalary: input.salary > 0 ? (extraPensionGross / input.salary) * 100 : 0,
      extraPensionNetOutlay,
      taxSaved,
      niSaved,
      childcareRestored,
      takeHomeDrop,
      netCashGainWithChildcare,
      totalWealthGain,
      capWarning,
      targetAnnualAllowanceExceeded: target.exceedsAnnualAllowance
    },
    curve: {
      minGross: curveMin,
      maxGross: curveMax,
      points: curvePoints
    }
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_2026_27,
    normalizeInput,
    computePersonalAllowance,
    computeEmployeeNI,
    computeIncomeTax,
    evaluateSingle,
    getMarginalRates,
    analyseScenario
  };
}
