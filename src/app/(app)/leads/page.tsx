import { loadLeads } from "@/lib/leads-load";
import { PageHeader } from "@/components/page-header";
import { LeadList } from "./lead-list";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const { leads, fetchError } = await loadLeads();

  return (
    <div>
      <PageHeader
        eyebrow="Library"
        title="Leads"
        description="Every card mirrors your sheet: no rewriting, no guessing — search and refresh when you need the latest."
      />

      {fetchError ? (
        <div className="mb-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-100">
          <p className="font-medium">Could not load the sheet</p>
          <p className="mt-2 text-amber-100/85">{fetchError}</p>
          <p className="mt-3 text-xs text-amber-200/80">
            Check{" "}
            <code className="rounded-md bg-amber-500/15 px-1.5 py-0.5 font-mono text-[11px]">
              .env.local
            </code>{" "}
            (spreadsheet id, service account JSON, and that the sheet is shared
            with the service account email as Viewer).
          </p>
        </div>
      ) : null}

      <LeadList leads={leads} />
    </div>
  );
}
