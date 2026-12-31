'use strict';

// Single-engine compatibility adapter backed by calculator-kit (calc-kit.js + calc-descriptor.js).
// Source of truth: tools/calculator-kit/descriptor.json (compiled into calc-descriptor.js).
const _CK = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _DESC = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_CK || !_DESC) {
  throw new Error('ie-bik-car: calc-kit.js and calc-descriptor.js must load before calc.js');
}

const _ENGINE = _CK.createCalculatorEngine(_DESC);

// Preserve original LAW_META contract (including reviewDue: 2027-01-01 without silent deferral).
const LAW_META = Object.freeze({
  region: _DESC.LAW_META.region,
  taxYear: _DESC.LAW_META.taxYear,
  effectiveFrom: _DESC.LAW_META.effectiveFrom,
  reviewDue: _DESC.LAW_META.reviewDue,
  authority: _DESC.LAW_META.authority,
  officialUrl: _DESC.LAW_META.officialUrl
});

const MILEAGE_BANDS = Object.freeze([
  { id: 0, minKm: 0, maxKm: 26000, label: '0 – 26,000 km', shortLabel: '0–26k' },
  { id: 1, minKm: 26001, maxKm: 39000, label: '26,001 – 39,000 km', shortLabel: '26k–39k' },
  { id: 2, minKm: 39001, maxKm: 48000, label: '39,001 – 48,000 km', shortLabel: '39k–48k' },
  { id: 3, minKm: 48001, maxKm: Infinity, label: '48,001+ km', shortLabel: '48k+' }
]);

const _CAT_META = Object.freeze({
  A1: { code: 'A1', range: '0 g/km', title: 'Zero emission (EV)' },
  A: { code: 'A', range: '1–59 g/km', title: 'Ultra-low (PHEV)' },
  B: { code: 'B', range: '60–99 g/km', title: 'Low emission' },
  C: { code: 'C', range: '100–139 g/km', title: 'Mid emission' },
  D: { code: 'D', range: '140–179 g/km', title: 'Higher emission' },
  E: { code: 'E', range: '180+ g/km', title: 'Highest emission' }
});

function _ratesFromParams(paramSet, code) {
  const row = paramSet.categoryTable[code];
  return [Number(row.r0), Number(row.r1), Number(row.r2), Number(row.r3)];
}

const CO2_CATEGORIES = Object.freeze(Object.fromEntries(
  Object.entries(_CAT_META).map(([code, meta]) => [
    code,
    Object.freeze({
      ...meta,
      rates2026: Object.freeze(_ratesFromParams(_DESC.params.ie2026, code)),
      rates2025: Object.freeze(_ratesFromParams(_DESC.params.ie2025, code))
    })
  ])
));

const TAX_PRESETS = Object.freeze({
  higher: { id: 'higher', label: 'Higher (52.35%)', itBps: 4000, uscBps: 800, prsiBps: 435 },
  middle: { id: 'middle', label: 'Standard (27.35%)', itBps: 2000, uscBps: 300, prsiBps: 435 },
  off: { id: 'off', label: 'BIK only', itBps: 0, uscBps: 0, prsiBps: 0 }
});

function _toIsoUtc(dayIndex) {
  return new Date(dayIndex * 86400000).toISOString().slice(0, 10);
}

function parseIsoUtc(ymd) {
  const res = _CK.parseStrictIsoDate(typeof ymd === 'string' ? ymd.trim() : ymd);
  if (res.status !== 'ok') return null;
  return res.value.dayIndex * 86400000;
}

// Preserves original UTC >= reviewDue semantics verified by tools/verify.mjs.
function isLawReviewDue(now = new Date()) {
  const due = _CK.parseStrictIsoDate(LAW_META.reviewDue);
  if (due.status !== 'ok') return false;
  const dt = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(dt.getTime())) return false;
  const todayIso = dt.toISOString().slice(0, 10);
  const today = _CK.parseStrictIsoDate(todayIso);
  if (today.status !== 'ok') return false;
  return today.value.dayIndex >= due.value.dayIndex;
}

function daysInTaxYear(taxYear) {
  const y = Number(taxYear);
  const start = _CK.parseStrictIsoDate(`${y}-01-01`);
  const end = _CK.parseStrictIsoDate(`${y + 1}-01-01`);
  if (start.status !== 'ok' || end.status !== 'ok') return 365;
  return end.value.dayIndex - start.value.dayIndex;
}

function calcActiveDaysUtc(taxYear, fromStr, toStr) {
  const y = Number(taxYear) === 2025 ? 2025 : 2026;
  const yearStart = _CK.parseStrictIsoDate(`${y}-01-01`).value.dayIndex;
  const yearEnd = _CK.parseStrictIsoDate(`${y}-12-31`).value.dayIndex;
  const yearDays = yearEnd - yearStart + 1;

  const parsedFrom = _CK.parseStrictIsoDate(typeof fromStr === 'string' ? fromStr.trim() : fromStr);
  const parsedTo = _CK.parseStrictIsoDate(typeof toStr === 'string' ? toStr.trim() : toStr);
  if (parsedFrom.status !== 'ok' || parsedTo.status !== 'ok') {
    return { activeDays: yearDays, yearDays, clampedFrom: `${y}-01-01`, clampedTo: `${y}-12-31`, isFullYear: true };
  }
  const fromIdx = Math.max(yearStart, Math.min(yearEnd, parsedFrom.value.dayIndex));
  const toIdx = Math.max(yearStart, Math.min(yearEnd, parsedTo.value.dayIndex));
  if (toIdx < fromIdx) {
    return { activeDays: 0, yearDays, clampedFrom: _toIsoUtc(fromIdx), clampedTo: _toIsoUtc(toIdx), isFullYear: false };
  }
  const activeDays = toIdx - fromIdx + 1;
  return {
    activeDays,
    yearDays,
    clampedFrom: _toIsoUtc(fromIdx),
    clampedTo: _toIsoUtc(toIdx),
    isFullYear: activeDays === yearDays
  };
}

function findMileageBand(km) {
  const cleanKm = Math.max(0, Math.round(Number(km) || 0));
  for (const band of MILEAGE_BANDS) {
    if (cleanKm >= band.minKm && cleanKm <= band.maxKm) return band;
  }
  return MILEAGE_BANDS[3];
}

function getOmvReductionCaps(taxYear, categoryCode) {
  const y = Number(taxYear) === 2025 ? 2025 : 2026;
  const paramSet = y === 2025 ? _DESC.params.ie2025 : _DESC.params.ie2026;
  const code = Object.hasOwn(paramSet.categoryTable, categoryCode) ? categoryCode : 'A1';
  const row = paramSet.categoryTable[code];
  return {
    universalCapCents: Number(row.universalCap),
    evCapCents: Number(row.evCap)
  };
}

function _centsToDecimalString(cents) {
  const b = typeof cents === 'bigint' ? cents : BigInt(cents);
  const neg = b < 0n;
  const abs = neg ? -b : b;
  const whole = abs / 100n;
  const rem = String(abs % 100n).padStart(2, '0');
  return `${neg ? '-' : ''}${whole}.${rem}`;
}

function _numberToPlainString(n) {
  if (!Number.isFinite(n)) return 'invalid';
  const s = String(n);
  if (!/[eE]/.test(s)) return s;
  return n.toFixed(2).replace(/\.?0+$/, '');
}

function _moneyInputToString(rawEur, rawCents, defaultStr) {
  if (rawCents !== undefined && rawCents !== null) {
    if (typeof rawCents === 'bigint') return _centsToDecimalString(rawCents);
    if (Number.isInteger(rawCents)) return _centsToDecimalString(rawCents);
    return 'invalid';
  }
  if (rawEur === undefined || rawEur === null || rawEur === '') return defaultStr;
  if (typeof rawEur === 'string') return rawEur.trim();
  if (typeof rawEur === 'number') return _numberToPlainString(rawEur);
  return 'invalid';
}

function _intInputToString(raw, defaultStr) {
  if (raw === undefined || raw === null || raw === '') return defaultStr;
  if (typeof raw === 'bigint') return raw.toString();
  if (typeof raw === 'string') return raw.trim();
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return 'invalid';
    return String(raw);
  }
  return 'invalid';
}

function _toNum(v) {
  if (typeof v === 'bigint') return _CK.toSafeIntegerOrThrow(v);
  return v;
}

function calculateBik(input = {}) {
  const taxYear = Number(input.taxYear) === 2025 ? 2025 : 2026;
  const evalDate = taxYear === 2025 ? '2025-06-01' : '2026-06-01';
  const categoryCode = input.category === undefined || input.category === null ? 'A1' : String(input.category);

  const partYearFlag = input.partYear === true;
  const partYear = partYearFlag
    ? calcActiveDaysUtc(taxYear, input.availableFrom ?? input.availFrom, input.availableTo ?? input.availTo)
    : {
        activeDays: daysInTaxYear(taxYear),
        yearDays: daysInTaxYear(taxYear),
        clampedFrom: `${taxYear}-01-01`,
        clampedTo: `${taxYear}-12-31`,
        isFullYear: true
      };

  const engineInput = {
    omvEur: _moneyInputToString(input.omvEur, input.omvCents, '0'),
    category: categoryCode,
    annualKm: _intInputToString(input.annualKm, '0'),
    partYear: partYearFlag,
    activeDays: String(partYear.activeDays),
    contribEur: _moneyInputToString(input.contribEur, input.contribCents, '0'),
    itBps: _intInputToString(input.itBps, '0'),
    uscBps: _intInputToString(input.uscBps, '0'),
    prsiBps: _intInputToString(input.prsiBps, '0')
  };

  const res = _ENGINE.evaluate(engineInput, { evaluationDate: evalDate });
  if (!res.actionsAllowed) {
    return {
      ok: false,
      status: res.status,
      errorField: res.errorField,
      reason: res.reason,
      taxYear,
      categoryCode,
      partYear,
      annualBikCents: null,
      monthlyBikCents: null,
      weeklyBikCents: null,
      estAnnualTaxCents: null,
      estMonthlyTaxCents: null,
      estWeeklyTaxCents: null,
      nextBandHint: null,
      matrixRows: []
    };
  }

  const out = res.snapshot.outputs;
  const bandId = _toNum(out.bandId);
  const category = CO2_CATEGORIES[categoryCode];
  const rates = taxYear === 2025 ? category.rates2025 : category.rates2026;
  const hasNextBandHint = out.hasNextBandHint === true;
  const nextBandHint = hasNextBandHint
    ? {
        kmNeeded: _toNum(out.kmToNextBand),
        nextBandMinKm: _toNum(out.nextBandMinKm),
        nextRateBps: _toNum(out.nextRateBps),
        savingCents: _toNum(out.nextBandSavingCents)
      }
    : null;

  const matrixRows = input.includeMatrix === true
    ? MILEAGE_BANDS.map(b => {
        const repKm = b.id === 3 ? 48001 : b.minKm;
        const mRes = _ENGINE.evaluate({ ...engineInput, annualKm: String(repKm) }, { evaluationDate: evalDate });
        const mOut = mRes.snapshot.outputs;
        return {
          bandId: b.id,
          shortLabel: b.shortLabel,
          rateBps: _toNum(mOut.rateBps),
          annualBikCents: _toNum(mOut.annualBikCents)
        };
      })
    : undefined;

  return {
    ok: true,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: res.snapshot.evaluationDate,
    taxYear: _toNum(out.taxYear),
    categoryCode,
    category,
    omvCents: _toNum(out.omvCents),
    annualKm: _toNum(out.annualKm),
    band: MILEAGE_BANDS[bandId],
    rates,
    rateBps: _toNum(out.rateBps),
    universalCapCents: _toNum(out.universalCapCents),
    evCapCents: _toNum(out.evCapCents),
    universalReliefCents: _toNum(out.universalReliefCents),
    evReliefCents: _toNum(out.evReliefCents),
    totalReliefCents: _toNum(out.totalReliefCents),
    adjustedOmvCents: _toNum(out.adjustedOmvCents),
    fullYearGrossBikCents: _toNum(out.fullYearGrossBikCents),
    partYear,
    proRataBikCents: _toNum(out.proRataBikCents),
    contribCents: _toNum(out.contribCents),
    appliedContribCents: _toNum(out.appliedContribCents),
    annualBikCents: _toNum(out.annualBikCents),
    monthlyBikCents: _toNum(out.monthlyBikCents),
    weeklyBikCents: _toNum(out.weeklyBikCents),
    combinedTaxBps: _toNum(out.combinedTaxBps),
    estAnnualTaxCents: _toNum(out.estAnnualTaxCents),
    estMonthlyTaxCents: _toNum(out.estMonthlyTaxCents),
    estWeeklyTaxCents: _toNum(out.estWeeklyTaxCents),
    nextBandHint,
    ...(matrixRows ? { matrixRows } : {})
  };
}

function formatEurFromCents(cents) {
  if (cents === null || cents === undefined || !Number.isFinite(Number(cents))) return '—';
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  return `${neg ? '-' : ''}€${whole.toLocaleString('en-IE')}.${rem}`;
}

function formatPctFromBps(bps) {
  if (bps === null || bps === undefined || !Number.isFinite(Number(bps))) return '—';
  const pct = bps / 100;
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(2).replace(/0$/, '')}%`;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    LAW_META,
    MILEAGE_BANDS,
    CO2_CATEGORIES,
    TAX_PRESETS,
    parseIsoUtc,
    isLawReviewDue,
    daysInTaxYear,
    calcActiveDaysUtc,
    findMileageBand,
    getOmvReductionCaps,
    calculateBik,
    formatEurFromCents,
    formatPctFromBps
  };
}
