export type Purity = "18K" | "22K" | "24K";
export type PricePoint = { date: string; prices: Record<Purity, number> }; // INR per 10 g
export type Plan = "monthly" | "bullet";
export type LoanResult = { principal: number; interest: number; totalPayable: number; monthlyOutflow: number; ltv: number; collateralValue: number; cap: number };

export const ANNUAL_RATE = 0.0948;
export const TERM_MONTHS = 12;

const SLABS = [
  { lowerExclusive: 0, upperInclusive: 250000, ratio: 0.85 },
  { lowerExclusive: 250000, upperInclusive: 500000, ratio: 0.8 },
  { lowerExclusive: 500000, upperInclusive: Infinity, ratio: 0.75 },
];

export function referencePrice(points: PricePoint[], purity: Purity): number {
  if (points.length !== 30) throw new Error("A 30-day price series is required");
  const previousDay = points[points.length - 1].prices[purity];
  const average = points.reduce((sum, point) => sum + point.prices[purity], 0) / 30;
  return Math.min(average, previousDay);
}

/** Largest permissible LTV amount, checking the amount against its own slab. */
export function maximumSecuredAmount(collateralValue: number): { amount: number; ltv: number } {
  if (!Number.isFinite(collateralValue) || collateralValue <= 0) return { amount: 0, ltv: 0 };
  const candidates = SLABS.map(({ lowerExclusive, upperInclusive, ratio }) => {
    const amount = Math.min(collateralValue * ratio, upperInclusive);
    return amount > lowerExclusive ? { amount, ltv: ratio } : { amount: 0, ltv: ratio };
  });
  return candidates.reduce((best, candidate) => candidate.amount > best.amount ? candidate : best);
}

export function calculateLoan(weightGrams: number, purity: Purity, points: PricePoint[], plan: Plan, annualRate = ANNUAL_RATE): LoanResult {
  const collateralValue = Math.max(0, weightGrams) * referencePrice(points, purity) / 10;
  const { amount: cap, ltv } = maximumSecuredAmount(collateralValue);
  // Bullet: principal + the full year's interest must fit inside both the LTV cap and its slab.
  let principal = Math.floor(plan === "bullet" ? cap / (1 + annualRate) : cap);
  while (plan === "bullet" && principal + Math.round(principal * annualRate) > cap) principal -= 1;
  const interest = Math.round(principal * annualRate);
  const totalPayable = principal + interest;
  return { principal, interest, totalPayable, monthlyOutflow: plan === "monthly" ? Math.round(interest / TERM_MONTHS) : 0, ltv, collateralValue: Math.round(collateralValue), cap: Math.floor(cap) };
}

export function estimateRange(weightGrams: number, purity: Purity, points: PricePoint[]) {
  // An indicative 5% net-weight allowance makes the low end visible before an in-person assay.
  const low = calculateLoan(weightGrams * 0.95, purity, points, "bullet").principal;
  const high = calculateLoan(weightGrams, purity, points, "monthly").principal;
  return { low, high };
}

export const inr = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
