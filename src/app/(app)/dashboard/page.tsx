import Link from "next/link";
import { getCreatedTimeFromRow, getLeadStatusFromRow } from "@/lib/field-map";
import { loadLeads } from "@/lib/leads-load";
import { computeDashboardAnalytics } from "@/lib/analytics";
import { PageHeader } from "@/components/page-header";
import {
  DonutMetric,
  HorizontalBarList,
  MonthlyGrowthChart,
} from "@/components/dashboard-charts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseTime(s: string): number {
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : 0;
}

export default async function DashboardPage() {
  const { leads, fetchError } = await loadLeads();
  const a = computeDashboardAnalytics(leads);

  const sortedByRecent = [...leads].sort(
    (x, y) =>
      parseTime(getCreatedTimeFromRow(y.raw)) -
      parseTime(getCreatedTimeFromRow(x.raw)),
  );
  const recent = sortedByRecent.slice(0, 5);

  const monthlyPoints = a.monthlyCounts.map((m) => ({
    label: m.label,
    value: m.count,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Post-login snapshot: totals, funnel health, sources, and trends — driven by your sheet columns (add lead_source, sales_rep, follow_up_date for richer views)."
      />

      {fetchError ? (
        <div className="mb-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-950">
          <p className="font-medium">Could not load the sheet</p>
          <p className="mt-2 text-amber-950/90">{fetchError}</p>
          <p className="mt-3 text-xs text-amber-900/85">
            Check{" "}
            <code className="rounded-md bg-amber-500/15 px-1.5 py-0.5 font-mono text-[11px]">
              .env.local
            </code>{" "}
            and share the sheet with your service account as Viewer.
          </p>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total leads" value={a.totalLeads} hint="Non-empty rows" />
        <StatCard label="New leads today" value={a.newToday} hint="created_time" />
        <StatCard label="Qualified leads" value={a.qualified} hint="Mapped to Qualified" />
        <StatCard label="Converted leads" value={a.converted} hint="Deal Done stage" />
        <StatCard label="Lost leads" value={a.lost} hint="Lost stage" />
        <StatCard
          label="Follow-ups due today"
          value={a.followUpsDueToday}
          hint="follow_up_date"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <MonthlyGrowthChart points={monthlyPoints} growthPct={a.monthlyGrowthPct} />
        <HorizontalBarList
          title="Leads by month"
          subtitle="Counts from created_time when present."
          rows={a.monthlyCounts.map((m) => ({ label: m.label, value: m.count }))}
        />
        <DonutMetric
          label="Conversion rate"
          valuePct={a.conversionRatePct}
          caption="Deal Done ÷ all leads"
        />
        <HorizontalBarList
          title="Top sales executive"
          subtitle="Uses sales_rep / assigned_to / owner when present."
          rows={a.topSalesExec.map((r) => ({ label: r.name, value: r.count }))}
          valueLabel="leads"
        />
        <HorizontalBarList
          title="Leads by source & performance"
          subtitle="lead_source · Website, Facebook, Referral — share of all leads"
          rows={a.sourcePerformance.map((r) => ({
            label: r.source,
            value: r.count,
            pct: r.pct,
          }))}
        />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
              Recent leads
            </h2>
            <Link
              href="/leads"
              className="text-xs font-medium text-[var(--color-accent)] hover:underline"
            >
              See all
            </Link>
          </div>
          <ul className="space-y-2">
            {recent.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-[var(--color-border-strong)] px-4 py-10 text-center text-sm text-[var(--color-text-muted)]">
                No leads yet. When your sheet fills, they will appear here.
              </li>
            ) : (
              recent.map((lead, idx) => (
                <li
                  key={`${lead.leadNumber}-${lead.phone}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--color-text)]">
                      {lead.fullName || "—"}
                    </p>
                    <p className="truncate text-xs text-[var(--color-text-muted)]">
                      {lead.city ? `${lead.city} · ` : ""}
                      {getLeadStatusFromRow(lead.raw)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-[var(--color-accent-soft)] px-2 py-1 text-[11px] font-medium tabular-nums text-[var(--color-accent)]">
                    #{lead.leadNumber || "—"}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-6">
          <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
            Quick links
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link
                className="font-medium text-[var(--color-accent)] hover:underline"
                href="/leads"
              >
                Lead management →
              </Link>
            </li>
            <li>
              <Link
                className="font-medium text-[var(--color-accent)] hover:underline"
                href="/insights"
              >
                Status pipeline (Kanban) →
              </Link>
            </li>
            <li>
              <Link
                className="font-medium text-[var(--color-accent)] hover:underline"
                href="/follow-ups"
              >
                Follow-up management →
              </Link>
            </li>
            <li>
              <Link
                className="font-medium text-[var(--color-accent)] hover:underline"
                href="/reports"
              >
                Reports & analytics →
              </Link>
            </li>
            <li>
              <Link
                className="font-medium text-[var(--color-accent)] hover:underline"
                href="/notifications"
              >
                Notifications →
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
        {label}
      </p>
      <p className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl font-semibold text-[var(--color-text)]">
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-xs text-[var(--color-text-subtle)]">{hint}</p>
      ) : null}
    </div>
  );
}
