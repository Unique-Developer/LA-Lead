"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Could not sign in");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full space-y-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-8 shadow-[0_24px_80px_rgba(17,79,117,0.12)] backdrop-blur-sm"
    >
      <div className="space-y-1.5 text-center">
        <p className="text-lg font-semibold text-[var(--color-text)]">
          Sign in to continue
        </p>
        <p className="text-sm text-[var(--color-text-muted)]">
          Enter the password for your workspace.
        </p>
      </div>

      <label className="block space-y-2">
        <span className="text-xs font-medium text-[var(--color-text-muted)]">
          Password
        </span>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3.5 text-[var(--color-text)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] outline-none ring-0 transition focus:border-[var(--color-border-strong)] focus:ring-2 focus:ring-[var(--color-accent)]/25"
          placeholder="••••••••"
          required
        />
      </label>

      {error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-center text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-[var(--color-accent)] py-3.5 text-sm font-semibold text-[var(--color-on-accent)] shadow-lg shadow-[rgba(17,79,117,0.25)] transition hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Enter workspace"}
      </button>
    </form>
  );
}
