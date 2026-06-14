import { NextResponse } from "next/server";
import { newId, saveCharge } from "@/lib/store";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { getBaseUrl } from "@/lib/url";
import { BRAND } from "@/lib/config";
import type { Charge, ChargeMethod } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    amount?: number;
    method?: ChargeMethod;
    note?: string;
  };

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Enter a valid amount." }, { status: 400 });
  }
  const method: ChargeMethod = body.method ?? "qr";
  const amountAud = Math.round(amount * 100);

  const charge: Charge = {
    id: newId("chg"),
    amountAud,
    method,
    status: "pending",
    createdAt: new Date().toISOString(),
    note: body.note?.trim() || undefined,
  };

  if (stripeEnabled && stripe) {
    const baseUrl = getBaseUrl(request);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${baseUrl}/pay/${charge.id}?status=success`,
      cancel_url: `${baseUrl}/pay/${charge.id}?status=cancel`,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "aud",
            unit_amount: amountAud,
            product_data: {
              name: `Payment to ${BRAND}`,
              description: charge.note ?? "Outback Servers payment",
            },
          },
        },
      ],
      metadata: { chargeId: charge.id },
    });
    charge.stripeSessionId = session.id;
    charge.stripeUrl = session.url ?? undefined;
  }

  await saveCharge(charge);

  const baseUrl = getBaseUrl(request);
  return NextResponse.json({
    charge,
    payUrl: `${baseUrl}/pay/${charge.id}`,
  });
}
