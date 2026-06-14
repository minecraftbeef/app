"use client";

import { formatAud, formatCurrency } from "@/lib/money";
import type { Transaction } from "@/lib/types";

const LABEL: Record<Transaction["type"], string> = {
  received: "Received",
  withdrawal: "Withdrawal",
  sent: "Sent",
  deposit: "Deposit",
};

function sign(type: Transaction["type"]): "+" | "-" {
  return type === "received" || type === "deposit" ? "+" : "-";
}

export function TxList({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) {
    return (
      <p className="px-1 py-6 text-center text-sm text-zinc-400">
        No activity yet.
      </p>
    );
  }
  return (
    <ul className="flex flex-col divide-y divide-zinc-100">
      {transactions.map((tx) => {
        const credit = sign(tx.type) === "+";
        return (
          <li key={tx.id} className="flex items-center gap-3 py-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                credit ? "bg-teal-50 text-teal-700" : "bg-zinc-100 text-zinc-500"
              }`}
            >
              {credit ? "↓" : "↑"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{LABEL[tx.type]}</p>
              <p className="truncate text-xs text-zinc-500">{tx.counterparty}</p>
            </div>
            <div className="text-right">
              <p
                className={`text-sm font-semibold ${
                  credit ? "text-teal-700" : "text-zinc-800"
                }`}
              >
                {sign(tx.type)}
                {formatAud(tx.amountAud)}
              </p>
              {tx.currency && tx.foreignAmount != null && (
                <p className="text-xs text-zinc-400">
                  {formatCurrency(tx.foreignAmount, tx.currency)}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
