import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DISPLAY_LABELS,
  getFollowUpNoteFromRow,
  getLeadStatusFromRow,
  getSalesRepFromRow,
  getLeadSourceFromRow,
  getFollowUpDateFromRow,
  getTagsFromRow,
  getNotesFromRow,
} from "@/lib/field-map";
import { findLeadBySlug, getLeadKey } from "@/lib/lead-route";
import { loadLeads } from "@/lib/leads-load";
import { PageHeader } from "@/components/page-header";
import { getCrmBundle } from "@/lib/crm-service";
import { LeadCrmPanel } from "@/components/lead-crm-panel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ leadId: string }> };

export default async function LeadDetailPage({ params }: Props) {
  const { leadId } = await params;
  const { leads, fetchError } = await loadLeads();
  const lead = findLeadBySlug(leads, leadId);
  if (!lead) notFound();

  const status = getLeadStatusFromRow(lead.raw);
  const source = getLeadSourceFromRow(lead.raw);
  const rep = getSalesRepFromRow(lead.raw);
  const nextFu = getFollowUpDateFromRow(lead.raw);
  const tags = getTagsFromRow(lead.raw);
  const sheetNotes = getNotesFromRow(lead.raw);
  const sheetFollowUps = [1, 2, 3].map((n) =>
    getFollowUpNoteFromRow(lead.raw, n as 1 | 2 | 3),
  );

  const leadKey = getLeadKey(lead);
  const bundle = await getCrmBundle(leadKey);

  const extraKeys = Object.keys(lead.raw).filter((k) => k.trim().length > 0);

  const hasSheetExtras =
    sheetNotes.trim().length > 0 ||
    sheetFollowUps.some((s) => s.trim().length > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Lead"
        title={lead.fullName || "Untitled lead"}
        description={`#${lead.leadNumber || "—"} · ${status}`}
        action={
          <Link
            href="/leads"
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-border-strong)]"
          >
            ← Back to list
          </Link>
        }
      />

      {fetchError ? (
        <div className="mb-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-950">
          <p className="font-medium">Sheet warning</p>
          <p className="mt-2 text-amber-950/90">{fetchError}</p>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
            <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
              Profile
            </h2>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              Core fields below are read from your Google Sheet (synced on
              refresh).
            </p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {(Object.keys(DISPLAY_LABELS) as (keyof typeof DISPLAY_LABELS)[]).map(
                (key) => (
                  <div key={key} className="space-y-1">
                    <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                      {DISPLAY_LABELS[key]}
                    </dt>
                    <dd className="text-sm text-[var(--color-text)]">
                      {(lead[key] as string) || "—"}
                    </dd>
                  </div>
                ),
              )}
              <div className="space-y-1">
                <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Source
                </dt>
                <dd className="text-sm text-[var(--color-text)]">{source}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Owner / rep
                </dt>
                <dd className="text-sm text-[var(--color-text)]">{rep}</dd>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Tags (sheet)
                </dt>
                <dd className="flex flex-wrap gap-2">
                  {tags.length === 0 ? (
                    <span className="text-sm text-[var(--color-text-muted)]">—</span>
                  ) : (
                    tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-[var(--color-border)] bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-medium text-[var(--color-accent)]"
                      >
                        {t}
                      </span>
                    ))
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {hasSheetExtras ? (
            <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)]/80 p-6">
              <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
                Sheet snapshot (read-only)
              </h2>
              <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                Values imported from optional sheet columns — use the workspace
                below for day-to-day CRM work stored in the app.
              </p>
              {sheetNotes.trim() ? (
                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    notes / comments (sheet)
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--color-text)]">
                    {sheetNotes}
                  </p>
                </div>
              ) : null}
              {sheetFollowUps.some((s) => s.trim()) ? (
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {sheetFollowUps.map((text, i) =>
                    text.trim() ? (
                      <div
                        key={i}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                          Sheet follow-up {i + 1}
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--color-text)]">
                          {text}
                        </p>
                      </div>
                    ) : null,
                  )}
                </div>
              ) : null}
            </div>
          ) : null}

          <LeadCrmPanel leadId={leadId} initial={bundle} />
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
            <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <span className="text-[var(--color-text-muted)]">Phone · </span>
                <span className="text-[var(--color-text)]">{lead.phone || "—"}</span>
              </li>
              <li>
                <span className="text-[var(--color-text-muted)]">Email · </span>
                <span className="break-all text-[var(--color-text)]">
                  {lead.email || "—"}
                </span>
              </li>
              <li>
                <span className="text-[var(--color-text-muted)]">City · </span>
                <span className="text-[var(--color-text)]">{lead.city || "—"}</span>
              </li>
              <li>
                <span className="text-[var(--color-text-muted)]">Next touch (sheet) · </span>
                <span className="text-[var(--color-text)]">{nextFu || "—"}</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)]/60 p-6">
            <h3 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
              Deals history
            </h3>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Map deal value columns later — for now track stage in Pipeline and
              notes in Workspace.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
            <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
              Raw row keys
            </h2>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              {extraKeys.length} columns from the sheet header row.
            </p>
            <ul className="mt-3 max-h-48 overflow-auto text-xs text-[var(--color-text-subtle)]">
              {extraKeys.map((k) => (
                <li key={k} className="truncate font-mono">
                  {k}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[11px] leading-relaxed text-[var(--color-text-subtle)]">
            CRM key:{" "}
            <code className="break-all rounded bg-[var(--color-surface-muted)] px-1 font-mono text-[10px]">
              {leadKey}
            </code>
          </p>
        </aside>
      </div>
    </div>
  );
}
