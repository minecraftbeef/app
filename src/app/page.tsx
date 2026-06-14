"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { TxList } from "@/components/TxList";
import { formatAud } from "@/lib/money";
import type { Transaction } from "@/lib/types";

type WalletResponse = {
  balanceAud: number;
  transactions: Transaction[];
  stripeEnabled: boolean;
};

const ACTIONS = [
  { href: "/receive", label: "Receive", icon: "M12 5v14M5 12h14" },
  { href: "/send", label: "Send", icon: "M5 12h14M13 6l6 6-6 6" },
  { href: "/deposit", label: "Deposit", icon: "M12 19V5M5 12l7-7 7 7" },
  { href: "/withdraw", label: "Withdraw", icon: "M12 5v14M5 12l7 7 7-7" },
];

export default function Home() {
  const [data, setData] = useState<WalletResponse | null>(null);

  useEffect(() => {
    fetch("/api/wallet")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col gap-5 p-4">
        <section className="rounded-2xl bg-gradient-to-br from-teal-700 to-teal-900 p-5 text-white shadow-sm">
          <p className="text-xs uppercase tracking-wide text-teal-100">
            Wallet balance
          </p>
          <p className="mt-1 text-4xl font-bold">
            {data ? formatAud(data.balanceAud) : "—"}
          </p>
          <p className="mt-2 text-xs text-teal-100">
            {data?.stripeEnabled
              ? "Live mode · Stripe connected"
              : "Demo mode · no real money moves"}
          </p>
        </section>

        <section className="grid grid-cols-4 gap-2">
          {ACTIONS.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex flex-col items-center gap-2 rounded-xl bg-white p-3 text-center shadow-sm ring-1 ring-zinc-100 active:scale-95"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={a.icon} />
                </svg>
              </span>
              <span className="text-xs font-medium text-zinc-700">{a.label}</span>
            </Link>
          ))}
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
          <h2 className="mb-1 text-sm font-semibold text-zinc-700">
            Recent activity
          </h2>
          <TxList transactions={data?.transactions ?? []} />
        </section>
      </main>
    </>
  );
}
