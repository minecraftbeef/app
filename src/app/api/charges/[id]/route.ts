import { NextResponse } from "next/server";
import { getCharge, saveCharge, applyToWallet } from "@/lib/store";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { BRAND } from "@/lib/config";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  let charge = await getCharge(id);
  if (!charge) {
    return NextResponse.json({ error: "Charge not found." }, { status: 404 });
  }

  // Reconcile with Stripe: if the hosted Checkout has been paid, credit wallet.
  if (
    stripeEnabled &&
    stripe &&
    charge.status === "pending" &&
    charge.stripeSessionId
  ) {
    const session = await stripe.checkout.sessions.retrieve(charge.stripeSessionId);
    if (session.payment_status === "paid") {
      charge = { ...charge, status: "paid", paidAt: new Date().toISOString() };
      await saveCharge(charge);
      await applyToWallet({
        delta: charge.amountAud,
        type: "received",
        description: `Payment received via ${BRAND}`,
        counterparty: session.customer_details?.name ?? "Customer",
      });
    }
  }

  return NextResponse.json({ charge });
}
