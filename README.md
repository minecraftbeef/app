# Outback Servers

A mobile-friendly payments app: enter an amount, then **receive money from anyone in the world** via a **QR code** or **payment link** (they pay with their card in their own currency, you receive **AUD**), manage a **Wallet**, **send** money, and **deposit / withdraw** to a bank account.

Built with Next.js (App Router) + TypeScript + Tailwind, with **Stripe** for real card payments.

> **Important — read this.** Moving real money internationally, converting currencies, and paying out to bank accounts is regulated "money transmission" and requires licensing (e.g. AUSTRAC in Australia) plus PCI-DSS for card data. This app does **not** bypass any of that. It uses **Stripe** (a licensed provider) for the parts Stripe supports, and runs in a **demo/sandbox mode** for everything else so you can see the full experience without moving real money. See [Scope & limitations](#scope--limitations).

## Modes

| Mode | When | What happens |
| --- | --- | --- |
| **Demo** (default) | No `STRIPE_SECRET_KEY` set | Full UI works; payments are simulated; balances are stored locally. No real money moves. |
| **Live (test)** | A Stripe **test** key is set | "Receive" generates a real Stripe Checkout session; paying with a [test card](https://docs.stripe.com/testing) credits the wallet. |

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Enable real Stripe payments (test mode)

1. Create a free Stripe account and grab your **test** secret key (`sk_test_…`) from https://dashboard.stripe.com/test/apikeys
2. Copy `.env.example` to `.env.local` and set:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   ```
3. Restart `npm run dev`. The wallet header will show "Live mode · Stripe connected".
4. On the Receive screen, generate a QR/link, open it, and pay with Stripe test card `4242 4242 4242 4242` (any future expiry / any CVC). The wallet is credited when Stripe confirms payment.

## Features

- **Receive** — enter an AUD amount, pick **QR code**, **payment link**, or **tap to pay**, and share it. Payers see the amount in their own currency; you settle in AUD. The screen auto-updates to "Payment received" when paid.
- **Wallet** — balance in AUD plus a running activity feed.
- **Send** — pay a recipient in their currency; deducted from your AUD wallet.
- **Deposit / Withdraw** — move money between your wallet and a bank account.
- Counterparties always see the brand **Outback Servers** on payment and receipt screens.

## Configuration

All optional — see `.env.example`:

- `STRIPE_SECRET_KEY` — Stripe **test** secret key. Unset = demo mode.
- `NEXT_PUBLIC_BRAND_NAME` — brand shown to payers (default `Outback Servers`).
- `NEXT_PUBLIC_BASE_URL` — base URL for payment links / Stripe redirects (auto-detected if unset).
- `DATA_DIR` — where the local demo store (`db.json`) lives (default `./.data`).

## Scope & limitations

- **Receiving** money worldwide via QR / link / hosted card page → fully supported by Stripe (live test mode).
- **Wallet + withdraw to your own AUD bank** → supported via Stripe payouts in a real deployment.
- **Sending to anyone's bank account in their currency** and **Tap-to-Pay on Android** are heavily restricted by Stripe and the card networks. They require Stripe Connect with approval and/or a registered money-services business, so they run in **demo mode** here. The UI is built and ready to switch on once that approval exists.

## Project structure

```
src/
  app/
    page.tsx            Wallet dashboard
    receive/            Amount → method → QR/link
    pay/[id]/           Payer-facing payment page
    send/ deposit/ withdraw/
    api/                Route handlers (charges, wallet, send, deposit, withdraw)
  lib/                  Stripe client, store, currency + money helpers
  components/           Shared UI
```

The demo store is a JSON file (`.data/db.json`). For a real deployment, swap `src/lib/store.ts` for a database.
