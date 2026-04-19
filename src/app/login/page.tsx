import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="app-backdrop relative flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="app-grain" aria-hidden />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[min(100%,42rem)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(212,175,122,0.12),transparent)] blur-3xl" />

      <header className="relative z-10 mb-10 max-w-md text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
          Lumière Leads
        </p>
        <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold tracking-tight text-[var(--color-text)] sm:text-4xl">
          Welcome in
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
          Your luxury lighting pipeline — synced from Google Sheets, ready on
          your phone.
        </p>
      </header>

      <div className="relative z-10 w-full max-w-md">
        <LoginForm />
      </div>

      <p className="relative z-10 mt-10 max-w-sm text-center text-xs leading-relaxed text-[var(--color-text-subtle)]">
        Password-protected. Only you and your team can view leads.
      </p>
    </div>
  );
}
