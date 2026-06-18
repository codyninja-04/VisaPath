"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("sending");
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/history` : undefined,
      },
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      setStatus("sent");
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-2xl font-semibold text-ink">Sign in</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Signing in is optional. It just lets you keep your checks across devices.
        We will email you a magic link, no password to remember.
      </p>

      {status === "sent" ? (
        <div className="mt-6 rounded-lg border border-band-good/30 bg-band-good/10 p-4 text-sm text-band-strong">
          Check your inbox. We sent a sign-in link to{" "}
          <span className="font-medium">{email}</span>.
        </div>
      ) : (
        <form onSubmit={sendLink} className="mt-6 space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-surface-sunken bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
          >
            {status === "sending" ? "Sending…" : "Email me a link"}
          </button>
          {status === "error" && (
            <p className="rounded-md bg-band-low/10 px-3 py-2 text-sm text-band-low">
              {message}
            </p>
          )}
        </form>
      )}

      <p className="mt-6 text-center text-sm text-ink-faint">
        <Link href="/assess" className="text-brand-600 hover:underline">
          Skip and just check an offer
        </Link>
      </p>
    </div>
  );
}
