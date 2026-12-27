'use strict';

// (A) Region-locked Ireland (IE) Revenue Benefit-in-Kind (BIK) company car logic.
// Statutory reference: Revenue Commissioners TDM Part 05-01-01b (2025-2026).
const LAW_META = Object.freeze({
  region: 'IE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Revenue Commissioners (Ireland)',
  officialUrl: 'https://www.revenue.ie/en/employing-people/benefit-in-kind-for-employers-and-employees/private-use-of-company-cars/index.aspx'
});

const MILEAGE_BANDS = Object.freeze([
  { id: 0, minKm: 0, maxKm: 26000, label: '0 – 26,000 km', shortLabel: '0–26k' },
  { id: 1, minKm: 26001, maxKm: 39000, label: '26,001 – 39,000 km', shortLabel: '26k–39k' },
  { id: 2, minKm: 39001, maxKm: 48000, label: '39,001 – 48,000 km', shortLabel: '39k–48k' },
  { id: 3, minKm: 48001, maxKm: Infinity, label: '48,001+ km', shortLabel: '48k+' }
]);

// Rates in basis points (100 bps = 1.00%)
const CO2_CATEGORIES = Object.freeze({
  A1: {
    code: 'A1',
    range: '0 g/km',
    title: 'Zero emission (EV)',
    rates2026: [1500, 1200, 900, 600],
    rates2025: [2250, 1800, 1350, 900] // In 2025, 0 g/km sat in Category A
  },
  A: {
    code: 'A',
    range: '1–59 g/km',
    title: 'Ultra-low (PHEV)',
    rates2026: [2250, 1800, 1350, 900],
    rates2025: [2250, 1800, 1350, 900]
  },
  B: {
    code: 'B',
    range: '60–99 g/km',
    title: 'Low emission',
    rates2026: [2625, 2100, 1575, 1050],
    rates2025: [2625, 2100, 1575, 1050]
  },
  C: {
    code: 'C',
    range: '100–139 g/km',
    title: 'Mid emission',
    rates2026: [3000, 2400, 1800, 1200],
    rates2025: [3000, 2400, 1800, 1200]
  },
  D: {
    code: 'D',
    range: '140–179 g/km',
    title: 'Higher emission',
    rates2026: [3375, 2700, 2025, 1350],
    rates2025: [3375, 2700, 2025, 1350]
  },
  E: {
    code: 'E',
    range: '180+ g/km',
    title: 'Highest emission',
    rates2026: [3750, 3000, 2250, 1500],
    rates2025: [3750, 3000, 2250, 1500]
  }
});

const TAX_PRESETS = Object.freeze({
  higher: { id: 'higher', label: 'Higher (52.35%)', itBps: 4000, uscBps: 800, prsiBps: 435 },
  middle: { id: 'middle', label: 'Standard (27.35%)', itBps: 2000, uscBps: 300, prsiBps: 435 },
  off: { id: 'off', label: 'BIK only', itBps: 0, uscBps: 0, prsiBps: 0 }
});

function parseIsoUtc(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const ms = Date.UTC(y, mo - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return ms;
}

function isLawReviewDue(now = new Date()) {
  const dueMs = parseIsoUtc(LAW_META.reviewDue);
  if (dueMs === null) return false;
  const dt = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(dt.getTime())) return false;
  const todayMs = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  return todayMs >= dueMs;
}

function daysInTaxYear(taxYear) {
  const y = Number(taxYear);
  const start = Date.UTC(y, 0, 1);
  const end = Date.UTC(y + 1, 0, 1);
  return Math.round((end - start) / 86400000);
}

function calcActiveDaysUtc(taxYear, fromStr, toStr) {
  const y = Number(taxYear) === 2025 ? 2025 : 2026;
  const yearStart = Date.UTC(y, 0, 1);
  const yearEnd = Date.UTC(y, 11, 31);
  const yearDays = daysInTaxYear(y);

  const parsedFrom = parseIsoUtc(fromStr);
  const parsedTo = parseIsoUtc(toStr);
  if (parsedFrom === null || parsedTo === null) {
    return { activeDays: yearDays, yearDays, clampedFrom: `${y}-01-01`, clampedTo: `${y}-12-31`, isFullYear: true };
  }
  const fromMs = Math.max(yearStart, Math.min(yearEnd, parsedFrom));
  const toMs = Math.max(yearStart, Math.min(yearEnd, parsedTo));
  if (toMs < fromMs) {
    return { activeDays: 0, yearDays, clampedFrom: toIsoUtc(fromMs), clampedTo: toIsoUtc(toMs), isFullYear: false };
  }
  const activeDays = Math.round((toMs - fromMs) / 86400000) + 1;
  return {
    activeDays,
    yearDays,
    clampedFrom: toIsoUtc(fromMs),
    clampedTo: toIsoUtc(toMs),
    isFullYear: activeDays === yearDays
  };
}

function toIsoUtc(ms) {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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
  const code = CO2_CATEGORIES[categoryCode] ? categoryCode : 'A1';
  if (code === 'E') {
    return { universalCapCents: 0, evCapCents: 0 };
  }
  const universalCapCents = 1000000; // €10,000 for Categories A1–D in 2025 & 2026
  const evCapCents = code === 'A1' ? (y === 2025 ? 3500000 : 2000000) : 0;
  return { universalCapCents, evCapCents };
}

function calculateBik(input = {}) {
  const taxYear = Number(input.taxYear) === 2025 ? 2025 : 2026;
  const categoryCode = CO2_CATEGORIES[input.category] ? input.category : 'A1';
  const category = CO2_CATEGORIES[categoryCode];
  const omvCents = Number.isInteger(input.omvCents)
    ? Math.max(0, input.omvCents)
    : Math.max(0, Math.round((Number(input.omvEur) || 0) * 100));
  const annualKm = Math.max(0, Math.round(Number(input.annualKm) || 0));
  const contribCents = Number.isInteger(input.contribCents)
    ? Math.max(0, input.contribCents)
    : Math.max(0, Math.round((Number(input.contribEur) || 0) * 100));

  const band = findMileageBand(annualKm);
  const rates = taxYear === 2025 ? category.rates2025 : category.rates2026;
  const rateBps = rates[band.id];

  const { universalCapCents, evCapCents } = getOmvReductionCaps(taxYear, categoryCode);
  const universalReliefCents = Math.min(omvCents, universalCapCents);
  const remainingAfterUniversal = Math.max(0, omvCents - universalReliefCents);
  const evReliefCents = Math.min(remainingAfterUniversal, evCapCents);
  const totalReliefCents = universalReliefCents + evReliefCents;
  const adjustedOmvCents = omvCents - totalReliefCents;

  const fullYearGrossBikCents = Math.round((adjustedOmvCents * rateBps) / 10000);
  const partYear = input.partYear === true
    ? calcActiveDaysUtc(taxYear, input.availableFrom, input.availableTo)
    : { activeDays: daysInTaxYear(taxYear), yearDays: daysInTaxYear(taxYear), clampedFrom: `${taxYear}-01-01`, clampedTo: `${taxYear}-12-31`, isFullYear: true };

  const proRataBikCents = partYear.isFullYear
    ? fullYearGrossBikCents
    : Math.round((fullYearGrossBikCents * partYear.activeDays) / partYear.yearDays);

  const appliedContribCents = Math.min(proRataBikCents, contribCents);
  const annualBikCents = proRataBikCents - appliedContribCents;
  const monthlyBikCents = Math.round(annualBikCents / 12);
  const weeklyBikCents = Math.round(annualBikCents / 52);

  const itBps = Math.max(0, Math.round(Number(input.itBps) || 0));
  const uscBps = Math.max(0, Math.round(Number(input.uscBps) || 0));
  const prsiBps = Math.max(0, Math.round(Number(input.prsiBps) || 0));
  const combinedTaxBps = itBps + uscBps + prsiBps;
  const estAnnualTaxCents = Math.round((annualBikCents * combinedTaxBps) / 10000);
  const estMonthlyTaxCents = Math.round(estAnnualTaxCents / 12);
  const estWeeklyTaxCents = Math.round(estAnnualTaxCents / 52);

  let nextBandHint = null;
  if (band.id < 3 && adjustedOmvCents > 0) {
    const nextBand = MILEAGE_BANDS[band.id + 1];
    const nextRateBps = rates[nextBand.id];
    const nextFullYearCents = Math.round((adjustedOmvCents * nextRateBps) / 10000);
    const nextProRataCents = partYear.isFullYear
      ? nextFullYearCents
      : Math.round((nextFullYearCents * partYear.activeDays) / partYear.yearDays);
    const nextAnnualBikCents = Math.max(0, nextProRataCents - contribCents);
    const savingCents = annualBikCents - nextAnnualBikCents;
    if (savingCents > 0) {
      nextBandHint = {
        kmNeeded: nextBand.minKm - annualKm,
        nextBandMinKm: nextBand.minKm,
        nextRateBps,
        savingCents
      };
    }
  }

  return {
    taxYear,
    categoryCode,
    category,
    omvCents,
    annualKm,
    band,
    rates,
    rateBps,
    universalCapCents,
    evCapCents,
    universalReliefCents,
    evReliefCents,
    totalReliefCents,
    adjustedOmvCents,
    fullYearGrossBikCents,
    partYear,
    proRataBikCents,
    contribCents,
    appliedContribCents,
    annualBikCents,
    monthlyBikCents,
    weeklyBikCents,
    combinedTaxBps,
    estAnnualTaxCents,
    estMonthlyTaxCents,
    estWeeklyTaxCents,
    nextBandHint
  };
}

function formatEurFromCents(cents) {
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  return `${neg ? '-' : ''}€${whole.toLocaleString('en-IE')}.${rem}`;
}

function formatPctFromBps(bps) {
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
