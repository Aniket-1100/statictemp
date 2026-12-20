import { BRAND } from "./config";
import type { Money } from "./types";

const inr = new Intl.NumberFormat(BRAND.locale, {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** ₹4,499 */
export function formatMoney(m: Money | number): string {
  const amount = typeof m === "number" ? m : m.amount;
  return inr.format(Math.round(amount));
}

/** 1 → "01" */
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
