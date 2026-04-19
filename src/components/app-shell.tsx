"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PRIMARY_NAV = [
  {
    href: "/dashboard",
    label: "Dashboard",
    short: "Home",
    icon: IconHome,
  },
  {
    href: "/leads",
    label: "Leads",
    short: "Leads",
    icon: IconLeads,
  },
  {
    href: "/insights",
    label: "Pipeline",
    short: "Board",
    icon: IconFlow,
  },
  {
    href: "/follow-ups",
    label: "Follow-ups",
    short: "Tasks",
    icon: IconTasks,
  },
  {
    href: "/settings",
    label: "Settings",
    short: "More",
    icon: IconSettings,
  },
] as const;

const SECONDARY_NAV = [
  {
    href: "/reports",
    label: "Reports",
    icon: IconReports,
  },
  {
    href: "/notifications",
    label: "Alerts",
    icon: IconBell,
  },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-backdrop relative min-h-dvh">
      <div className="app-grain" aria-hidden />
      <div className="relative flex min-h-dvh">
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)]/90 px-4 py-8 backdrop-blur-xl md:flex">
          <div className="mb-10 px-2">
            <p className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold tracking-tight text-[var(--color-text)]">
              Lumière
            </p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-accent)]">
              Lead studio
            </p>
          </div>
          <nav className="flex flex-1 flex-col gap-1">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.href}
                {...item}
                active={
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                }
              />
            ))}
            <div className="my-3 border-t border-[var(--color-border)] pt-3">
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-subtle)]">
                Insights
              </p>
              {SECONDARY_NAV.map((item) => (
                <NavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  active={
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`)
                  }
                />
              ))}
            </div>
          </nav>
          <p className="px-2 text-[11px] leading-relaxed text-[var(--color-text-subtle)]">
            Synced from your sheet. Pipeline drag moves are stored locally in
            this browser.
          </p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
          <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 py-3 backdrop-blur-xl md:hidden">
            <p className="font-[family-name:var(--font-cormorant)] text-lg font-semibold tracking-tight text-[var(--color-text)]">
              Lumière
            </p>
            <div className="flex items-center gap-2">
              <Link
                href="/notifications"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] text-[var(--color-accent)] transition hover:border-[var(--color-border-strong)]"
                aria-label="Notifications"
              >
                <IconBell active={pathname.startsWith("/notifications")} />
              </Link>
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--color-accent)]">
                Leads
              </span>
            </div>
          </div>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 md:max-w-none md:px-10 md:pt-10 lg:px-12">
            {children}
          </main>
        </div>
      </div>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-[var(--color-border)] bg-[var(--color-surface)]/98 px-1 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-xl md:hidden"
        aria-label="Primary"
      >
        {PRIMARY_NAV.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-2 transition ${
                active
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              <item.icon active={active} />
              <span className="truncate text-[10px] font-medium tracking-wide">
                {item.short}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: (p: { active: boolean }) => React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
        active
          ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
          : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
      }`}
    >
      <Icon active={active} />
      {label}
    </Link>
  );
}

function IconHome({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={active ? "opacity-100" : "opacity-80"}
      aria-hidden
    >
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

function IconLeads({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={active ? "opacity-100" : "opacity-80"}
      aria-hidden
    >
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

function IconFlow({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={active ? "opacity-100" : "opacity-80"}
      aria-hidden
    >
      <path d="M4 19V5M4 19h16M8 17V9m4 8V7m4 10v-4" />
    </svg>
  );
}

function IconTasks({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={active ? "opacity-100" : "opacity-80"}
      aria-hidden
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function IconSettings({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={active ? "opacity-100" : "opacity-80"}
      aria-hidden
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function IconReports({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={active ? "opacity-100" : "opacity-80"}
      aria-hidden
    >
      <path d="M4 19V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14" />
      <path d="M8 15h2M8 11h8M8 7h5" />
    </svg>
  );
}

function IconBell({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={active ? "opacity-100" : "opacity-80"}
      aria-hidden
    >
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  );
}
