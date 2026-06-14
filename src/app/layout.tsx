import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = {
  title: BRAND,
  description: `${BRAND} — send and receive money worldwide, settled in AUD.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-zinc-100 text-zinc-900 antialiased">
        <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-zinc-50 shadow-sm">
          {children}
        </div>
      </body>
    </html>
  );
}
