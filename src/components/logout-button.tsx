"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  variant?: "default" | "ghost" | "danger";
  className?: string;
};

export function LogoutButton({ variant = "default", className = "" }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-50";
  const styles =
    variant === "ghost"
      ? "border border-transparent text-[var(--color-text-muted)] hover:border-[var(--color-border)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
      : variant === "danger"
        ? "border border-red-500/30 bg-red-500/10 text-red-200 hover:bg-red-500/20"
        : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-sm hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]";

  return (
    <button
      type="button"
      onClick={() => void logout()}
      disabled={pending}
      className={`${base} ${styles} ${className}`}
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
