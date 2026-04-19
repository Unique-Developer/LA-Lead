import Link from "next/link";
import { loadLeads } from "@/lib/leads-load";
import { computeDashboardAnalytics } from "@/lib/analytics";
import { PageHeader } from "@/components/page-header";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const { leads, fetchError } = await loadLeads();
  const a = computeDashboardAnalytics(leads);

  return (
    <div>
      <PageHeader
        eyebrow="Reports"
        title="Analytics & exports"
        description="Conversion, performance, sources, and revenue-style rollups mirror your sheet — open the dashboard for live charts."
      />

      {fetchError ? (
        <div className="mb-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-950">
          <p className="font-medium">Could not load the sheet</p>
          <p className="mt-2 text-amber-950/90">{fetchError}</p>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <ReportCard
          title="Lead conversion report"
          body={`${a.conversionRatePct}% of leads are in Deal Done (converted). Total pipeline: ${a.totalLeads}.`}
        />
        <ReportCard
          title="User performance"
          body={
            a.topSalesExec.length
              ? `Top rep: ${a.topSalesExec[0].name} (${a.topSalesExec[0].count} leads).`
              : "Add sales_rep / assigned_to to measure owners."
          }
        />
        <ReportCard
          title="Source report"
          body={
            a.leadsBySource.length
              ? `Leading source: ${a.leadsBySource[0].source} (${a.leadsBySource[0].count}).`
              : "Sources appear when lead_source is populated."
          }
        />
        <ReportCard
          title="Revenue report"
          body="Connect deal value columns to unlock revenue — placeholder until amount fields are mapped."
        />
      </div>

      <section className="mt-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
          Cadence
        </h2>
        <ul className="mt-4 space-y-2 text-sm text-[var(--color-text-muted)]">
          <li>· Daily — use Follow-ups for today&apos;s calls.</li>
          <li>· Weekly — review Pipeline board for stalled stages.</li>
          <li>· Monthly — Dashboard monthly trend for growth.</li>
        </ul>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex rounded-xl bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-accent)] transition hover:opacity-95"
        >
          Open dashboard charts
        </Link>
      </section>
    </div>
  );
}

function ReportCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
      <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
        {body}
      </p>
    </article>
  );
}
