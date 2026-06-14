import { NextResponse } from "next/server";
import { getDb, applyToWallet } from "@/lib/store";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    amount?: number;
    accountName?: string;
    bsb?: string;
    accountNumber?: string;
  };

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Enter a valid amount." }, { status: 400 });
  }
  if (!body.accountName || !body.accountNumber) {
    return NextResponse.json(
      { error: "Bank account name and number are required." },
      { status: 400 },
    );
  }

  const amountAud = Math.round(amount * 100);
  const db = await getDb();
  if (amountAud > db.balanceAud) {
    return NextResponse.json(
      { error: "Insufficient wallet balance." },
      { status: 400 },
    );
  }

  const { balanceAud, transaction } = await applyToWallet({
    delta: -amountAud,
    type: "withdrawal",
    description: "Withdrawal to bank account",
    counterparty: `${body.accountName} ••${body.accountNumber.slice(-4)}`,
  });

  return NextResponse.json({ balanceAud, transaction });
}
