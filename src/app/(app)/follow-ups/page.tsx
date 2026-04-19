import Link from "next/link";
import {
  getFollowUpDateFromRow,
  getLeadStatusFromRow,
} from "@/lib/field-map";
import { getLeadSlug } from "@/lib/lead-route";
import { loadLeads } from "@/lib/leads-load";
import { PageHeader } from "@/components/page-header";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseTime(s: string): number {
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : 0;
}

export default async function FollowUpsPage() {
  const { leads, fetchError } = await loadLeads();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 14);

  const startMs = start.getTime();
  const endMs = end.getTime();

  const due = leads
    .map((l) => ({
      lead: l,
      t: parseTime(getFollowUpDateFromRow(l.raw)),
    }))
    .filter((x) => x.t >= startMs && x.t <= endMs)
    .sort((a, b) => a.t - b.t);

  const todayEnd = new Date(start);
  todayEnd.setHours(23, 59, 59, 999);
  const todayDue = due.filter((x) => x.t <= todayEnd.getTime());

  return (
    <div>
      <PageHeader
        eyebrow="Follow-ups"
        title="Tasks & reminders"
        description="Schedule calls and meetings from your process — dates read from follow_up_date / next_follow_up when those columns exist."
      />

      {fetchError ? (
        <div className="mb-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-950">
          <p className="font-medium">Could not load the sheet</p>
          <p className="mt-2 text-amber-950/90">{fetchError}</p>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
          <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
            Schedule call
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Log the next dial in your sheet or CRM — this view highlights who is
            due soon.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
          <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
            Schedule meeting
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Pair on-site visits with proposal stages — track them under
            Negotiation or Proposal Sent in the pipeline.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
          <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
            Reminders & alerts
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Browser alerts can be layered on next — for now, use the
            notifications page for at-a-glance signals.
          </p>
        </div>
      </div>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
            Daily focus
          </h2>
          <span className="text-xs font-medium text-[var(--color-text-muted)]">
            Today: {todayDue.length} · Next 14 days: {due.length}
          </span>
        </div>
        {due.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--color-border-strong)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">
            No follow-up dates in range. Add{" "}
            <span className="text-[var(--color-accent)]">follow_up_date</span> to
            your sheet to populate this list.
          </p>
        ) : (
          <ul className="space-y-2">
            {due.map(({ lead, t }) => (
              <li
                key={getLeadSlug(lead)}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-4 py-3"
              >
                <div className="min-w-0">
                  <Link
                    href={`/leads/${getLeadSlug(lead)}`}
                    className="font-medium text-[var(--color-text)] hover:text-[var(--color-accent)]"
                  >
                    {lead.fullName || "—"}
                  </Link>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {getLeadStatusFromRow(lead.raw)}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-semibold tabular-nums text-[var(--color-accent)]">
                    {new Date(t).toLocaleString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-[var(--color-text-subtle)]">Follow-up</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
