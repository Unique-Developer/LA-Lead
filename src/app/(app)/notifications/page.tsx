import Link from "next/link";
import { loadLeads } from "@/lib/leads-load";
import { getCreatedTimeFromRow, getLeadStatusFromRow } from "@/lib/field-map";
import { PageHeader } from "@/components/page-header";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseTime(s: string): number {
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : 0;
}

export default async function NotificationsPage() {
  const { leads, fetchError } = await loadLeads();

  const t0 = new Date();
  t0.setHours(0, 0, 0, 0);
  const t1 = new Date();
  t1.setHours(23, 59, 59, 999);

  const newToday = leads.filter((l) => {
    const ct = parseTime(getCreatedTimeFromRow(l.raw));
    return ct >= t0.getTime() && ct <= t1.getTime();
  });

  const unassigned = leads.filter(
    (l) => getLeadStatusFromRow(l.raw) === "Unassigned",
  );

  return (
    <div>
      <PageHeader
        eyebrow="Alerts"
        title="Notifications"
        description="High-signal events from your sheet: new leads today and items that still need a status."
      />

      {fetchError ? (
        <div className="mb-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-950">
          <p className="font-medium">Could not load the sheet</p>
          <p className="mt-2 text-amber-950/90">{fetchError}</p>
        </div>
      ) : null}

      <ul className="space-y-3">
        <Notif
          title="New leads today"
          body={`${newToday.length} lead${newToday.length === 1 ? "" : "s"} with created_time landing today.`}
          href="/dashboard"
        />
        <Notif
          title="Status gaps"
          body={`${unassigned.length} lead${unassigned.length === 1 ? "" : "s"} still Unassigned in lead_status.`}
          href="/insights"
        />
        <Notif
          title="Follow-up radar"
          body="See who is due in the next two weeks on the Follow-ups page."
          href="/follow-ups"
        />
      </ul>
    </div>
  );
}

function Notif({
  title,
  body,
  href,
}: {
  title: string;
  body: string;
  href: string;
}) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-5">
      <div>
        <p className="font-medium text-[var(--color-text)]">{title}</p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{body}</p>
      </div>
      <Link
        href={href}
        className="shrink-0 rounded-xl border border-[var(--color-border)] px-3 py-1.5 text-xs font-semibold text-[var(--color-accent)] transition hover:border-[var(--color-border-strong)]"
      >
        Open
      </Link>
    </li>
  );
}
