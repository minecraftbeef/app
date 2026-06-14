import Link from "next/link";
import { BRAND } from "@/lib/config";

export function AppHeader({
  title,
  back,
}: {
  title?: string;
  back?: string;
}) {
  return (
    <header className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-3">
      {back ? (
        <Link
          href={back}
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
      ) : (
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white">
          OS
        </div>
      )}
      <div className="flex flex-col">
        <span className="text-sm font-semibold leading-tight">
          {title ?? BRAND}
        </span>
        {!title && (
          <span className="text-xs text-zinc-500">Settled in AUD</span>
        )}
      </div>
    </header>
  );
}
