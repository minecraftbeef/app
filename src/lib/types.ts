export type ChargeStatus = "pending" | "paid" | "expired";
export type ChargeMethod = "qr" | "link" | "tap";

export type Charge = {
  id: string;
  amountAud: number; // cents
  method: ChargeMethod;
  status: ChargeStatus;
  createdAt: string;
  paidAt?: string;
  note?: string;
  payerName?: string;
  payerCurrency?: string;
  payerAmount?: number; // major units in payer currency
  stripeSessionId?: string;
  stripeUrl?: string;
};

export type TxType = "received" | "withdrawal" | "sent" | "deposit";

export type Transaction = {
  id: string;
  type: TxType;
  amountAud: number; // cents, always positive
  createdAt: string;
  description: string;
  counterparty: string;
  currency?: string;
  foreignAmount?: number;
};

export type DB = {
  balanceAud: number; // cents
  charges: Charge[];
  transactions: Transaction[];
};
