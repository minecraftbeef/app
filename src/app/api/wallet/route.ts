import { NextResponse } from "next/server";
import { getDb } from "@/lib/store";
import { stripeEnabled } from "@/lib/stripe";

export async function GET() {
  const db = await getDb();
  return NextResponse.json({
    balanceAud: db.balanceAud,
    transactions: db.transactions,
    stripeEnabled,
  });
}
