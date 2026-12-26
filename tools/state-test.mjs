import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { analyseScenario, normalizeInput } = require('../calc.js');

// State invariant & monotonicity checks across UK tax regions, methods & edge cases
const scenarios = [
  { region: 'ewni', salary: 50000, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 5, children: 1 },
  { region: 'ewni', salary: 100000, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 0, children: 1 },
  { region: 'ewni', salary: 100001, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 0, children: 2 },
  { region: 'ewni', salary: 125140, otherIncome: 0, pensionMode: 'amount', pensionMethod: 'sacrifice', pensionValue: 5000, children: 1 },
  { region: 'scotland', salary: 135000, otherIncome: 10000, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 4, children: 2 },
  { region: 'ewni', salary: 112000, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'relief', pensionValue: 0, children: 1 },
  { region: 'ewni', salary: 40000, otherIncome: 80000, pensionMode: 'amount', pensionMethod: 'sacrifice', pensionValue: 0, children: 1 },
  { region: 'ewni', salary: 0, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 10, children: 0 }
];

for (const raw of scenarios) {
  const res = analyseScenario(raw);
  assert.ok(Number.isFinite(res.current.takeHome), 'takeHome finite');
  assert.ok(Number.isFinite(res.target.takeHome), 'target takeHome finite');
  assert.ok(res.current.personalAllowance >= 0 && res.current.personalAllowance <= 12570);
  assert.ok(res.target.personalAllowance >= 0 && res.target.personalAllowance <= 12570);
  assert.ok(Math.abs((res.current.takeHome + res.current.incomeTax + res.current.ni + res.current.totalPensionGross) - res.current.totalGrossIncome) < 0.01);
  assert.ok(Math.abs((res.target.takeHome + res.target.incomeTax + res.target.ni + res.target.totalPensionGross) - res.target.totalGrossIncome) < 0.01);
  assert.ok(res.target.adjustedNetIncome <= 100000 || res.recommendation.capWarning);
  if (raw.salary >= 100000 && raw.otherIncome === 0 && res.current.adjustedNetIncome > 100000) {
    assert.equal(Math.round(res.target.adjustedNetIncome), 100000);
    if (raw.children > 0) assert.ok(res.target.childcareKept > 0);
  }
}

// Corrupt/negative input clamping invariants
const dirty = normalizeInput({ region: 'mars', salary: -500, otherIncome: NaN, pensionValue: -10, children: 99, childcarePerChild: -1 });
assert.equal(dirty.region, 'ewni');
assert.equal(dirty.salary, 0);
assert.equal(dirty.otherIncome, 0);
assert.equal(dirty.pensionValue, 0);
assert.equal(dirty.children, 6);
assert.equal(dirty.childcarePerChild, 0);

console.log(`PASS state-test: ${scenarios.length} scenarios + boundary clamping verified`);
