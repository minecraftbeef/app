"use client";

import { useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { CURRENCIES } from "@/lib/currencies";
import { formatCurrency } from "@/lib/money";
import { BRAND } from "@/lib/config";

export default function SendPage() {
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [recipientName, setRecipientName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ amount: number; currency: string } | null>(
    null,
  );

  const amountNum = Number(amount);
  const valid =
    Number.isFinite(amountNum) &&
    amountNum > 0 &&
    recipientName.trim() &&
    accountNumber.trim();

  async function submit() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountNum,
          currency,
          recipientName,
          bankName,
          accountNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not send.");
      setDone({ amount: data.sentAmount, currency: data.currency });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <>
        <AppHeader title="Send money" back="/" />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-3xl text-teal-700">
            ✓
          </div>
          <h2 className="text-xl font-bold">Money sent</h2>
          <p className="text-zinc-600">
            {recipientName} will receive{" "}
            <strong>{formatCurrency(done.amount, done.currency)}</strong>.
          </p>
          <p className="text-sm text-zinc-500">
            They&apos;ll see it as “Payment received from {BRAND}”.
          </p>
          <Link href="/" className="mt-2 rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white">
            Back to wallet
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader title="Send money" back="/" />
      <main className="flex flex-1 flex-col gap-4 p-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
          <label className="text-sm font-medium text-zinc-600">
            Amount in recipient&apos;s currency
          </label>
          <div className="mt-2 flex gap-2">
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-xl border border-zinc-200 p-3 text-lg font-semibold outline-none"
            />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rounded-xl border border-zinc-200 p-3 text-sm"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Deducted from your AUD wallet at the current rate.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
          <p className="mb-2 text-sm font-semibold text-zinc-700">
            Recipient bank details
          </p>
          <input
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="Recipient name"
            className="mb-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
          <input
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="Bank name (optional)"
            className="mb-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
          <input
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            inputMode="numeric"
            placeholder="Account number / IBAN"
            className="w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          disabled={!valid || loading}
          onClick={submit}
          className="mt-auto rounded-xl bg-teal-700 p-4 font-semibold text-white disabled:opacity-40"
        >
          {loading ? "Sending…" : "Send money"}
        </button>
      </main>
    </>
  );
}
