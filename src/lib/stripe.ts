import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY?.trim();

export const stripeEnabled = Boolean(key && key.startsWith("sk_"));

export const stripe: Stripe | null = stripeEnabled
  ? new Stripe(key as string)
  : null;
