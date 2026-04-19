import { loadLeads } from "@/lib/leads-load";
import { PageHeader } from "@/components/page-header";
import { PipelineBoard } from "@/components/pipeline-board";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const { leads, fetchError } = await loadLeads();

  return (
    <div>
      <PageHeader
        eyebrow="Pipeline"
        title="Lead status board"
        description="Kanban view of stages from lead_status — drag cards to reorganize locally, open a card for full details."
      />

      {fetchError ? (
        <div className="mb-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-950">
          <p className="font-medium">Could not load the sheet</p>
          <p className="mt-2 text-amber-950/90">{fetchError}</p>
        </div>
      ) : null}

      <PipelineBoard leads={leads} />
    </div>
  );
}
