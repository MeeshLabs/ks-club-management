/**
 * Money is handled as integer cents (BigInt-safe range for a club ledger) in code
 * and numeric(12,2) in PostgreSQL. Never use floating point for amounts.
 */
export type Cents = number;

/** "4,000.50" | "4000.5" | 4000.5 -> 400050 */
export function toCents(input: string | number): Cents {
  const s = String(input).replace(/[,\s]/g, "").replace(/^Rs\.?/i, "");
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) throw new Error(`Invalid money amount: "${input}"`);
  const neg = s.startsWith("-");
  const [whole = "0", frac = ""] = s.replace("-", "").split(".");
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return neg ? -cents : cents;
}

/** 400050 -> "4000.50" (the form PostgreSQL numeric accepts) */
export function fromCents(cents: Cents): string {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const s = `${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
  return neg ? `-${s}` : s;
}

/** 400050 -> "Rs. 4,000.50"; whole rupees drop the decimals: 400000 -> "Rs. 4,000" */
export function formatLkr(cents: Cents): string {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const rupees = Math.floor(abs / 100).toLocaleString("en-US");
  const paise = abs % 100;
  const body = paise === 0 ? rupees : `${rupees}.${String(paise).padStart(2, "0")}`;
  return `${neg ? "-" : ""}Rs. ${body}`;
}
