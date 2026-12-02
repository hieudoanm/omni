export interface ResultRow {
  key: string;
  value: string;
  cls?: string;
}

export interface ResultTable {
  head: string[];
  body: string[][];
}

export interface ResultBox {
  title: string;
  rows: ResultRow[];
  table?: ResultTable;
  note?: string | null;
}

export interface Bracket {
  upTo: number;
  rate: number;
}

export interface BracketDetail {
  rate: number;
  taxable: number;
  tax: number;
}

export const num = (v: string): number => {
  const p = parseFloat(v);
  return isNaN(p) ? 0 : p;
};

export const money = (value: number | null | undefined, currency: string): string => {
  if (value == null || isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: value < 1000 ? 2 : 0,
    }).format(value);
  } catch {
    return (value ?? 0).toFixed(0) + ' ' + currency;
  }
};

// Progressive tax on `taxable` given cumulative upper bounds + rates.
export const bracketTax = (
  taxable: number,
  brackets: Bracket[],
): { tax: number; detail: BracketDetail[] } => {
  let tax = 0;
  let prev = 0;
  const detail: BracketDetail[] = [];
  for (const b of brackets) {
    if (taxable <= prev) break;
    const applied = Math.min(taxable, b.upTo) - prev;
    if (applied <= 0) {
      prev = b.upTo === Infinity ? taxable : b.upTo;
      continue;
    }
    const t = applied * b.rate;
    tax += t;
    detail.push({ rate: b.rate, taxable: applied, tax: t });
    prev = b.upTo === Infinity ? taxable : b.upTo;
  }
  return { tax, detail };
};

/* ================= Vietnam PIT ================= */

const VN_PERSONAL_DEDUCTION = 11000000;
const VN_DEPENDENT_DEDUCTION = 4400000;
const VN_INSURANCE_CAP = 36000000;
const VN_EMPLOYEE_INSURANCE = { BHXH: 0.08, BHYT: 0.015, BHTN: 0.01 };
const VN_EMPLOYER_INSURANCE = { BHXH: 0.175, BHYT: 0.03, BHTN: 0.01 };
const VN_BRACKETS = [
  { limit: 5000000, rate: 0.05 },
  { limit: 5000000, rate: 0.1 },
  { limit: 8000000, rate: 0.15 },
  { limit: 14000000, rate: 0.2 },
  { limit: 20000000, rate: 0.25 },
  { limit: 28000000, rate: 0.3 },
  { limit: Infinity, rate: 0.35 },
];

const sumRates = (rates: Record<string, number>): number =>
  Object.keys(rates).reduce((a, k) => a + rates[k], 0);

const vnInsuranceBase = (gross: number, enabled: boolean): number =>
  enabled ? Math.min(gross, VN_INSURANCE_CAP) : 0;

interface VnBreakdown {
  detail: BracketDetail[];
  totalTax: number;
}

const vnBreakdown = (taxableIncome: number): VnBreakdown => {
  let remaining = taxableIncome;
  let totalTax = 0;
  const detail: BracketDetail[] = [];
  for (const b of VN_BRACKETS) {
    if (remaining <= 0) break;
    const applied = Math.min(b.limit, remaining);
    const tax = applied * b.rate;
    detail.push({ rate: b.rate, taxable: applied, tax });
    totalTax += tax;
    remaining -= applied;
  }
  return { detail, totalTax };
};

const vnSolveGrossFromNet = (
  targetNet: number,
  dependents: number,
  insuranceEnabled: boolean,
): number => {
  let gross = targetNet;
  for (let i = 0; i < 20; i++) {
    const base = vnInsuranceBase(gross, insuranceEnabled);
    const insurance = base * sumRates(VN_EMPLOYEE_INSURANCE);
    const deductions = VN_PERSONAL_DEDUCTION + dependents * VN_DEPENDENT_DEDUCTION + insurance;
    const taxable = Math.max(0, gross - deductions);
    const res = vnBreakdown(taxable);
    const net = gross - insurance - res.totalTax;
    gross += targetNet - net;
  }
  return Math.max(0, gross);
};

export interface VnInput {
  period: 'monthly' | 'annual';
  mode: 'gross' | 'net';
  income: number;
  dependents: number;
  insurance: boolean;
}

export const vnResults = (input: VnInput): ResultBox[] => {
  const { period, mode, dependents, insuranceEnabled } = {
    period: input.period,
    mode: input.mode,
    dependents: Math.max(0, input.dependents),
    insuranceEnabled: input.insurance,
  };
  const income = input.income;

  const grossBase =
    mode === 'gross' ? income : vnSolveGrossFromNet(income, dependents, insuranceEnabled);
  const grossMonthly = period === 'annual' ? grossBase / 12 : grossBase;

  const base = vnInsuranceBase(grossMonthly, insuranceEnabled);
  const employeeInsurance = base * sumRates(VN_EMPLOYEE_INSURANCE);
  const employerInsurance = base * sumRates(VN_EMPLOYER_INSURANCE);
  const dependentDeduction = dependents * VN_DEPENDENT_DEDUCTION;
  const totalDeductions = VN_PERSONAL_DEDUCTION + dependentDeduction + employeeInsurance;
  const taxable = Math.max(0, grossMonthly - totalDeductions);
  const res = vnBreakdown(taxable);
  const netMonthly = grossMonthly - employeeInsurance - res.totalTax;
  const effective = grossMonthly ? res.totalTax / grossMonthly : 0;
  const laborCost = grossMonthly + employerInsurance;

  const m = (v: number) => money(v, 'VND');
  const pct = (v: number) => (v * 100).toFixed(2) + '%';

  return [
    {
      title: 'Deductions',
      rows: [
        { key: 'Personal', value: m(VN_PERSONAL_DEDUCTION) },
        { key: 'Dependents (' + dependents + ')', value: m(dependentDeduction) },
        { key: 'Employee insurance', value: m(employeeInsurance) },
        { key: 'Total deductions', value: m(totalDeductions), cls: 'total' },
      ],
      note:
        insuranceEnabled && base < grossMonthly
          ? 'Insurance capped at ₫36,000,000/month base'
          : null,
    },
    {
      title: 'Result (monthly)',
      rows: [
        { key: 'Gross', value: m(grossMonthly) },
        { key: 'Taxable income', value: m(taxable) },
        { key: 'Income tax', value: m(res.totalTax) },
        { key: 'Effective rate', value: pct(effective) },
        { key: 'Net take-home', value: m(netMonthly), cls: 'net' },
        { key: 'Employer labor cost', value: m(laborCost) },
      ],
    },
    {
      title: 'Tax brackets',
      rows: [],
      table: {
        head: ['Rate', 'Taxable', 'Tax'],
        body: res.detail.map((b) => [b.rate * 100 + '%', m(b.taxable), m(b.tax)]),
      },
    },
  ];
};

/* ================= United Kingdom (2025/26) ================= */

export const ukResults = (incomeInput: number): ResultBox[] => {
  const income = Math.max(0, incomeInput);

  // Personal allowance tapers £1 per £2 above £100k → 0 at £125,140.
  const pa = income > 100000 ? Math.max(0, 12570 - (income - 100000) / 2) : 12570;
  const taxable = Math.max(0, income - pa);

  // Bands on taxable income (thresholds relative to allowance).
  const res = bracketTax(taxable, [
    { upTo: 50270 - pa, rate: 0.2 },
    { upTo: 125140 - pa, rate: 0.4 },
    { upTo: Infinity, rate: 0.45 },
  ]);

  // Employee NIC: 8% £12,584–£50,284, 2% above.
  const ni =
    0.08 * Math.min(Math.max(income - 12584, 0), 50284 - 12584) +
    0.02 * Math.max(0, income - 50284);

  const net = income - res.tax - ni;
  const effective = income ? (res.tax + ni) / income : 0;

  const m = (v: number) => money(v, 'GBP');
  const names = ['Basic 20%', 'Higher 40%', 'Additional 45%'];

  return [
    {
      title: 'Income tax',
      rows: [
        { key: 'Personal allowance', value: m(pa) },
        { key: 'Taxable income', value: m(taxable) },
        { key: 'Income tax', value: m(res.tax) },
      ],
      table: {
        head: ['Band', 'Taxable', 'Tax'],
        body: res.detail.map((b, i) => [names[i] || '', m(b.taxable), m(b.tax)]),
      },
    },
    {
      title: 'National Insurance (employee)',
      rows: [
        { key: 'Class 1 NIC', value: m(ni) },
        { key: 'Net take-home', value: m(net), cls: 'net' },
        { key: 'Effective rate (tax + NIC)', value: (effective * 100).toFixed(1) + '%' },
      ],
      note: 'Excludes employer NIC (15% over £4,992/yr) and Scotland bands',
    },
  ];
};

/* ================= United States (2025 federal) ================= */

const US_BRACKETS: Record<string, Bracket[]> = {
  single: [
    { upTo: 11925, rate: 0.1 },
    { upTo: 48475, rate: 0.12 },
    { upTo: 103350, rate: 0.22 },
    { upTo: 197300, rate: 0.24 },
    { upTo: 250525, rate: 0.32 },
    { upTo: 626350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  mfj: [
    { upTo: 23850, rate: 0.1 },
    { upTo: 96950, rate: 0.12 },
    { upTo: 206700, rate: 0.22 },
    { upTo: 394600, rate: 0.24 },
    { upTo: 501050, rate: 0.32 },
    { upTo: 751600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};
const US_STD_DEDUCTION: Record<string, number> = { single: 15750, mfj: 31500 };
const US_SS_WAGE_BASE = 176100;
const US_MEDICARE_THRESHOLD: Record<string, number> = { single: 200000, mfj: 250000 };

export type UsStatus = 'single' | 'mfj';

export const usResults = (status: UsStatus, incomeInput: number): ResultBox[] => {
  const gross = Math.max(0, incomeInput);
  const stdDed = US_STD_DEDUCTION[status];
  const taxable = Math.max(0, gross - stdDed);

  const fed = bracketTax(taxable, US_BRACKETS[status]);

  // FICA: Social Security 6.2% up to wage base; Medicare 1.45% + 0.9% over threshold.
  const ss = 0.062 * Math.min(gross, US_SS_WAGE_BASE);
  const medicare = 0.0145 * gross + 0.009 * Math.max(0, gross - US_MEDICARE_THRESHOLD[status]);
  const fica = ss + medicare;

  const net = gross - fed.tax - fica;
  const effective = gross ? (fed.tax + fica) / gross : 0;

  const m = (v: number) => money(v, 'USD');
  const names = ['10%', '12%', '22%', '24%', '32%', '35%', '37%'];

  return [
    {
      title: 'Federal income tax',
      rows: [
        { key: 'Standard deduction', value: m(stdDed) },
        { key: 'Taxable income', value: m(taxable) },
        { key: 'Federal tax', value: m(fed.tax) },
      ],
      table: {
        head: ['Bracket', 'Taxable', 'Tax'],
        body: fed.detail.map((b, i) => [names[i] || '', m(b.taxable), m(b.tax)]),
      },
    },
    {
      title: 'Payroll taxes (FICA)',
      rows: [
        { key: 'Social Security 6.2%', value: m(ss) },
        { key: 'Medicare 1.45% (+0.9% high earner)', value: m(medicare) },
        { key: 'Net take-home', value: m(net), cls: 'net' },
        { key: 'Effective rate', value: (effective * 100).toFixed(1) + '%' },
      ],
      note: 'Federal only — excludes state/local income tax and credits',
    },
  ];
};

/* ================= Germany (§32a EStG, 2025) ================= */

const DE_GF = 12096; // Grundfreibetrag
const DE_WKP_SA = 1266; // Werbekosten- + Sonderausgaben-Pauschale (approx.)
const DE_ZV2 = 17443;
const DE_ZV3 = 68480;
const DE_ZV4 = 277825;
const DE_SOCIAL_RATE = 0.196; // approx. employee social contributions
const DE_SOCIAL_CAP = 66150; // approx. social-insurance ceiling (KV-based)

export const deIncomeTax = (zvEInput: number): number => {
  const zvE = Math.floor(zvEInput);
  if (zvE <= DE_GF) return 0;
  if (zvE <= 17443) {
    const y = (zvE - DE_GF) / 10000;
    return Math.floor((932.3 * y + 1400) * y);
  }
  if (zvE <= DE_ZV3) {
    const z = (zvE - DE_ZV2) / 10000;
    return Math.floor((176.64 * z + 2397) * z + 1015.13);
  }
  if (zvE <= DE_ZV4) return Math.floor(0.42 * zvE - 10911.92);
  return Math.floor(0.45 * zvE - 19246.67);
};

export const deResults = (grossInput: number, socialEnabled: boolean): ResultBox[] => {
  const gross = Math.max(0, grossInput);

  // Approximate zvE: gross minus standard employee lump-sum deductions.
  const zvE = Math.max(0, gross - DE_WKP_SA);
  const est = deIncomeTax(zvE);
  const soli = Math.floor(est * 0.055); // simplified Soli
  const social = socialEnabled ? DE_SOCIAL_RATE * Math.min(gross, DE_SOCIAL_CAP) : 0;
  const totalDeductions = est + soli + social;
  const net = gross - totalDeductions;
  const effective = gross ? totalDeductions / gross : 0;

  const m = (v: number) => money(v, 'EUR');

  return [
    {
      title: 'Income tax (§32a EStG 2025)',
      rows: [
        { key: 'Assumed zvE', value: m(zvE) },
        { key: 'Einkommensteuer', value: m(est) },
        { key: 'Solidaritätszuschlag (~5.5%)', value: m(soli) },
        { key: 'Total tax', value: m(est + soli), cls: 'total' },
      ],
      note: 'zvE approximated as gross − €1,266 standard deductions',
    },
    {
      title: 'Take-home',
      rows: [
        { key: 'Employee social insurance', value: m(social) },
        { key: 'Net take-home', value: m(net), cls: 'net' },
        { key: 'Effective rate', value: (effective * 100).toFixed(1) + '%' },
      ],
      note: 'Social ~19.6% capped at €66,150/yr — church tax excluded',
    },
  ];
};
