import type { Cents } from "./money";

export interface OpenCharge {
  chargeId: string;
  period: string; // YYYY-MM
  outstanding: Cents; // amount still unpaid on this charge
}

export interface Allocation {
  chargeId: string;
  amount: Cents;
}

/**
 * Default rule for a new payment: cover the oldest unpaid charge first.
 * Whatever is left after every open charge is paid stays as member credit.
 * The treasurer can override the result before saving.
 */
export function allocateOldestFirst(
  openCharges: readonly OpenCharge[],
  paymentCents: Cents,
): { allocations: Allocation[]; credit: Cents } {
  const sorted = [...openCharges].filter((c) => c.outstanding > 0).sort((a, b) => a.period.localeCompare(b.period));
  const allocations: Allocation[] = [];
  let left = paymentCents;
  for (const c of sorted) {
    if (left <= 0) break;
    const take = Math.min(left, c.outstanding);
    allocations.push({ chargeId: c.chargeId, amount: take });
    left -= take;
  }
  return { allocations, credit: left };
}
