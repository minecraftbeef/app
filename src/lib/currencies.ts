// Static exchange rates expressed as: units of <currency> per 1 AUD.
// Used for demo conversion display. When Stripe is enabled, Stripe performs the
// real currency conversion at settlement; these rates are only for showing the
// payer an estimated amount in their own currency.
export type Currency = {
  code: string;
  name: string;
  symbol: string;
  perAud: number; // how many units of this currency equal 1 AUD
};

export const CURRENCIES: Currency[] = [
  { code: "AUD", name: "Australian Dollar", symbol: "$", perAud: 1 },
  { code: "USD", name: "US Dollar", symbol: "$", perAud: 0.66 },
  { code: "EUR", name: "Euro", symbol: "€", perAud: 0.61 },
  { code: "GBP", name: "British Pound", symbol: "£", perAud: 0.52 },
  { code: "NZD", name: "New Zealand Dollar", symbol: "$", perAud: 1.08 },
  { code: "CAD", name: "Canadian Dollar", symbol: "$", perAud: 0.9 },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", perAud: 99 },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", perAud: 4.7 },
  { code: "INR", name: "Indian Rupee", symbol: "₹", perAud: 55 },
  { code: "SGD", name: "Singapore Dollar", symbol: "$", perAud: 0.88 },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "$", perAud: 5.1 },
  { code: "CHF", name: "Swiss Franc", symbol: "Fr", perAud: 0.58 },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ", perAud: 2.42 },
  { code: "ZAR", name: "South African Rand", symbol: "R", perAud: 12 },
  { code: "PHP", name: "Philippine Peso", symbol: "₱", perAud: 37 },
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", perAud: 10600 },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", perAud: 3.1 },
  { code: "THB", name: "Thai Baht", symbol: "฿", perAud: 23 },
  { code: "VND", name: "Vietnamese Dong", symbol: "₫", perAud: 16500 },
  { code: "KRW", name: "South Korean Won", symbol: "₩", perAud: 900 },
  { code: "BRL", name: "Brazilian Real", symbol: "R$", perAud: 3.6 },
  { code: "MXN", name: "Mexican Peso", symbol: "$", perAud: 12 },
  { code: "FJD", name: "Fijian Dollar", symbol: "$", perAud: 1.48 },
];

// Currencies that Stripe Checkout commonly accepts as zero-decimal (no cents).
export const ZERO_DECIMAL_CURRENCIES = new Set([
  "JPY",
  "KRW",
  "VND",
  "IDR", // treated as zero-decimal here for display simplicity
]);

export function getCurrency(code: string): Currency {
  const found = CURRENCIES.find((c) => c.code === code.toUpperCase());
  return found ?? CURRENCIES[0];
}

export function isZeroDecimal(code: string): boolean {
  return ZERO_DECIMAL_CURRENCIES.has(code.toUpperCase());
}
