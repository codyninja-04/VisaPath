import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "VisaPath, an S Pass eligibility estimate for Singapore",
  description:
    "Check how likely a Singapore job offer is to clear S Pass requirements before you accept it. An informed estimate based on current MOM criteria, not an official determination.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-surface-sunken bg-surface-card">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-500 text-sm text-white">
                V
              </span>
              VisaPath
            </Link>
            <nav className="flex items-center gap-5 text-sm text-ink-soft">
              <Link href="/guide" className="hover:text-brand-600">
                Guide
              </Link>
              <Link href="/history" className="hover:text-brand-600">
                My checks
              </Link>
              <Link
                href="/assess"
                className="rounded-md bg-brand-500 px-3 py-1.5 font-medium text-white hover:bg-brand-600"
              >
                Check an offer
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-surface-sunken bg-surface-card">
          <div className="mx-auto max-w-5xl px-5 py-6 text-sm text-ink-faint">
            <p>
              VisaPath gives an informed estimate based on publicly available MOM
              criteria. It is not an official determination. Only the Ministry of
              Manpower can approve or reject an S Pass application.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
