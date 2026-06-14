"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { formatAud } from "@/lib/money";
import type { Charge, ChargeMethod } from "@/lib/types";

type Step = "amount" | "method" | "result";

const METHODS: { id: ChargeMethod; label: string; desc: string }[] = [
  { id: "qr", label: "QR code", desc: "They scan to pay with their card" },
  { id: "link", label: "Payment link", desc: "Send a link they open and pay" },
  { id: "tap", label: "Tap to pay", desc: "Tap their card to your phone" },
];

export default function ReceivePage() {
  const [step, setStep] = useState<Step>("amount");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<ChargeMethod>("qr");
  const [charge, setCharge] = useState<Charge | null>(null);
  const [payUrl, setPayUrl] = useState("");
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const amountNum = Number(amount);
  const amountValid = Number.isFinite(amountNum) && amountNum > 0;

  async function createCharge() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/charges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountNum, method, note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create charge.");
      setCharge(data.charge);
      setPayUrl(data.payUrl);
      if (method !== "tap") {
        setQr(await QRCode.toDataURL(data.payUrl, { width: 320, margin: 1 }));
      }
      setStep("result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Poll for payment completion once a charge exists.
  useEffect(() => {
    if (step !== "result" || !charge || charge.status === "paid") return;
    pollRef.current = setInterval(async () => {
      const res = await fetch(`/api/charges/${charge.id}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.charge?.status === "paid") {
        setCharge(data.charge);
        if (pollRef.current) clearInterval(pollRef.current);
      }
    }, 2500);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [step, charge]);

  function copyLink() {
    navigator.clipboard.writeText(payUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <>
      <AppHeader title="Receive money" back="/" />
      <main className="flex flex-1 flex-col gap-5 p-4">
        {step === "amount" && (
          <>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
              <label className="text-sm font-medium text-zinc-600">
                Amount to receive (AUD)
              </label>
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
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What's it for? (optional)"
                className="mt-3 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none"
              />
              <p className="mt-3 text-xs text-zinc-500">
                You always receive AUD. The payer is charged the equivalent in
                their own currency.
              </p>
            </div>
            <button
              disabled={!amountValid}
              onClick={() => setStep("method")}
              className="mt-auto rounded-xl bg-teal-700 p-4 font-semibold text-white disabled:opacity-40"
            >
              Next
            </button>
          </>
        )}

        {step === "method" && (
          <>
            <p className="text-sm text-zinc-600">
              Requesting <strong>{formatAud(Math.round(amountNum * 100))}</strong>
            </p>
            <div className="flex flex-col gap-2">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                    method === m.id
                      ? "border-teal-600 bg-teal-50"
                      : "border-zinc-200 bg-white"
                  }`}
                >
                  <span>
                    <span className="block text-sm font-semibold">{m.label}</span>
                    <span className="block text-xs text-zinc-500">{m.desc}</span>
                  </span>
                  <span
                    className={`h-4 w-4 rounded-full border ${
                      method === m.id
                        ? "border-teal-600 bg-teal-600"
                        : "border-zinc-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              disabled={loading}
              onClick={createCharge}
              className="mt-auto rounded-xl bg-teal-700 p-4 font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Creating…" : "Generate"}
            </button>
          </>
        )}

        {step === "result" && charge && (
          <div className="flex flex-1 flex-col gap-4">
            {charge.status === "paid" ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-3xl text-teal-700">
                  ✓
                </div>
                <h2 className="text-xl font-bold">Payment received</h2>
                <p className="text-zinc-600">
                  {formatAud(charge.amountAud)} added to your wallet.
                </p>
                <Link href="/" className="mt-2 rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white">
                  Back to wallet
                </Link>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-zinc-100">
                  <p className="text-sm text-zinc-500">Requesting</p>
                  <p className="text-3xl font-bold">{formatAud(charge.amountAud)}</p>

                  {method === "tap" ? (
                    <div className="mt-4 rounded-xl bg-amber-50 p-4 text-left text-sm text-amber-800">
                      <p className="font-semibold">Tap to pay needs approval</p>
                      <p className="mt-1">
                        Charging a card by tapping it to your Galaxy A56 requires
                        being an approved Tap-to-Pay provider (Stripe Connect +
                        card-network approval). Until that&apos;s set up, share the
                        QR code or link below — it works the same way.
                      </p>
                    </div>
                  ) : (
                    qr && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qr}
                        alt="Payment QR code"
                        className="mx-auto mt-4 h-56 w-56 rounded-xl"
                      />
                    )
                  )}

                  <p className="mt-4 text-xs text-zinc-500">
                    Scannable by anyone, anywhere — they pay with their card.
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
                  <p className="text-xs font-medium text-zinc-500">Payment link</p>
                  <p className="mt-1 truncate text-sm text-teal-700">{payUrl}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={copyLink}
                      className="flex-1 rounded-lg bg-teal-700 py-2 text-sm font-semibold text-white"
                    >
                      {copied ? "Copied" : "Copy link"}
                    </button>
                    <a
                      href={payUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 rounded-lg border border-zinc-200 py-2 text-center text-sm font-semibold text-zinc-700"
                    >
                      Open
                    </a>
                  </div>
                </div>

                <p className="text-center text-xs text-zinc-400">
                  Waiting for payment… this updates automatically.
                </p>
              </>
            )}
          </div>
        )}
      </main>
    </>
  );
}
