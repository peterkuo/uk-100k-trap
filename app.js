'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'uk-100k-trap.state.v1';
const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  region: 'ewni',
  salary: 115000,
  otherIncome: 0,
  pensionMode: 'pct',
  pensionMethod: 'sacrifice',
  pensionValue: 5,
  children: 1,
  childcarePerChild: 6500
});

const PRESET_SCENARIOS = Object.freeze({
  preset105k: { region: 'ewni', salary: 105000, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 0, children: 1, childcarePerChild: 6500 },
  preset120k: { region: 'ewni', salary: 120000, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 5, children: 2, childcarePerChild: 6500 },
  presetScotland: { region: 'scotland', salary: 135000, otherIncome: 0, pensionMode: 'pct', pensionMethod: 'sacrifice', pensionValue: 5, children: 1, childcarePerChild: 6500 }
});

const FIELD_INPUT_MAP = Object.freeze({
  salary: 'salaryInput',
  otherIncome: 'otherIncomeInput',
  pensionValue: 'pensionInput',
  childcarePerChild: 'childValueInput'
});

const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;

function showToast(message, durationMs = 1800, undoAction = null) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.replaceChildren();
  const msg = document.createElement('span');
  msg.textContent = String(message ?? '');
  toast.append(msg);
  if (typeof undoAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo';
    btn.textContent = 'Undo';
    btn.onclick = () => {
      clearTimeout(toastTimer);
      hideToast();
      undoAction();
    };
    toast.append(btn);
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showFatalNotice(msg) {
  showToast(msg || 'Unexpected error. Resetting to defaults.', 3500);
}

window.addEventListener('error', () => showFatalNotice('Calculation recovered after an unexpected error.'));
window.addEventListener('unhandledrejection', () => showFatalNotice('Action could not be completed.'));

const gbpFormatter = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0
});
const fmtGBP = n => gbpFormatter.format(Math.round(n));
const fmtSignedGBP = n => {
  const rounded = Math.round(n);
  if (rounded > 0) return '+' + fmtGBP(rounded);
  if (rounded < 0) return '−' + fmtGBP(Math.abs(rounded));
  return '£0';
};

function cloneDefault() {
  return { ...DEFAULT_STATE };
}

function sanitizeState(raw) {
  const base = normalizeInput(raw || DEFAULT_STATE);
  return { schemaVersion: 1, ...base };
}

function loadHashState() {
  const hash = location.hash ? location.hash.slice(1) : '';
  if (!hash) return null;
  const params = new URLSearchParams(hash);
  const candidate = {};
  let found = false;
  if (params.has('r')) { candidate.region = params.get('r'); found = true; }
  if (params.has('s')) { candidate.salary = Number(params.get('s')); found = true; }
  if (params.has('o')) { candidate.otherIncome = Number(params.get('o')); found = true; }
  if (params.has('pm')) { candidate.pensionMode = params.get('pm'); found = true; }
  if (params.has('pa')) { candidate.pensionMethod = params.get('pa'); found = true; }
  if (params.has('pv')) { candidate.pensionValue = Number(params.get('pv')); found = true; }
  if (params.has('c')) { candidate.children = Number(params.get('c')); found = true; }
  if (params.has('cv')) { candidate.childcarePerChild = Number(params.get('cv')); found = true; }
  return found ? sanitizeState(candidate) : null;
}

function loadStoredState() {
  const fromHash = loadHashState();
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return cloneDefault();
    return sanitizeState(parsed);
  } catch {
    return cloneDefault();
  }
}

function saveState(st) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, ...st }));
  } catch {}
}

function buildShareUrl(st) {
  const params = new URLSearchParams({
    r: st.region,
    s: String(Math.round(st.salary)),
    o: String(Math.round(st.otherIncome)),
    pm: st.pensionMode,
    pa: st.pensionMethod,
    pv: String(st.pensionValue),
    c: String(st.children),
    cv: String(Math.round(st.childcarePerChild))
  });
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/uk-100k-trap/'
    : location.origin + location.pathname;
  return base + '#' + params.toString();
}

let state = loadStoredState();
let lastAnalysis = null;
// Draft overrides hold raw unvalidated text whenever a numeric field is incomplete or invalid.
const draftOverrides = new Map();

function initStaticText() {
  el('version').textContent = typeof RELEASE === 'string' ? RELEASE : 'v001';
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  const t = messages.en;
  for (const id of ['help', 'close']) el(id)?.setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'uk-100k-trap', v: ver, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function formatFieldError(field, reason, pensionMode) {
  if (field === 'salary') {
    return reason === 'above-max'
      ? 'Gross annual salary must be £2,000,000 or less.'
      : 'Enter a valid non-negative salary (£0–£2,000,000).';
  }
  if (field === 'otherIncome') {
    return 'Enter a valid non-negative bonus / other income (£0–£2,000,000).';
  }
  if (field === 'pensionValue') {
    return pensionMode === 'pct'
      ? 'Enter a valid pension percentage between 0% and 100%.'
      : 'Enter a valid pension amount between £0 and £500,000.';
  }
  if (field === 'childcarePerChild') {
    return 'Enter a valid annual childcare value (£0–£30,000).';
  }
  return 'Enter a valid value to resume calculation.';
}

function clearFieldErrors() {
  for (const inputId of Object.values(FIELD_INPUT_MAP)) {
    const input = el(inputId);
    if (!input) continue;
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
    el(inputId + 'Error')?.remove();
  }
}

function showFieldError(field, message) {
  clearFieldErrors();
  const inputId = FIELD_INPUT_MAP[field];
  const input = inputId ? el(inputId) : null;
  if (!input) return;
  const errId = inputId + 'Error';
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-errormessage', errId);
  const note = document.createElement('small');
  note.id = errId;
  note.className = 'field-error';
  note.setAttribute('role', 'alert');
  note.textContent = message;
  const anchor = input.closest('.money-row') || input;
  anchor.insertAdjacentElement('afterend', note);
}

function toggleDerivedResults(hidden) {
  const verdict = el('verdictCard');
  const tableWrap = document.querySelector('.table-wrap');
  const chartCard = document.querySelector('.chart-card');
  const actions = document.querySelector('.result-actions');
  const banner = el('invalidBanner');
  if (verdict) verdict.hidden = hidden;
  if (tableWrap) tableWrap.hidden = hidden;
  if (chartCard) chartCard.hidden = hidden;
  if (actions) actions.hidden = hidden;
  if (banner) banner.hidden = !hidden;
  for (const id of ['applySacrifice', 'copySummary', 'shareLink', 'helpShare']) {
    const btn = el(id);
    if (btn && hidden) btn.disabled = true;
  }
}

function syncPresetPressed() {
  for (const [id, preset] of Object.entries(PRESET_SCENARIOS)) {
    const btn = el(id);
    if (!btn) continue;
    const match = draftOverrides.size === 0 &&
      Object.keys(preset).every(k => Number.isFinite(preset[k]) ? Math.abs(Number(state[k]) - preset[k]) < 0.005 : state[k] === preset[k]);
    btn.setAttribute('aria-pressed', String(match));
  }
}

function syncInputControls() {
  el('regionEwni').setAttribute('aria-pressed', String(state.region === 'ewni'));
  el('regionScotland').setAttribute('aria-pressed', String(state.region === 'scotland'));

  const salaryVal = Math.round(state.salary);
  if (!draftOverrides.has('salary') && document.activeElement !== el('salaryInput')) {
    el('salaryInput').value = String(salaryVal);
  }
  el('salaryRange').value = String(Math.min(180000, Math.max(60000, salaryVal)));
  el('salaryReadout').textContent = draftOverrides.has('salary') ? '—' : fmtGBP(salaryVal);

  el('pensionUnitPct').setAttribute('aria-pressed', String(state.pensionMode === 'pct'));
  el('pensionUnitAmt').setAttribute('aria-pressed', String(state.pensionMode === 'amount'));
  el('pensionPrefix').textContent = state.pensionMode === 'pct' ? '%' : '£';
  el('pensionInput').max = state.pensionMode === 'pct' ? '100' : '500000';
  el('pensionInput').step = state.pensionMode === 'pct' ? '0.5' : '250';
  if (!draftOverrides.has('pensionValue') && document.activeElement !== el('pensionInput')) {
    el('pensionInput').value = String(state.pensionValue);
  }

  el('methodSacrifice').setAttribute('aria-pressed', String(state.pensionMethod === 'sacrifice'));
  el('methodRelief').setAttribute('aria-pressed', String(state.pensionMethod === 'relief'));
  el('methodNote').textContent = state.pensionMethod === 'sacrifice'
    ? 'Reduces gross pay before tax & Employee NI (saves 2%–8% NI).'
    : '20% basic relief added inside pension pot; claim higher/additional relief via Self Assessment (no NI saved).';

  for (const [n, id] of [[0, 'child0'], [1, 'child1'], [2, 'child2'], [3, 'child3']]) {
    el(id).setAttribute('aria-pressed', String(state.children === n));
  }
  el('childValueReadout').textContent = draftOverrides.has('childcarePerChild')
    ? '—'
    : (state.children > 0
      ? `${fmtGBP(state.children * state.childcarePerChild)}/yr total`
      : 'No childcare cliff');

  if (!draftOverrides.has('otherIncome') && document.activeElement !== el('otherIncomeInput')) {
    el('otherIncomeInput').value = String(Math.round(state.otherIncome));
  }
  if (!draftOverrides.has('childcarePerChild') && document.activeElement !== el('childValueInput')) {
    el('childValueInput').value = String(Math.round(state.childcarePerChild));
  }
  syncPresetPressed();
}

function renderChart(analysis) {
  const svg = el('cliffChart');
  if (!svg) return;
  const { points, minGross, maxGross } = analysis.curve;
  const w = 560;
  const h = 190;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const ys = points.map(p => p.netCashWithChildcare);
  const yMin = Math.floor(Math.min(...ys) / 5000) * 5000;
  const yMax = Math.ceil(Math.max(...ys) / 5000) * 5000 || yMin + 10000;

  const xPos = g => padL + ((g - minGross) / (maxGross - minGross)) * plotW;
  const yPos = v => padT + (1 - (v - yMin) / Math.max(1, yMax - yMin)) * plotH;

  const trapX1 = xPos(100000);
  const trapX2 = xPos(125140);

  let d = '';
  points.forEach((p, idx) => {
    d += (idx === 0 ? 'M' : 'L') + xPos(p.gross).toFixed(1) + ',' + yPos(p.netCashWithChildcare).toFixed(1);
  });

  const curG = Math.min(maxGross, Math.max(minGross, analysis.current.totalGrossIncome));
  const curCx = xPos(curG);
  const curCy = yPos(analysis.current.netCashWithChildcare);

  const optCx = xPos(Math.min(maxGross, Math.max(minGross, analysis.target.adjustedNetIncome + analysis.current.totalPensionGross)));
  const optCy = yPos(analysis.target.netCashWithChildcare);

  const ticksX = [80000, 100000, 125140, 150000];
  const gridLines = [yMin, (yMin + yMax) / 2, yMax].map(val => {
    const y = yPos(val).toFixed(1);
    return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#dfdcd2" stroke-width="1" />` +
      `<text x="${padL - 6}" y="${Number(y) + 4}" text-anchor="end" font-size="11" fill="#5a665d">£${Math.round(val / 1000)}k</text>`;
  }).join('');

  const xLabels = ticksX.map(g => {
    const x = xPos(g).toFixed(1);
    const lbl = g === 125140 ? '£125.1k' : `£${Math.round(g / 1000)}k`;
    return `<text x="${x}" y="${h - 8}" text-anchor="middle" font-size="11" fill="#5a665d">${lbl}</text>`;
  }).join('');

  svg.innerHTML =
    `<rect x="${trapX1.toFixed(1)}" y="${padT}" width="${(trapX2 - trapX1).toFixed(1)}" height="${plotH}" fill="#9c3d281f" />` +
    gridLines +
    `<line x1="${trapX1.toFixed(1)}" y1="${padT}" x2="${trapX1.toFixed(1)}" y2="${padT + plotH}" stroke="#9c3d28" stroke-dasharray="3 3" stroke-width="1.2" />` +
    `<path d="${d}" fill="none" stroke="#345747" stroke-width="2.5" stroke-linejoin="round" />` +
    `<circle cx="${curCx.toFixed(1)}" cy="${curCy.toFixed(1)}" r="5" fill="#9c3d28" stroke="#fffef9" stroke-width="1.8" />` +
    (analysis.recommendation.needed
      ? `<circle cx="${optCx.toFixed(1)}" cy="${optCy.toFixed(1)}" r="5" fill="#345747" stroke="#fffef9" stroke-width="1.8" />`
      : '') +
    xLabels;
}

function buildCandidateInput() {
  const candidate = { ...state };
  for (const [field, raw] of draftOverrides.entries()) {
    candidate[field] = raw;
  }
  return candidate;
}

function render() {
  syncInputControls();

  const candidate = buildCandidateInput();
  const check = validateInputs(candidate);
  if (!check.ok) {
    lastAnalysis = null;
    const msg = formatFieldError(check.errorField, check.reason, state.pensionMode);
    showFieldError(check.errorField, msg);
    const bannerText = el('invalidBannerText');
    if (bannerText) bannerText.textContent = msg;
    el('pensionGrossHint').textContent = '—';
    toggleDerivedResults(true);
    return;
  }

  clearFieldErrors();
  toggleDerivedResults(false);
  for (const id of ['copySummary', 'shareLink', 'helpShare']) {
    const btn = el(id);
    if (btn) btn.disabled = false;
  }

  const res = analyseScenario(state);
  lastAnalysis = res;
  const { current, target, marginal, recommendation: rec } = res;

  el('pensionGrossHint').textContent = `= ${fmtGBP(current.totalPensionGross)}/yr`;

  const card = el('verdictCard');
  const badge = el('statusBadge');
  const headline = el('verdictHeadline');
  const subline = el('verdictSubline');
  const impact = el('verdictImpact');
  const capNotice = el('capNotice');
  const applyBtn = el('applySacrifice');

  el('marginalBadge').textContent = `Marginal: ${(marginal.combinedMarginal * 100).toFixed(1)}%`;

  if (!rec.needed) {
    card.dataset.state = 'safe';
    const headroom = Math.max(0, 100000 - current.adjustedNetIncome);
    const exactThreshold = headroom < 0.005;
    badge.textContent = exactThreshold ? 'At £100k — Threshold Met' : 'Below £100k — Safe';
    headline.textContent = `ANI: ${fmtGBP(current.adjustedNetIncome)}`;
    subline.textContent = exactThreshold
      ? 'Exactly at the £100,000 threshold (no headroom left — any extra taxable income triggers the trap).'
      : `${fmtGBP(headroom)} headroom below the £100,000 Personal Allowance & childcare cliff.`;
    impact.textContent = state.children > 0
      ? `Full £12,570 Personal Allowance and ${fmtGBP(current.childcareKept)}/yr childcare support kept.`
      : 'Full £12,570 Personal Allowance preserved.';
    applyBtn.disabled = true;
    applyBtn.textContent = exactThreshold ? 'Exactly at £100,000 threshold' : 'Already below £100,000';
  } else {
    card.dataset.state = current.aboveTaperZone ? 'above' : 'trap';
    const trapPct = state.region === 'scotland' ? '67.5%' : '60%';
    badge.textContent = current.aboveTaperZone
      ? (state.children > 0 ? 'PA Zeroed + Childcare Lost' : 'Personal Allowance Zeroed')
      : (state.children > 0 ? `${trapPct} Tax Trap + Childcare Cliff` : `${trapPct} Marginal Tax Trap`);
    const actionVerb = state.pensionMethod === 'sacrifice' ? 'Sacrifice' : 'Contribute';
    headline.textContent = `${actionVerb} +${fmtGBP(rec.extraGross)}/yr`;
    subline.textContent = state.pensionMethod === 'sacrifice'
      ? `Extra ${fmtGBP(rec.extraMonthlyGross)}/mo (${rec.extraPctOfSalary.toFixed(1)}% of salary) restores Adjusted Net Income to £100,000.`
      : `Add ${fmtGBP(rec.extraReliefNetCash)}/yr net (${fmtGBP(rec.extraGross)} gross with 20% relief) to restore £100,000 ANI.`;

    if (rec.netCashGainWithChildcare >= 0) {
      impact.textContent = `Net cash improves by ${fmtSignedGBP(rec.netCashGainWithChildcare)}/yr while adding ${fmtGBP(rec.extraGross)} to your pension (${fmtGBP(rec.taxSaved + rec.niSaved)} tax/NI saved + ${fmtGBP(rec.childcareRestored)} childcare).`;
    } else {
      impact.textContent = `Take-home drops by only ${fmtGBP(Math.abs(rec.netCashGainWithChildcare))}/yr to put ${fmtGBP(rec.extraGross)} into your pension (${fmtGBP(rec.taxSaved + rec.niSaved)} tax & NI saved).`;
    }
    applyBtn.disabled = false;
    applyBtn.textContent = state.pensionMethod === 'sacrifice'
      ? `Apply +${fmtGBP(rec.extraGross)} Sacrifice`
      : `Apply +${fmtGBP(rec.extraGross)} Gross`;
  }

  const warnings = [];
  if (rec.capWarning) {
    warnings.push('Excess above £100k exceeds remaining sacrificeable salary; non-salary income requires a Personal Pension / Gift Aid contribution.');
  }
  if (current.exceedsAnnualAllowance || (rec.needed && rec.targetAnnualAllowanceExceeded)) {
    warnings.push('Total pension input exceeds the £60,000 standard Annual Allowance (unused carry-forward from prior 3 tax years may apply).');
  }
  capNotice.hidden = warnings.length === 0;
  capNotice.textContent = warnings.join(' ');

  el('curGross').textContent = fmtGBP(current.totalGrossIncome);
  el('optGross').textContent = fmtGBP(target.totalGrossIncome);
  el('curPension').textContent = fmtGBP(current.totalPensionGross);
  el('optPension').textContent = fmtGBP(target.totalPensionGross);
  el('curAni').textContent = fmtGBP(current.adjustedNetIncome);
  el('optAni').textContent = fmtGBP(target.adjustedNetIncome);
  el('curPa').textContent = fmtGBP(current.personalAllowance);
  el('optPa').textContent = fmtGBP(target.personalAllowance);
  el('curTax').textContent = fmtGBP(current.incomeTax);
  el('optTax').textContent = fmtGBP(target.incomeTax);
  el('curNi').textContent = fmtGBP(current.ni);
  el('optNi').textContent = fmtGBP(target.ni);
  el('curChildcare').textContent = fmtGBP(current.childcareKept);
  el('optChildcare').textContent = fmtGBP(target.childcareKept);
  el('curCash').textContent = fmtGBP(current.netCashWithChildcare);
  el('optCash').textContent = fmtGBP(target.netCashWithChildcare);
  el('curWealth').textContent = fmtGBP(current.totalWealth);
  el('optWealth').textContent = fmtGBP(target.totalWealth);

  renderChart(res);
  saveState(state);
}

function setState(patch, clearDraftFields = null) {
  if (clearDraftFields === 'all') {
    draftOverrides.clear();
  } else if (Array.isArray(clearDraftFields)) {
    for (const f of clearDraftFields) draftOverrides.delete(f);
  }
  state = sanitizeState({ ...state, ...patch });
  render();
}

function handleNumericDraft(field, rawValue) {
  const raw = String(rawValue ?? '');
  draftOverrides.set(field, raw);
  const candidate = buildCandidateInput();
  const check = validateInputs(candidate);
  if (check.ok) {
    draftOverrides.delete(field);
    state = sanitizeState({ ...state, [field]: Number(raw.replaceAll(',', '').trim()) });
  }
  render();
}

function buildTextSummary(res) {
  const { input, current, target, recommendation: rec } = res;
  const lines = [
    `UK £100k Tax Trap & Childcare (${res.taxYear} · ${TAX_2026_27.regions[input.region].label})`,
    `Gross income: ${fmtGBP(current.totalGrossIncome)} | Current pension: ${fmtGBP(current.totalPensionGross)} (${input.pensionMethod === 'sacrifice' ? 'Salary Sacrifice' : 'Relief at Source'})`,
    `Current Adjusted Net Income: ${fmtGBP(current.adjustedNetIncome)} | Marginal rate: ${(res.marginal.combinedMarginal * 100).toFixed(1)}%`
  ];
  if (rec.needed) {
    lines.push(
      `Recommended extra pension: +${fmtGBP(rec.extraGross)}/yr (${fmtGBP(rec.extraMonthlyGross)}/mo) to restore ANI to £100,000`,
      `Tax & NI saved: ${fmtGBP(rec.taxSaved + rec.niSaved)} | Childcare restored: ${fmtGBP(rec.childcareRestored)}`,
      `Take-home + Childcare: ${fmtGBP(current.netCashWithChildcare)} → ${fmtGBP(target.netCashWithChildcare)} (${fmtSignedGBP(rec.netCashGainWithChildcare)}/yr)`
    );
  } else {
    lines.push(`Status: Already at or below £100,000 ANI (${fmtGBP(100000 - current.adjustedNetIncome)} headroom).`);
  }
  lines.push('Local estimate only — not formal tax or legal advice.');
  return lines.join('\n');
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Fallback to execCommand selection copy. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

async function copyText(text, okMsg) {
  try {
    if (navigator.clipboard?.writeText || typeof document.execCommand === 'function') {
      await copyWithSelection(text);
      showToast(okMsg);
      return;
    }
  } catch {}
  showToast('Clipboard unavailable in this browser.');
}

async function shareScenario() {
  if (!lastAnalysis || draftOverrides.size > 0) return;
  const url = buildShareUrl(state);
  const summary = buildTextSummary(lastAnalysis);
  if (navigator.share) {
    try {
      await navigator.share({
        title: '£100k Tax Trap & Childcare',
        text: summary,
        url
      });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  await copyText(summary + '\n' + url, 'Scenario summary & link copied.');
}

// Wire controls
el('help').onclick = () => dialog.showModal();
el('regionEwni').onclick = () => setState({ region: 'ewni' });
el('regionScotland').onclick = () => setState({ region: 'scotland' });

el('salaryInput').addEventListener('input', e => handleNumericDraft('salary', e.target.value));
el('salaryRange').addEventListener('input', e => {
  draftOverrides.delete('salary');
  state = sanitizeState({ ...state, salary: Number(e.target.value) });
  el('salaryInput').value = String(Math.round(state.salary));
  render();
});
el('otherIncomeInput').addEventListener('input', e => handleNumericDraft('otherIncome', e.target.value));
el('childValueInput').addEventListener('input', e => handleNumericDraft('childcarePerChild', e.target.value));
el('pensionInput').addEventListener('input', e => handleNumericDraft('pensionValue', e.target.value));

el('pensionUnitPct').onclick = () => {
  if (state.pensionMode === 'pct') return;
  const pct = state.salary > 0 ? Math.round((state.pensionValue / state.salary) * 1000) / 10 : 0;
  setState({ pensionMode: 'pct', pensionValue: Math.min(100, Math.max(0, pct)) }, ['pensionValue']);
};
el('pensionUnitAmt').onclick = () => {
  if (state.pensionMode === 'amount') return;
  const amt = Math.round(state.salary * (state.pensionValue / 100));
  setState({ pensionMode: 'amount', pensionValue: amt }, ['pensionValue']);
};
el('methodSacrifice').onclick = () => setState({ pensionMethod: 'sacrifice' });
el('methodRelief').onclick = () => setState({ pensionMethod: 'relief' });

el('child0').onclick = () => setState({ children: 0 });
el('child1').onclick = () => setState({ children: 1 });
el('child2').onclick = () => setState({ children: 2 });
el('child3').onclick = () => setState({ children: 3 });

el('val2k').onclick = () => setState({ childcarePerChild: 2000 }, ['childcarePerChild']);
el('val6500').onclick = () => setState({ childcarePerChild: 6500 }, ['childcarePerChild']);
el('val10k').onclick = () => setState({ childcarePerChild: 10000 }, ['childcarePerChild']);

el('preset105k').onclick = () => setState(PRESET_SCENARIOS.preset105k, 'all');
el('preset120k').onclick = () => setState(PRESET_SCENARIOS.preset120k, 'all');
el('presetScotland').onclick = () => setState(PRESET_SCENARIOS.presetScotland, 'all');

el('reset').onclick = () => {
  const prev = { ...state };
  draftOverrides.clear();
  state = cloneDefault();
  render();
  showToast('Reset to default scenario.', 4000, () => {
    draftOverrides.clear();
    state = prev;
    render();
  });
};

el('applySacrifice').onclick = () => {
  if (!lastAnalysis?.recommendation.needed || draftOverrides.size > 0) return;
  const prev = { ...state };
  const targetTotal = Math.round(lastAnalysis.target.totalPensionGross * 100) / 100;
  setState({
    pensionMode: 'amount',
    pensionValue: targetTotal
  }, ['pensionValue']);
  showToast(`Pension updated to ${fmtGBP(targetTotal)}/yr.`, 4500, () => {
    draftOverrides.clear();
    state = prev;
    render();
  });
};

el('copySummary').onclick = () => {
  if (lastAnalysis && draftOverrides.size === 0) copyText(buildTextSummary(lastAnalysis), 'Breakdown copied.');
};
el('shareLink').onclick = shareScenario;
el('helpShare').onclick = shareScenario;

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

initStaticText();
render();
