"use client";

import { useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { formatAud } from "@/lib/money";

type Mode = "deposit" | "withdraw";

const COPY: Record<Mode, { title: string; cta: string; blurb: string }> = {
  deposit: {
    title: "Deposit money",
    cta: "Deposit to wallet",
    blurb: "Move money from your bank account into your wallet.",
  },
  withdraw: {
    title: "Withdraw money",
    cta: "Withdraw to bank",
    blurb: "Move money from your wallet to your bank account.",
  },
};

export function BankMoveForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const [amount, setAmount] = useState("");
  const [accountName, setAccountName] = useState("");
  const [bsb, setBsb] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [doneBalance, setDoneBalance] = useState<number | null>(null);

  const amountNum = Number(amount);
  const valid =
    Number.isFinite(amountNum) &&
    amountNum > 0 &&
    accountName.trim() &&
    accountNumber.trim();

  async function submit() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountNum,
          accountName,
          bsb,
          accountNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed.");
      setDoneBalance(data.balanceAud);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  if (doneBalance != null) {
    return (
      <>
        <AppHeader title={copy.title} back="/" />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-3xl text-teal-700">
            ✓
          </div>
          <h2 className="text-xl font-bold">
            {mode === "deposit" ? "Deposit complete" : "Withdrawal complete"}
          </h2>
          <p className="text-zinc-600">
            New wallet balance: <strong>{formatAud(doneBalance)}</strong>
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
      <AppHeader title={copy.title} back="/" />
      <main className="flex flex-1 flex-col gap-4 p-4">
        <p className="text-sm text-zinc-600">{copy.blurb}</p>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
          <label className="text-sm font-medium text-zinc-600">Amount (AUD)</label>
          <div className="mt-2 flex items-center rounded-xl border border-zinc-200 px-3">
            <span className="text-2xl font-semibold text-zinc-400">$</span>
            <input
              inputMode="decimal"
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-transparent p-3 text-2xl font-semibold outline-none"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
          <p className="mb-2 text-sm font-semibold text-zinc-700">
            Bank account details
          </p>
          <input
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="Account name"
            className="mb-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
          <input
            value={bsb}
            onChange={(e) => setBsb(e.target.value)}
            inputMode="numeric"
            placeholder="BSB (optional)"
            className="mb-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
          <input
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            inputMode="numeric"
            placeholder="Account number"
            className="w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          disabled={!valid || loading}
          onClick={submit}
          className="mt-auto rounded-xl bg-teal-700 p-4 font-semibold text-white disabled:opacity-40"
        >
          {loading ? "Processing…" : copy.cta}
        </button>
      </main>
    </>
  );
}
