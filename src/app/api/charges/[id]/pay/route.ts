import { NextResponse } from "next/server";
import { getCharge, saveCharge, applyToWallet } from "@/lib/store";
import { stripeEnabled } from "@/lib/stripe";
import { BRAND } from "@/lib/config";
import { audCentsToCurrency } from "@/lib/money";

// Demo-mode payment completion. When Stripe is enabled the payer goes through
// Stripe Checkout instead, so this endpoint is only used in demo/sandbox mode.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (stripeEnabled) {
    return NextResponse.json(
      { error: "Stripe is enabled; use the secure card checkout instead." },
      { status: 400 },
    );
  }

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    payerName?: string;
    payerCurrency?: string;
  };

  const charge = await getCharge(id);
  if (!charge) {
    return NextResponse.json({ error: "Charge not found." }, { status: 404 });
  }
  if (charge.status === "paid") {
    return NextResponse.json({ charge });
  }

  const payerCurrency = (body.payerCurrency ?? "AUD").toUpperCase();
  const payerAmount = audCentsToCurrency(charge.amountAud, payerCurrency);
  const payerName = body.payerName?.trim() || "Customer";

  const updated = {
    ...charge,
    status: "paid" as const,
    paidAt: new Date().toISOString(),
    payerName,
    payerCurrency,
    payerAmount,
  };
  await saveCharge(updated);

  await applyToWallet({
    delta: charge.amountAud,
    type: "received",
    description: `Payment received via ${BRAND}`,
    counterparty: payerName,
    currency: payerCurrency === "AUD" ? undefined : payerCurrency,
    foreignAmount: payerCurrency === "AUD" ? undefined : payerAmount,
  });

  return NextResponse.json({ charge: updated });
}
