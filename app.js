'use strict';

const el = id => document.getElementById(id);
const STATE_KEY = 'ie-bik-car.state.v1';
const CAT_IDS = ['catA1', 'catA', 'catB', 'catC', 'catD', 'catE'];
const BAND_IDS = ['band0Btn', 'band1Btn', 'band2Btn', 'band3Btn'];

const DEFAULT_STATE = () => ({
  taxYear: 2026,
  omvEur: 52000,
  category: 'A1',
  annualKm: 30000,
  partYear: false,
  availFrom: '2026-01-01',
  availTo: '2026-12-31',
  contribEur: 0,
  taxPreset: 'higher',
  itBps: 4000,
  uscBps: 800,
  prsiBps: 435
});

let state = loadState();
let inputDraft = { omvRaw: null, kmRaw: null, contribRaw: null, badField: null };
let undoSnapshot = null;
let toastTimer = 0;

function loadState() {
  const base = DEFAULT_STATE();
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      taxYear: Number(parsed.taxYear) === 2025 ? 2025 : 2026,
      omvEur: Number.isFinite(Number(parsed.omvEur)) ? Math.max(0, Number(parsed.omvEur)) : base.omvEur,
      category: CO2_CATEGORIES[parsed.category] ? parsed.category : base.category,
      annualKm: Number.isFinite(Number(parsed.annualKm)) ? Math.max(0, Math.round(Number(parsed.annualKm))) : base.annualKm,
      partYear: Boolean(parsed.partYear),
      availFrom: typeof parsed.availFrom === 'string' ? parsed.availFrom : base.availFrom,
      availTo: typeof parsed.availTo === 'string' ? parsed.availTo : base.availTo,
      contribEur: Number.isFinite(Number(parsed.contribEur)) ? Math.max(0, Number(parsed.contribEur)) : 0,
      taxPreset: ['higher', 'middle', 'off', 'custom'].includes(parsed.taxPreset) ? parsed.taxPreset : 'higher',
      itBps: Number.isFinite(Number(parsed.itBps)) ? Math.max(0, Number(parsed.itBps)) : base.itBps,
      uscBps: Number.isFinite(Number(parsed.uscBps)) ? Math.max(0, Number(parsed.uscBps)) : base.uscBps,
      prsiBps: Number.isFinite(Number(parsed.prsiBps)) ? Math.max(0, Number(parsed.prsiBps)) : base.prsiBps
    };
  } catch {
    return base;
  }
}

function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {}
}

function isCalculatorDirty() {
  return state.omvEur > 0 && JSON.stringify(state) !== JSON.stringify(DEFAULT_STATE());
}

const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (toastUndo) {
    if (typeof options.onUndo === 'function') {
      toastUndo.hidden = false;
      toastUndo.onclick = () => {
        clearTimeout(toastTimer);
        hideToast();
        options.onUndo();
      };
    } else {
      toastUndo.hidden = true;
      toastUndo.onclick = null;
    }
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, options.durationMs || (options.onUndo ? 4500 : 1800));
}

function hideToast() {
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function initI18nAndMeta() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  el('version').textContent = RELEASE;

  // R127: Single-language [en] hides #language everywhere; keep option wiring ready if expanded later.
  const langRow = el('langRow');
  const language = el('language');
  if (langRow) langRow.hidden = true;
  if (language) {
    language.hidden = true;
    language.add(new Option(t.name, 'en'));
    language.value = 'en';
  }

  for (const id of ['help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    if (t[node.dataset.text]) node.textContent = t[node.dataset.text];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
    const params = new URLSearchParams({ app: 'ie-bik-car', v: ver, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  // R130: Check LAW_META.reviewDue and show subtle yellow banner when overdue (calculation stays open).
  const banner = el('lawReviewBanner');
  if (banner) banner.hidden = !isLawReviewDue(new Date());
}

function syncInputsFromState() {
  el('year2026').classList.toggle('is-selected', state.taxYear === 2026);
  el('year2026').setAttribute('aria-pressed', String(state.taxYear === 2026));
  el('year2025').classList.toggle('is-selected', state.taxYear === 2025);
  el('year2025').setAttribute('aria-pressed', String(state.taxYear === 2025));

  if (inputDraft.omvRaw === null && inputDraft.badField !== 'omvEur') {
    el('omvInput').value = state.omvEur === 0 ? '' : String(state.omvEur);
  }
  if (inputDraft.kmRaw === null && inputDraft.badField !== 'annualKm') {
    el('kmInput').value = String(state.annualKm);
  }
  el('kmSlider').value = String(Math.min(200000, state.annualKm));
  if (inputDraft.contribRaw === null && inputDraft.badField !== 'contribEur') {
    el('contribInput').value = state.contribEur === 0 ? '' : String(state.contribEur);
  }

  for (const id of CAT_IDS) {
    const btn = el(id);
    if (!btn) continue;
    const active = btn.dataset.cat === state.category;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-pressed', String(active));
  }
  const catA1Span = el('catA1').querySelector('span');
  if (catA1Span) catA1Span.textContent = state.taxYear === 2025 ? '0 g/km (Cat A)' : '0 g/km · EV';

  el('partYearToggle').checked = state.partYear;
  el('partYearFields').hidden = !state.partYear;
  el('availFrom').min = `${state.taxYear}-01-01`;
  el('availFrom').max = `${state.taxYear}-12-31`;
  el('availTo').min = `${state.taxYear}-01-01`;
  el('availTo').max = `${state.taxYear}-12-31`;
  el('availFrom').value = state.availFrom;
  el('availTo').value = state.availTo;

  el('taxHigher').classList.toggle('is-selected', state.taxPreset === 'higher');
  el('taxHigher').setAttribute('aria-pressed', String(state.taxPreset === 'higher'));
  el('taxMiddle').classList.toggle('is-selected', state.taxPreset === 'middle');
  el('taxMiddle').setAttribute('aria-pressed', String(state.taxPreset === 'middle'));
  el('taxOff').classList.toggle('is-selected', state.taxPreset === 'off');
  el('taxOff').setAttribute('aria-pressed', String(state.taxPreset === 'off'));

  el('itSelect').value = String(state.itBps);
  el('uscSelect').value = String(state.uscBps);
  el('prsiSelect').value = String(state.prsiBps);
  el('customTaxGrid').hidden = state.taxPreset === 'off';
}

function getEvalPayload(overrideTaxYear) {
  return {
    ...state,
    taxYear: overrideTaxYear ?? state.taxYear,
    omvEur: inputDraft.badField === 'omvEur' ? 'invalid' : (inputDraft.omvRaw !== null ? inputDraft.omvRaw : state.omvEur),
    annualKm: inputDraft.badField === 'annualKm' ? 'invalid' : (inputDraft.kmRaw !== null ? inputDraft.kmRaw : state.annualKm),
    contribEur: inputDraft.badField === 'contribEur' ? 'invalid' : (inputDraft.contribRaw !== null ? inputDraft.contribRaw : state.contribEur),
    availableFrom: state.availFrom,
    availableTo: state.availTo,
    includeMatrix: true
  };
}

function clearDrafts() {
  inputDraft = { omvRaw: null, kmRaw: null, contribRaw: null, badField: null };
}

function invalidMessageFor(res) {
  if (res.errorField === 'omvEur') return 'Invalid OMV — enter €0 to €1,000,000 (max 2 decimals).';
  if (res.errorField === 'annualKm') return 'Invalid mileage — enter a whole number from 0 to 200,000 km.';
  if (res.errorField === 'contribEur') return 'Invalid contribution — enter €0 to €1,000,000 (max 2 decimals).';
  return 'Check highlighted input values to calculate BIK.';
}

function render() {
  const res = calculateBik(getEvalPayload());
  const altYear = state.taxYear === 2026 ? 2025 : 2026;
  const { universalCapCents, evCapCents } = getOmvReductionCaps(state.taxYear, state.category);
  const maxRelief = formatEurFromCents(universalCapCents + evCapCents);
  el('co2ReliefNote').textContent = totalReliefNote(state.category, state.taxYear, maxRelief);

  const shortCatLabel = state.taxYear === 2025 && state.category === 'A1' ? 'Cat A (0 g/km EV)' : `Cat ${state.category}`;
  const catLabel = state.taxYear === 2025 && state.category === 'A1'
    ? 'Cat A (0 g/km EV)'
    : `Cat ${state.category} (${CO2_CATEGORIES[state.category].range})`;

  if (!res.ok) {
    el('kmBandTag').textContent = 'Check input';
    for (let i = 0; i < BAND_IDS.length; i++) el(BAND_IDS[i]).classList.remove('is-selected');
    el('activeDaysNote').textContent = `${res.partYear.activeDays} / ${res.partYear.yearDays} days (${res.partYear.clampedFrom} to ${res.partYear.clampedTo})`;
    el('resultEyebrow').textContent = `${state.taxYear} Revenue BIK · ${catLabel} · Input required`;
    el('annualBikValue').textContent = '—';
    el('monthlyBikValue').textContent = '—';
    el('weeklyBikValue').textContent = '—';
    el('msAnnualBik').textContent = '—';
    el('msMonthlyBik').textContent = '—/mo';
    el('msRateBadge').textContent = shortCatLabel;
    el('payrollBox').hidden = true;
    const cliffEl = el('cliffHint');
    cliffEl.className = 'insight-bar';
    cliffEl.textContent = invalidMessageFor(res);
    el('yearCompareHint').textContent = 'Result withheld until input is valid.';
    el('bkOmv').textContent = '—';
    el('bkUniv').textContent = '—';
    el('bkEv').textContent = '—';
    el('bkAdjOmv').textContent = '—';
    el('bkRate').textContent = '—';
    el('bkProRata').textContent = '—';
    el('bkContrib').textContent = '—';
    el('bkTotal').textContent = '—';
    el('matrixHeading').textContent = `${shortCatLabel} Mileage Band Matrix (${state.taxYear})`;
    el('rateMatrix').textContent = '';
    el('printBtn').disabled = true;
    el('copySummaryBtn').disabled = true;
    el('printMeta').textContent = '';
    return;
  }

  el('printBtn').disabled = false;
  el('copySummaryBtn').disabled = false;

  const altRes = calculateBik(getEvalPayload(altYear));
  el('kmBandTag').textContent = `Band ${res.band.id + 1}: ${res.band.label}`;

  for (let i = 0; i < BAND_IDS.length; i++) {
    el(BAND_IDS[i]).classList.toggle('is-selected', res.band.id === i);
  }

  el('activeDaysNote').textContent = `${res.partYear.activeDays} / ${res.partYear.yearDays} days (${res.partYear.clampedFrom} to ${res.partYear.clampedTo})`;
  const taxBadge = res.combinedTaxBps > 0 ? formatPctFromBps(res.combinedTaxBps) : 'BIK only';
  const yrBadge = res.partYear.isFullYear ? 'Full yr' : `${res.partYear.activeDays}d`;
  el('optionsBadge').textContent = `${yrBadge} · ${taxBadge}`;

  const rateText = formatPctFromBps(res.rateBps);
  el('resultEyebrow').textContent = `${res.taxYear} Revenue BIK · ${catLabel} · ${rateText} Rate`;

  const annualStr = formatEurFromCents(res.annualBikCents);
  const monthlyStr = formatEurFromCents(res.monthlyBikCents);
  const weeklyStr = formatEurFromCents(res.weeklyBikCents);

  el('annualBikValue').textContent = annualStr;
  el('monthlyBikValue').textContent = monthlyStr;
  el('weeklyBikValue').textContent = weeklyStr;

  el('msAnnualBik').textContent = annualStr;
  el('msMonthlyBik').textContent = `${monthlyStr}/mo`;
  el('msRateBadge').textContent = `${rateText} · ${shortCatLabel}`;

  const payrollBox = el('payrollBox');
  if (res.combinedTaxBps > 0) {
    payrollBox.hidden = false;
    el('payrollLabel').textContent = `Est. Payroll Tax (${formatPctFromBps(res.combinedTaxBps)})`;
    el('payrollAnnual').textContent = `${formatEurFromCents(res.estAnnualTaxCents)} / yr`;
    el('payrollMonthly').textContent = `(${formatEurFromCents(res.estMonthlyTaxCents)} / mo)`;
  } else {
    payrollBox.hidden = true;
  }

  const cliffEl = el('cliffHint');
  if (res.omvCents === 0) {
    cliffEl.className = 'insight-bar is-optimal';
    cliffEl.textContent = 'Enter an Original Market Value (OMV) to view mileage band savings.';
  } else if (res.adjustedOmvCents === 0) {
    cliffEl.className = 'insight-bar is-optimal';
    cliffEl.textContent = `OMV (${formatEurFromCents(res.omvCents)}) is fully covered by the ${maxRelief} reduction — €0.00 taxable BIK.`;
  } else if (res.nextBandHint) {
    cliffEl.className = 'insight-bar';
    cliffEl.textContent = `${res.nextBandHint.kmNeeded.toLocaleString('en-IE')} km more business travel reaches the ${formatPctFromBps(res.nextBandHint.nextRateBps)} band (−${formatEurFromCents(res.nextBandHint.savingCents)}/yr BIK).`;
  } else {
    cliffEl.className = 'insight-bar is-optimal';
    cliffEl.textContent = `Lowest mileage tier reached (${rateText} at 48,001+ km permanent threshold).`;
  }

  const cmpEl = el('yearCompareHint');
  if (altRes.ok) {
    const deltaCents = res.annualBikCents - altRes.annualBikCents;
    if (deltaCents === 0) {
      cmpEl.textContent = `${altYear} comparison: identical ${formatEurFromCents(altRes.annualBikCents)}/yr BIK.`;
    } else {
      const sign = deltaCents > 0 ? '+' : '−';
      cmpEl.textContent = `vs ${altYear}: ${formatEurFromCents(altRes.annualBikCents)}/yr (${sign}${formatEurFromCents(Math.abs(deltaCents))}/yr in ${res.taxYear}).`;
    }
  } else {
    cmpEl.textContent = '';
  }

  // Ledger breakdown
  el('bkOmv').textContent = formatEurFromCents(res.omvCents);
  el('bkUnivLabel').textContent = res.categoryCode === 'E' ? 'Universal OMV reduction (Cat E: none)' : 'Universal OMV reduction (Cat A1–D)';
  el('bkUniv').textContent = `−${formatEurFromCents(res.universalReliefCents)}`;
  el('bkEvRow').hidden = res.categoryCode !== 'A1';
  el('bkEvLabel').textContent = `EV-specific OMV relief (${res.taxYear})`;
  el('bkEv').textContent = `−${formatEurFromCents(res.evReliefCents)}`;
  el('bkAdjOmv').textContent = formatEurFromCents(res.adjustedOmvCents);
  el('bkRateLabel').textContent = `BIK rate (${res.band.label})`;
  el('bkRate').textContent = rateText;

  el('bkProRataRow').hidden = res.partYear.isFullYear;
  el('bkProRataLabel').textContent = `Part-year pro-rata (${res.partYear.activeDays} / ${res.partYear.yearDays} days)`;
  el('bkProRata').textContent = formatEurFromCents(res.proRataBikCents);

  el('bkContribRow').hidden = res.contribCents === 0;
  el('bkContrib').textContent = `−${formatEurFromCents(res.appliedContribCents)}`;
  el('bkTotal').textContent = annualStr;

  // Rate matrix (single-engine: values come directly from CalculatorKit DAG evaluations)
  el('matrixHeading').textContent = `${res.taxYear === 2025 && res.categoryCode === 'A1' ? 'Cat A (0 g/km EV)' : 'Category ' + res.categoryCode} Mileage Band Matrix (${res.taxYear})`;
  const matrix = el('rateMatrix');
  matrix.textContent = '';
  for (const row of res.matrixRows) {
    const cell = document.createElement('div');
    cell.className = 'matrix-cell' + (row.bandId === res.band.id ? ' is-active' : '');
    cell.setAttribute('role', 'row');
    cell.innerHTML = `<span class="mc-band">${row.shortLabel}</span><strong class="mc-rate">${formatPctFromBps(row.rateBps)}</strong><span class="mc-bik">${formatEurFromCents(row.annualBikCents)}</span>`;
    matrix.appendChild(cell);
  }

  el('printMeta').textContent = `Tax Year ${res.taxYear} · OMV ${formatEurFromCents(res.omvCents)} · ${catLabel} · ${res.annualKm.toLocaleString('en-IE')} km/yr · ${LAW_META.authority}`;
}

function totalReliefNote(cat, year, maxRelief) {
  if (cat === 'E') return 'No OMV reduction for Cat E';
  if (cat === 'A1') return `Up to ${maxRelief} OMV relief (${year})`;
  return `${maxRelief} universal OMV relief`;
}

function switchTab(tabId) {
  const isCalc = tabId === 'tabCalc';
  el('tabCalc').setAttribute('aria-selected', String(isCalc));
  el('tabBreakdown').setAttribute('aria-selected', String(!isCalc));
  el('panelCalc').classList.toggle('is-active', isCalc);
  el('panelBreakdown').classList.toggle('is-active', !isCalc);
}

function setTaxYear(year) {
  const prev = state.taxYear;
  state.taxYear = year === 2025 ? 2025 : 2026;
  if (state.availFrom.startsWith(`${prev}-`)) state.availFrom = `${state.taxYear}${state.availFrom.slice(4)}`;
  if (state.availTo.startsWith(`${prev}-`)) state.availTo = `${state.taxYear}${state.availTo.slice(4)}`;
  if (state.taxPreset === 'higher' || state.taxPreset === 'middle') {
    state.prsiBps = state.taxYear === 2025 ? 410 : 435;
  }
  syncInputsFromState();
  saveState();
  render();
}

function applyPreset(omvEur, category, annualKm, label) {
  clearDrafts();
  state.omvEur = omvEur;
  state.category = category;
  state.annualKm = annualKm;
  syncInputsFromState();
  saveState();
  render();
  showToast(label);
}

function buildTextSummary() {
  const res = calculateBik(getEvalPayload());
  if (!res.ok) return '';
  return [
    `IE Company Car BIK (${res.taxYear})`,
    `OMV: ${formatEurFromCents(res.omvCents)} | CO2: Cat ${res.categoryCode} (${res.category.range})`,
    `Business mileage: ${res.annualKm.toLocaleString('en-IE')} km (${res.band.label})`,
    `Adjusted OMV: ${formatEurFromCents(res.adjustedOmvCents)} | BIK Rate: ${formatPctFromBps(res.rateBps)}`,
    `Taxable BIK: ${formatEurFromCents(res.annualBikCents)}/yr (${formatEurFromCents(res.monthlyBikCents)}/mo | ${formatEurFromCents(res.weeklyBikCents)}/wk)`,
    res.combinedTaxBps > 0 ? `Est. Payroll Tax (${formatPctFromBps(res.combinedTaxBps)}): ${formatEurFromCents(res.estAnnualTaxCents)}/yr (${formatEurFromCents(res.estMonthlyTaxCents)}/mo)` : null,
    `Source: Revenue Commissioners (Ireland) TDM Part 05-01-01b — local estimate only.`
  ].filter(Boolean).join('\n');
}

async function copyText(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
  } catch {
    showToast(failMsg);
  }
}

function wireEvents() {
  el('tabCalc').onclick = () => switchTab('tabCalc');
  el('tabBreakdown').onclick = () => switchTab('tabBreakdown');

  el('year2026').onclick = () => setTaxYear(2026);
  el('year2025').onclick = () => setTaxYear(2025);

  el('presetEv').onclick = () => applyPreset(52000, 'A1', 30000, 'Loaded EV example (€52k · Cat A1 · 30k km).');
  el('presetPhev').onclick = () => applyPreset(48000, 'A', 22000, 'Loaded PHEV example (€48k · Cat A · 22k km).');
  el('presetIce').onclick = () => applyPreset(42000, 'C', 18000, 'Loaded Petrol example (€42k · Cat C · 18k km).');

  el('resetBtn').onclick = () => {
    undoSnapshot = { ...state };
    clearDrafts();
    state = { ...DEFAULT_STATE(), omvEur: 0, annualKm: 0, contribEur: 0, partYear: false };
    syncInputsFromState();
    saveState();
    render();
    showToast(messages.en.resetDone, {
      onUndo: () => {
        if (!undoSnapshot) return;
        clearDrafts();
        state = { ...undoSnapshot };
        undoSnapshot = null;
        syncInputsFromState();
        saveState();
        render();
        showToast(messages.en.restored);
      }
    });
  };

  el('omvInput').oninput = () => {
    const inp = el('omvInput');
    if (inp.validity?.badInput) {
      inputDraft.badField = 'omvEur';
      render();
      return;
    }
    if (inputDraft.badField === 'omvEur') inputDraft.badField = null;
    const raw = inp.value.trim();
    inputDraft.omvRaw = raw === '' ? '0' : raw;
    const check = calculateBik(getEvalPayload());
    if (check.ok) {
      state.omvEur = check.omvCents / 100;
      if (raw === '') inputDraft.omvRaw = null;
      saveState();
    }
    render();
  };

  for (const id of CAT_IDS) {
    const btn = el(id);
    if (!btn) continue;
    btn.onclick = () => {
      state.category = btn.dataset.cat;
      syncInputsFromState();
      saveState();
      render();
    };
  }

  el('kmInput').oninput = () => {
    const inp = el('kmInput');
    if (inp.validity?.badInput) {
      inputDraft.badField = 'annualKm';
      render();
      return;
    }
    if (inputDraft.badField === 'annualKm') inputDraft.badField = null;
    const raw = inp.value.trim();
    inputDraft.kmRaw = raw === '' ? '0' : raw;
    const check = calculateBik(getEvalPayload());
    if (check.ok) {
      state.annualKm = check.annualKm;
      el('kmSlider').value = String(Math.min(200000, check.annualKm));
      if (raw === '') inputDraft.kmRaw = null;
      saveState();
    }
    render();
  };

  el('kmSlider').oninput = () => {
    if (inputDraft.badField === 'annualKm') inputDraft.badField = null;
    inputDraft.kmRaw = null;
    const val = Math.max(0, Math.round(Number(el('kmSlider').value) || 0));
    state.annualKm = val;
    el('kmInput').value = String(val);
    saveState();
    render();
  };

  for (const id of BAND_IDS) {
    const btn = el(id);
    btn.onclick = () => {
      if (inputDraft.badField === 'annualKm') inputDraft.badField = null;
      inputDraft.kmRaw = null;
      const km = Number(btn.dataset.km) || 0;
      state.annualKm = km;
      el('kmInput').value = String(km);
      el('kmSlider').value = String(Math.min(200000, km));
      saveState();
      render();
    };
  }

  el('partYearToggle').onchange = () => {
    state.partYear = el('partYearToggle').checked;
    el('partYearFields').hidden = !state.partYear;
    saveState();
    render();
  };

  el('availFrom').onchange = () => {
    state.availFrom = el('availFrom').value || `${state.taxYear}-01-01`;
    saveState();
    render();
  };

  el('availTo').onchange = () => {
    state.availTo = el('availTo').value || `${state.taxYear}-12-31`;
    saveState();
    render();
  };

  el('contribInput').oninput = () => {
    const inp = el('contribInput');
    if (inp.validity?.badInput) {
      inputDraft.badField = 'contribEur';
      render();
      return;
    }
    if (inputDraft.badField === 'contribEur') inputDraft.badField = null;
    const raw = inp.value.trim();
    inputDraft.contribRaw = raw === '' ? '0' : raw;
    const check = calculateBik(getEvalPayload());
    if (check.ok) {
      state.contribEur = check.contribCents / 100;
      if (raw === '') inputDraft.contribRaw = null;
      saveState();
    }
    render();
  };

  const applyTaxPreset = presetKey => {
    const p = TAX_PRESETS[presetKey];
    if (!p) return;
    state.taxPreset = presetKey;
    state.itBps = p.itBps;
    state.uscBps = p.uscBps;
    state.prsiBps = presetKey === 'off' ? 0 : (state.taxYear === 2025 ? 410 : p.prsiBps);
    syncInputsFromState();
    saveState();
    render();
  };

  el('taxHigher').onclick = () => applyTaxPreset('higher');
  el('taxMiddle').onclick = () => applyTaxPreset('middle');
  el('taxOff').onclick = () => applyTaxPreset('off');

  const onCustomTaxChange = () => {
    state.taxPreset = 'custom';
    state.itBps = Number(el('itSelect').value) || 0;
    state.uscBps = Number(el('uscSelect').value) || 0;
    state.prsiBps = Number(el('prsiSelect').value) || 0;
    syncInputsFromState();
    saveState();
    render();
  };
  el('itSelect').onchange = onCustomTaxChange;
  el('uscSelect').onchange = onCustomTaxChange;
  el('prsiSelect').onchange = onCustomTaxChange;

  el('printBtn').onclick = () => {
    if (!calculateBik(getEvalPayload()).ok) return;
    window.print();
  };
  el('copySummaryBtn').onclick = () => {
    const summary = buildTextSummary();
    if (!summary) return;
    copyText(summary, messages.en.summaryCopied, messages.en.copyFailed);
  };

  el('help').onclick = () => dialog.showModal();
  el('close').onclick = () => dialog.close();

  const shareBtn = el('share');
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
      const title = document.title;
      const summary = url ? `${title} — ${url}` : title;
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share(url ? { title, text: title, url } : { title, text: title });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await copyText(summary, messages.en.shareCopied, messages.en.shareFailed);
    };
  }
}

initI18nAndMeta();
syncInputsFromState();
render();
wireEvents();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
