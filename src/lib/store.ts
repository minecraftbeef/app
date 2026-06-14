import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { Charge, DB, Transaction, TxType } from "./types";

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const DEFAULT_DB: DB = {
  balanceAud: 0,
  charges: [],
  transactions: [],
};

async function ensureFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
  }
}

async function readDb(): Promise<DB> {
  await ensureFile();
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<DB>;
    return {
      balanceAud: parsed.balanceAud ?? 0,
      charges: parsed.charges ?? [],
      transactions: parsed.transactions ?? [],
    };
  } catch {
    return { ...DEFAULT_DB };
  }
}

async function writeDb(db: DB): Promise<void> {
  await ensureFile();
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export async function getDb(): Promise<DB> {
  return readDb();
}

export async function getCharge(id: string): Promise<Charge | undefined> {
  const db = await readDb();
  return db.charges.find((c) => c.id === id);
}

export async function saveCharge(charge: Charge): Promise<Charge> {
  const db = await readDb();
  const idx = db.charges.findIndex((c) => c.id === charge.id);
  if (idx >= 0) db.charges[idx] = charge;
  else db.charges.unshift(charge);
  await writeDb(db);
  return charge;
}

export async function addTransaction(
  tx: Omit<Transaction, "id" | "createdAt"> & { createdAt?: string },
): Promise<Transaction> {
  const db = await readDb();
  const full: Transaction = {
    id: newId("txn"),
    createdAt: tx.createdAt ?? new Date().toISOString(),
    ...tx,
  };
  db.transactions.unshift(full);
  await writeDb(db);
  return full;
}

// Apply a balance delta (positive credits, negative debits) and record a tx.
export async function applyToWallet(params: {
  delta: number; // cents, signed
  type: TxType;
  description: string;
  counterparty: string;
  currency?: string;
  foreignAmount?: number;
}): Promise<{ balanceAud: number; transaction: Transaction }> {
  const db = await readDb();
  db.balanceAud += params.delta;
  const transaction: Transaction = {
    id: newId("txn"),
    type: params.type,
    amountAud: Math.abs(params.delta),
    createdAt: new Date().toISOString(),
    description: params.description,
    counterparty: params.counterparty,
    currency: params.currency,
    foreignAmount: params.foreignAmount,
  };
  db.transactions.unshift(transaction);
  await writeDb(db);
  return { balanceAud: db.balanceAud, transaction };
}
