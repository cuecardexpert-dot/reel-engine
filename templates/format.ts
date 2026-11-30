// Number formatting shared by the data templates.

// Indian units: 4200_00_00_000 → {value: 4200, unit: 'crore'}. Pass `unit` to force one.
export type InrUnit = 'auto' | 'crore' | 'lakh' | 'thousand' | 'none';
export const inrUnits = (rupees: number, unit: InrUnit = 'auto'): {value: number; unit: string} => {
  const pick = unit === 'auto' ? (Math.abs(rupees) >= 1e7 ? 'crore' : Math.abs(rupees) >= 1e5 ? 'lakh' : 'none') : unit;
  if (pick === 'crore') return {value: rupees / 1e7, unit: 'crore'};
  if (pick === 'lakh') return {value: rupees / 1e5, unit: 'lakh'};
  if (pick === 'thousand') return {value: rupees / 1e3, unit: 'thousand'};
  return {value: rupees, unit: ''};
};

// Western short scale for $ / global numbers: 1.2e9 → {value: 1.2, unit: 'billion'}.
export type ShortUnit = 'auto' | 'trillion' | 'billion' | 'million' | 'none';
export const shortUnits = (n: number, unit: ShortUnit = 'auto'): {value: number; unit: string} => {
  const a = Math.abs(n);
  const pick = unit === 'auto' ? (a >= 1e12 ? 'trillion' : a >= 1e9 ? 'billion' : a >= 1e6 ? 'million' : 'none') : unit;
  if (pick === 'trillion') return {value: n / 1e12, unit: 'trillion'};
  if (pick === 'billion') return {value: n / 1e9, unit: 'billion'};
  if (pick === 'million') return {value: n / 1e6, unit: 'million'};
  return {value: n, unit: ''};
};

export const num = (v: number, decimals = 0, locale = 'en-IN') =>
  v.toLocaleString(locale, {minimumFractionDigits: decimals, maximumFractionDigits: decimals});

// Picks decimals so the final value reads naturally (4,200 / 12.5 / 0.85).
export const autoDecimals = (v: number) => (Math.abs(v) >= 100 || Number.isInteger(v) ? 0 : Math.abs(v) >= 10 ? 1 : 2);

// Compact for axis ticks: 12000 → "12K", 2.5e7 → "2.5 Cr" (indian) or "25M".
export const compact = (v: number, style: 'indian' | 'short' = 'short') => {
  const a = Math.abs(v);
  const f = (x: number, s: string) => `${Number(x.toFixed(x >= 100 ? 0 : 1))}${s}`;
  if (style === 'indian') {
    if (a >= 1e7) return f(v / 1e7, ' Cr');
    if (a >= 1e5) return f(v / 1e5, ' L');
  }
  if (a >= 1e12) return f(v / 1e12, 'T');
  if (a >= 1e9) return f(v / 1e9, 'B');
  if (a >= 1e6) return f(v / 1e6, 'M');
  if (a >= 1e3) return f(v / 1e3, 'K');
  return `${Number(v.toFixed(2))}`;
};
