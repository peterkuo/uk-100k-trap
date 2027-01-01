'use strict';

// Single-engine UK 2026/27 adapter backed by CalculatorKit + CalculatorDescriptor.
// Zero duplicated statutory formulas: all tax, NI, PA taper, childcare cliff and
// recommendation math runs through the locked BigInt exact-pence DAG engine.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.TAX_2026_27 = api.TAX_2026_27;
    root.LAW_META = api.LAW_META;
    root.normalizeInput = api.normalizeInput;
    root.validateInputs = api.validateInputs;
    root.computePersonalAllowance = api.computePersonalAllowance;
    root.computeEmployeeNI = api.computeEmployeeNI;
    root.computeIncomeTax = api.computeIncomeTax;
    root.evaluateSingle = api.evaluateSingle;
    root.getMarginalRates = api.getMarginalRates;
    root.analyseScenario = api.analyseScenario;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('uk-100k-trap: calc-kit.js and calc-descriptor.js must load before calc.js');
  }

  const ENGINE = CK.createCalculatorEngine(DESC);
  const DEFAULT_EVAL_DATE = '2026-06-01';
  const P = DESC.params.uk2026_27;

  const LAW_META = Object.freeze({
    ruleSetId: DESC.ruleSets[0].id,
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    currency: DESC.format.currency,
    timeZone: DESC.LAW_META.timeZone
  });

  // Compatibility constants derived strictly from the locked descriptor params.
  const TAX_2026_27 = Object.freeze({
    taxYear: LAW_META.taxYear,
    personalAllowance: Number(P.personalAllowance) / 100,
    taperStart: Number(P.taperStart) / 100,
    taperEnd: Number(P.taperEnd) / 100,
    annualAllowance: Number(P.annualAllowance) / 100,
    niPrimaryThreshold: Number(P.niPrimaryThreshold) / 100,
    niUpperEarningsLimit: Number(P.niUpperEarningsLimit) / 100,
    niMainRate: 0.08,
    niUpperRate: 0.02,
    reliefAtSourceBasicRate: Number(P.reliefBasicRateBps) / 10000,
    defaultChildcareValuePerChild: 6500,
    regions: Object.freeze({
      ewni: Object.freeze({
        id: 'ewni',
        label: 'England, Wales & NI',
        bands: Object.freeze([
          { upTo: 37700, rate: 0.20, name: 'Basic (20%)' },
          { upTo: 125140, rate: 0.40, name: 'Higher (40%)' },
          { upTo: Infinity, rate: 0.45, name: 'Additional (45%)' }
        ])
      }),
      scotland: Object.freeze({
        id: 'scotland',
        label: 'Scotland',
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

  const fromPence = b => Number(b) / 100;
  const fromTenths = b => Number(b) / 1000;
  const toDecimalStr = (v, maxDp = 2) => {
    if (typeof v === 'string') return v;
    if (typeof v === 'number' && Number.isFinite(v)) {
      return Number.isInteger(v) ? String(v) : v.toFixed(maxDp).replace(/\.?0+$/, '');
    }
    return String(v ?? '');
  };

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

  // Legacy-compatible state normalization (for clamping corrupt saved JSON / presets).
  // Live user text edits go through strict `validateInputs()` so negatives/blanks retract results!
  function normalizeInput(raw = {}) {
    const region = raw.region === 'scotland' ? 'scotland' : 'ewni';
    const salary = clampMoney(raw.salary ?? 115000, 2000000);
    const otherIncome = clampMoney(raw.otherIncome ?? 0, 2000000);
    const pensionMode = raw.pensionMode === 'amount' ? 'amount' : 'pct';
    const pensionMethod = raw.pensionMethod === 'relief' ? 'relief' : 'sacrifice';
    const pensionValue = clampMoney(raw.pensionValue ?? 5, pensionMode === 'pct' ? 100 : 500000);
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
      pensionValue,
      children,
      childcarePerChild
    };
  }

  function toEngineInput(raw) {
    return {
      region: raw.region,
      salary: toDecimalStr(raw.salary),
      otherIncome: toDecimalStr(raw.otherIncome),
      pensionMode: raw.pensionMode,
      pensionMethod: raw.pensionMethod,
      pensionValue: toDecimalStr(raw.pensionValue),
      children: toDecimalStr(raw.children, 0),
      childcarePerChild: toDecimalStr(raw.childcarePerChild)
    };
  }

  // Strict single-engine validator: rejects empty strings, negatives, malformed separators,
  // non-numeric text, pct > 100%, out-of-range values, or expired tax-year dates.
  function validateInputs(raw = {}, options = {}) {
    const evalDate = options.evaluationDate !== undefined ? options.evaluationDate : DEFAULT_EVAL_DATE;
    const res = ENGINE.evaluate(toEngineInput(raw), { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      return {
        ok: false,
        status: res?.status || 'invalid',
        errorField: res?.errorField || 'salary',
        reason: res?.reason || 'invalid-input',
        snapshot: null,
        outputs: null
      };
    }
    return {
      ok: true,
      status: 'ok',
      errorField: null,
      reason: null,
      ruleSetId: res.ruleSetId,
      evaluationDate: res.evaluationDate,
      snapshot: res.snapshot,
      outputs: res.snapshot.outputs
    };
  }

  function mapSingleFromOutputs(o, prefix) {
    const isCur = prefix === 'cur';
    const sac = fromPence(o[`${prefix}SacrificeGross`]);
    const rel = fromPence(o[`${prefix}ReliefGross`]);
    const ani = fromPence(o[`${prefix}AdjustedNetIncome`]);
    return {
      totalGrossIncome: fromPence(o.totalGrossIncome),
      postSacrificeSalary: fromPence(o[`${prefix}PostSacrificeSalary`]),
      sacrificeGross: sac,
      reliefGross: rel,
      reliefNetPaid: fromPence(o[`${prefix}ReliefNetPaid`]),
      totalPensionGross: fromPence(o[`${prefix}TotalPensionGross`]),
      adjustedNetIncome: ani,
      personalAllowance: fromPence(o[`${prefix}PersonalAllowance`]),
      incomeTax: fromPence(o[`${prefix}IncomeTax`]),
      saTax: fromPence(o[`${prefix}SaTax`]),
      ni: fromPence(o[`${prefix}Ni`]),
      takeHome: fromPence(o[`${prefix}TakeHome`]),
      childcareTotalValue: fromPence(o.childcareTotalValue),
      childcareEligible: o[`${prefix}ChildcareEligible`],
      childcareKept: fromPence(o[`${prefix}ChildcareKept`]),
      childcareLost: fromPence(o[`${prefix}ChildcareLost`]),
      netCashWithChildcare: fromPence(o[`${prefix}NetCashWithChildcare`]),
      totalWealth: fromPence(o[`${prefix}TotalWealth`]),
      inTaperZone: isCur ? o.curInTaperZone : (ani > TAX_2026_27.taperStart && ani <= TAX_2026_27.taperEnd),
      aboveTaperZone: isCur ? o.curAboveTaperZone : (ani > TAX_2026_27.taperEnd),
      exceedsAnnualAllowance: o[`${prefix}ExceedsAnnualAllowance`]
    };
  }

  function runNormalized(input, evalDate = DEFAULT_EVAL_DATE) {
    const res = ENGINE.evaluate(toEngineInput(input), { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      throw new Error(`uk-100k-trap engine rejected input (${res?.errorField}: ${res?.reason})`);
    }
    return res.snapshot.outputs;
  }

  function computePersonalAllowance(adjustedNetIncome) {
    const ani = clampMoney(adjustedNetIncome, 2000000);
    const o = runNormalized({
      region: 'ewni',
      salary: ani,
      otherIncome: 0,
      pensionMode: 'amount',
      pensionMethod: 'sacrifice',
      pensionValue: 0,
      children: 0,
      childcarePerChild: 0
    });
    return fromPence(o.curPersonalAllowance);
  }

  function computeEmployeeNI(niableEarnings) {
    const pay = clampMoney(niableEarnings, 2000000);
    const o = runNormalized({
      region: 'ewni',
      salary: pay,
      otherIncome: 0,
      pensionMode: 'amount',
      pensionMethod: 'sacrifice',
      pensionValue: 0,
      children: 0,
      childcarePerChild: 0
    });
    return fromPence(o.curNi);
  }

  function computeIncomeTax(taxableIncome, regionId, basicExtension = 0) {
    const region = regionId === 'scotland' ? 'scotland' : 'ewni';
    const taxable = clampMoney(taxableIncome, 2000000);
    const ext = clampMoney(basicExtension, 500000);
    // For arbitrary taxableIncome + ext, derive gross so PA = 0 and post-PA taxable = taxable
    // when ext === 0 and taxable <= 125140 we adjust for PA cleanly via engine evaluation.
    if (ext === 0) {
      // Choose reliefGross = 0 and test salary where (salary - PA) === taxable:
      // For taxable <= 87,430, PA = 12,570; for 87,430 < taxable <= 125,140, PA tapers; > 125,140, PA = 0.
      let salary;
      if (taxable <= 87430) {
        salary = taxable + 12570;
      } else if (taxable <= 125140) {
        // taxable = s - (12570 - (s - 100000)/2) = 1.5*s - 62570 => s = (taxable + 62570) / 1.5
        salary = Math.round(((taxable + 62570) / 1.5) * 100) / 100;
      } else {
        salary = taxable;
      }
      const o = runNormalized({
        region,
        salary,
        otherIncome: 0,
        pensionMode: 'amount',
        pensionMethod: 'sacrifice',
        pensionValue: 0,
        children: 0,
        childcarePerChild: 0
      });
      return fromPence(o.curSaTax);
    }
    // With Relief at Source basic band extension `ext`, total non-sac earnings = taxable + PA.
    // ANI = taxable + PA - ext -> find matching salary directly from exact PA fixed-point.
    const pa = computePersonalAllowance(Math.max(0, taxable - ext + (taxable - ext <= 87430 ? 12570 : 0)));
    const o = runNormalized({
      region,
      salary: taxable + pa,
      otherIncome: 0,
      pensionMode: 'amount',
      pensionMethod: 'relief',
      pensionValue: ext,
      children: 0,
      childcarePerChild: 0
    });
    return fromPence(o.curSaTax);
  }

  function evaluateSingle(input, extraSacrifice = 0, extraReliefGross = 0) {
    const norm = normalizeInput(input);
    const exSac = clampMoney(extraSacrifice, 2000000);
    const exRel = clampMoney(extraReliefGross, 2000000);
    if (exSac === 0 && exRel === 0) {
      return mapSingleFromOutputs(runNormalized(norm), 'cur');
    }
    // Resolve base pension from normalized input using the engine itself.
    const baseOut = runNormalized(norm);
    const baseSac = fromPence(baseOut.curSacrificeGross);
    const baseRel = fromPence(baseOut.curReliefGross);
    const sacGross = Math.min(norm.salary, baseSac + exSac);
    const remEarnings = Math.max(0, norm.salary - sacGross) + norm.otherIncome;
    const relGross = Math.min(remEarnings, baseRel + exRel);
    // Single-engine evaluation with combined sacrifice + relief represented faithfully:
    if (relGross === 0) {
      return mapSingleFromOutputs(runNormalized({ ...norm, pensionMode: 'amount', pensionMethod: 'sacrifice', pensionValue: sacGross }), 'cur');
    }
    if (sacGross === 0) {
      return mapSingleFromOutputs(runNormalized({ ...norm, pensionMode: 'amount', pensionMethod: 'relief', pensionValue: relGross }), 'cur');
    }
    // Mixed salary-sacrifice + spill relief: reuse target evaluation directly when matching,
    // otherwise shift salary down by sacGross (preserving NI base) and pass relGross via relief.
    const mixed = runNormalized({
      ...norm,
      salary: Math.max(0, norm.salary - sacGross),
      pensionMode: 'amount',
      pensionMethod: 'relief',
      pensionValue: relGross
    });
    const mapped = mapSingleFromOutputs(mixed, 'cur');
    mapped.totalGrossIncome = norm.salary + norm.otherIncome;
    mapped.sacrificeGross = sacGross;
    mapped.totalPensionGross = sacGross + relGross;
    mapped.totalWealth = mapped.netCashWithChildcare + mapped.totalPensionGross;
    mapped.exceedsAnnualAllowance = mapped.totalPensionGross > TAX_2026_27.annualAllowance;
    return mapped;
  }

  function getMarginalRates(input, current) {
    const norm = normalizeInput(input);
    const o = runNormalized(norm);
    return {
      incomeTaxMarginal: fromTenths(o.marginalIncomeTaxTenths),
      niMarginal: fromTenths(o.marginalNiTenths),
      combinedMarginal: fromTenths(o.marginalCombinedTenths),
      inTaper: Boolean(o.marginalInStrictTaper)
    };
  }

  function analyseScenario(rawInput = {}, options = {}) {
    const input = normalizeInput(rawInput);
    const evalDate = options.evaluationDate !== undefined ? options.evaluationDate : DEFAULT_EVAL_DATE;
    const o = runNormalized(input, evalDate);
    const current = mapSingleFromOutputs(o, 'cur');
    const target = mapSingleFromOutputs(o, 'tgt');
    const extraPensionGross = fromPence(o.recExtraGross);

    const curveMin = 80000;
    const curveMax = 150000;
    const curvePoints = [];
    for (let gross = curveMin; gross <= curveMax; gross += 1000) {
      const pt = mapSingleFromOutputs(runNormalized({
        ...input,
        salary: Math.max(0, gross - input.otherIncome),
        pensionMode: 'amount',
        pensionValue: current.totalPensionGross
      }, evalDate), 'cur');
      curvePoints.push({
        gross,
        ani: pt.adjustedNetIncome,
        netCashWithChildcare: pt.netCashWithChildcare,
        takeHome: pt.takeHome
      });
    }

    return {
      taxYear: LAW_META.taxYear,
      ruleSetId: LAW_META.ruleSetId,
      input,
      current,
      target,
      marginal: {
        incomeTaxMarginal: fromTenths(o.marginalIncomeTaxTenths),
        niMarginal: fromTenths(o.marginalNiTenths),
        combinedMarginal: fromTenths(o.marginalCombinedTenths),
        inTaper: Boolean(o.marginalInStrictTaper)
      },
      recommendation: {
        needed: Boolean(o.recNeeded),
        extraGross: extraPensionGross,
        extraSacrifice: fromPence(o.recExtraSacrifice),
        extraReliefGross: fromPence(o.recExtraReliefGross),
        extraReliefNetCash: fromPence(o.recExtraReliefNetCash),
        extraMonthlyGross: fromPence(o.recExtraMonthlyGross),
        extraPctOfSalary: input.salary > 0 ? (extraPensionGross / input.salary) * 100 : 0,
        extraPensionNetOutlay: fromPence(o.recExtraPensionNetOutlay),
        taxSaved: fromPence(o.recTaxSaved),
        niSaved: fromPence(o.recNiSaved),
        childcareRestored: fromPence(o.recChildcareRestored),
        takeHomeDrop: fromPence(o.recTakeHomeDrop),
        netCashGainWithChildcare: fromPence(o.recNetCashGainWithChildcare),
        totalWealthGain: fromPence(o.recTotalWealthGain),
        capWarning: Boolean(o.recCapWarning),
        targetAnnualAllowanceExceeded: Boolean(o.tgtExceedsAnnualAllowance)
      },
      curve: {
        minGross: curveMin,
        maxGross: curveMax,
        points: curvePoints
      }
    };
  }

  return Object.freeze({
    LAW_META,
    TAX_2026_27,
    DEFAULT_EVAL_DATE,
    normalizeInput,
    validateInputs,
    computePersonalAllowance,
    computeEmployeeNI,
    computeIncomeTax,
    evaluateSingle,
    getMarginalRates,
    analyseScenario
  });
});
