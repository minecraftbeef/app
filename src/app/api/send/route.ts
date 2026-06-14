import { NextResponse } from "next/server";
import { getDb, applyToWallet } from "@/lib/store";
import { currencyToAudCents, audCentsToCurrency } from "@/lib/money";

// Sends money from the wallet to a recipient in their own currency.
// NOTE: Real cross-border payouts to arbitrary bank accounts require a licensed
// money-services provider (e.g. Stripe Connect with approval). This endpoint
// debits the in-app wallet and records the transfer for the demo/prototype.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    amount?: number;
    currency?: string;
    recipientName?: string;
    accountNumber?: string;
    bankName?: string;
  };

  const amount = Number(body.amount);
  const currency = (body.currency ?? "AUD").toUpperCase();
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Enter a valid amount." }, { status: 400 });
  }
  if (!body.recipientName || !body.accountNumber) {
    return NextResponse.json(
      { error: "Recipient name and account number are required." },
      { status: 400 },
    );
  }

  const amountAud = currencyToAudCents(amount, currency);
  const db = await getDb();
  if (amountAud > db.balanceAud) {
    return NextResponse.json(
      { error: "Insufficient wallet balance." },
      { status: 400 },
    );
  }

  const foreignAmount = audCentsToCurrency(amountAud, currency);
  const { balanceAud, transaction } = await applyToWallet({
    delta: -amountAud,
    type: "sent",
    description: `Sent to ${body.recipientName}`,
    counterparty: `${body.recipientName} ••${body.accountNumber.slice(-4)}`,
    currency: currency === "AUD" ? undefined : currency,
    foreignAmount: currency === "AUD" ? undefined : foreignAmount,
  });

  return NextResponse.json({
    balanceAud,
    transaction,
    sentAmount: foreignAmount,
    currency,
  });
}
