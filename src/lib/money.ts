import { getCurrency, isZeroDecimal } from "./currencies";

// All AUD amounts are stored internally as integer cents.

export function formatAud(cents: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(cents / 100);
}

// Convert an AUD amount (in cents) to the major-unit amount of another currency.
export function audCentsToCurrency(cents: number, code: string): number {
  const { perAud } = getCurrency(code);
  const aud = cents / 100;
  const value = aud * perAud;
  return isZeroDecimal(code) ? Math.round(value) : Math.round(value * 100) / 100;
}

// Convert a major-unit amount in some currency back to AUD cents.
export function currencyToAudCents(amount: number, code: string): number {
  const { perAud } = getCurrency(code);
  const aud = amount / perAud;
  return Math.round(aud * 100);
}

export function formatCurrency(amount: number, code: string): string {
  const { symbol } = getCurrency(code);
  const fractionDigits = isZeroDecimal(code) ? 0 : 2;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
  return `${symbol}${formatted} ${code.toUpperCase()}`;
}

// Stripe expects the smallest currency unit. For zero-decimal currencies that is
// the whole number; otherwise multiply by 100.
export function toStripeAmount(amount: number, code: string): number {
  return isZeroDecimal(code) ? Math.round(amount) : Math.round(amount * 100);
}
