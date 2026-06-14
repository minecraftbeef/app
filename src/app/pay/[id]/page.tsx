"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { CURRENCIES } from "@/lib/currencies";
import { formatAud, formatCurrency, audCentsToCurrency } from "@/lib/money";
import { BRAND } from "@/lib/config";
import type { Charge } from "@/lib/types";

export default function PayPage() {
  return (
    <Suspense
      fallback={
        <Centered>
          <p className="text-zinc-400">Loading…</p>
        </Centered>
      }
    >
      <PayInner />
    </Suspense>
  );
}

function PayInner() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const id = params.id;

  const [charge, setCharge] = useState<Charge | null>(null);
  const [error, setError] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [name, setName] = useState("");
  const [card, setCard] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/charges/${id}`);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Charge not found.");
      return;
    }
    setCharge(data.charge);
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load, search]);

  async function payDemo() {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/charges/${id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payerName: name || "Customer", payerCurrency: currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Payment failed.");
      setCharge(data.charge);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (error) {
    return (
      <Centered>
        <p className="text-zinc-600">{error}</p>
      </Centered>
    );
  }
  if (!charge) {
    return (
      <Centered>
        <p className="text-zinc-400">Loading…</p>
      </Centered>
    );
  }

  if (charge.status === "paid") {
    return (
      <Centered>
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-3xl text-teal-700">
          ✓
        </div>
        <h1 className="text-xl font-bold">Payment sent</h1>
        <p className="text-center text-zinc-600">
          You sent{" "}
          <strong>
            {charge.payerAmount != null && charge.payerCurrency
              ? formatCurrency(charge.payerAmount, charge.payerCurrency)
              : formatAud(charge.amountAud)}
          </strong>{" "}
          to {BRAND}.
        </p>
      </Centered>
    );
  }

  const estimate = audCentsToCurrency(charge.amountAud, currency);

  return (
    <main className="flex flex-1 flex-col p-4">
      <div className="mt-4 rounded-2xl bg-gradient-to-br from-teal-700 to-teal-900 p-6 text-center text-white shadow-sm">
        <p className="text-sm text-teal-100">Sending money to</p>
        <p className="text-2xl font-bold">{BRAND}</p>
        <p className="mt-4 text-4xl font-bold">{formatAud(charge.amountAud)}</p>
        {charge.note && (
          <p className="mt-1 text-sm text-teal-100">{charge.note}</p>
        )}
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
        <label className="text-sm font-medium text-zinc-600">Your currency</label>
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm"
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} — {c.name}
            </option>
          ))}
        </select>
        <p className="mt-3 text-sm text-zinc-600">
          You&apos;ll be charged about{" "}
          <strong>{formatCurrency(estimate, currency)}</strong> on your card.
          {BRAND} receives {formatAud(charge.amountAud)}.
        </p>
      </div>

      {charge.stripeUrl ? (
        <a
          href={charge.stripeUrl}
          className="mt-4 rounded-xl bg-teal-700 p-4 text-center font-semibold text-white"
        >
          Pay securely with card
        </a>
      ) : (
        <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-amber-600">
            Demo mode — no real charge
          </p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name on card"
            className="mb-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
          <input
            value={card}
            onChange={(e) => setCard(e.target.value)}
            inputMode="numeric"
            placeholder="Card number (4242 4242 4242 4242)"
            className="mb-3 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
          {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
          <button
            onClick={payDemo}
            disabled={submitting}
            className="w-full rounded-xl bg-teal-700 p-4 font-semibold text-white disabled:opacity-50"
          >
            {submitting ? "Processing…" : `Pay ${formatCurrency(estimate, currency)}`}
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-zinc-400">
        Secured by {BRAND}. Your card details are never shared with the recipient.
      </p>
    </main>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
      {children}
    </main>
  );
}
