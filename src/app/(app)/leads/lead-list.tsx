"use client";

import type { DisplayRow } from "@/lib/field-map";
import {
  DISPLAY_LABELS,
  getCreatedTimeFromRow,
  getLeadStatusFromRow,
  getTagsFromRow,
} from "@/lib/field-map";
import { getLeadSlug } from "@/lib/lead-route";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const ORDER: (keyof Omit<DisplayRow, "raw">)[] = [
  "leadNumber",
  "fullName",
  "youAre",
  "companyName",
  "phone",
  "email",
  "city",
  "lookingFor",
  "whenLighting",
];

type SortKey = "recent" | "name-asc" | "name-desc" | "status";

type Props = { leads: DisplayRow[] };

function parseTime(s: string): number {
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : 0;
}

export function LeadList({ leads }: Props) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");
  const [busy, setBusy] = useState(false);

  const filteredSorted = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = leads;
    if (needle) {
      list = leads.filter((lead) => {
        const hay = ORDER.map((k) => lead[k]).join(" ").toLowerCase();
        return hay.includes(needle);
      });
    }
    const next = [...list];
    switch (sort) {
      case "recent":
        next.sort(
          (a, b) =>
            parseTime(getCreatedTimeFromRow(b.raw)) -
            parseTime(getCreatedTimeFromRow(a.raw)),
        );
        break;
      case "name-asc":
        next.sort((a, b) =>
          (a.fullName || "").localeCompare(b.fullName || "", undefined, {
            sensitivity: "base",
          }),
        );
        break;
      case "name-desc":
        next.sort((a, b) =>
          (b.fullName || "").localeCompare(a.fullName || "", undefined, {
            sensitivity: "base",
          }),
        );
        break;
      case "status":
        next.sort((a, b) =>
          getLeadStatusFromRow(a.raw).localeCompare(
            getLeadStatusFromRow(b.raw),
            undefined,
            { sensitivity: "base" },
          ),
        );
        break;
      default:
        break;
    }
    return next;
  }, [leads, q, sort]);

  async function refresh() {
    setBusy(true);
    try {
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Search leads</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone, email, city…"
            className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 py-3 pl-11 pr-4 text-sm text-[var(--color-text)] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] outline-none ring-0 transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-border-strong)] focus:ring-2 focus:ring-[var(--color-accent)]/25"
          />
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.2-3.2" />
            </svg>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-muted)]">
            <span className="sr-only">Sort leads</span>
            <span className="hidden sm:inline">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25"
            >
              <option value="recent">Newest</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
              <option value="status">Status</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={busy}
            className="shrink-0 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-primary-soft)] disabled:opacity-50"
          >
            {busy ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      <p className="text-xs text-[var(--color-text-muted)]">
        Showing{" "}
        <span className="font-medium text-[var(--color-text)]">
          {filteredSorted.length}
        </span>{" "}
        of{" "}
        <span className="font-medium text-[var(--color-text)]">
          {leads.length}
        </span>{" "}
        leads
      </p>

      <ul className="space-y-4 pb-8">
        {filteredSorted.map((lead, idx) => {
          const status = getLeadStatusFromRow(lead.raw);
          const tags = getTagsFromRow(lead.raw);
          const slug = getLeadSlug(lead);
          return (
            <li
              key={`${lead.leadNumber}-${lead.phone}-${idx}`}
              className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-5 shadow-[0_0_0_1px_rgba(17,79,117,0.04)] transition hover:border-[var(--color-border-strong)]"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                    {DISPLAY_LABELS.leadNumber}
                  </p>
                  <Link
                    href={`/leads/${slug}`}
                    className="mt-1 block truncate font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)] transition hover:text-[var(--color-accent)]"
                  >
                    {lead.fullName || "—"}
                  </Link>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-accent)]">
                      {status}
                    </span>
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-text-muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-xs tabular-nums font-semibold text-[var(--color-accent)]">
                    #{lead.leadNumber || "—"}
                  </span>
                  <Link
                    href={`/leads/${slug}`}
                    className="text-xs font-semibold text-[var(--color-accent)] hover:underline"
                  >
                    Open detail →
                  </Link>
                </div>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                {ORDER.filter((k) => k !== "leadNumber" && k !== "fullName").map(
                  (key) => (
                    <div key={key} className="space-y-1">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                        {DISPLAY_LABELS[key]}
                      </dt>
                      <dd className="text-sm leading-relaxed text-[var(--color-text)]">
                        {lead[key] || "—"}
                      </dd>
                    </div>
                  ),
                )}
              </dl>
            </li>
          );
        })}
      </ul>

      {filteredSorted.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-muted)]/40 px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">
          No leads match your search.
        </p>
      ) : null}
    </div>
  );
}
