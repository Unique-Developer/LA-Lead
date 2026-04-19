/** Canonical pipeline columns (Kanban). Sheet statuses are mapped here. */

export const PIPELINE_COLUMNS = [
  "New",
  "Contacted",
  "Not Qualified",
  "Qualified",
  "Interested",
  "Proposal Sent",
  "Negotiation",
  "Deal Done",
  "Lost",
] as const;

export type PipelineColumn = (typeof PIPELINE_COLUMNS)[number];

const STAGE_ALIASES: Record<PipelineColumn, string[]> = {
  New: ["new", "unassigned", "fresh", "incoming"],
  Contacted: ["contacted", "contact", "reached", "called"],
  "Not Qualified": [
    "not qualified",
    "unqualified",
    "disqualified",
    "nq",
    "not qual",
  ],
  Qualified: ["qualified", "qualify", "qlf"],
  Interested: ["interested", "interest", "warm"],
  "Proposal Sent": [
    "proposal",
    "proposal sent",
    "sent proposal",
    "quote sent",
  ],
  Negotiation: ["negotiation", "negotiate", "neg", "discuss"],
  "Deal Done": [
    "deal done",
    "won",
    "closed won",
    "converted",
    "success",
    "completed",
  ],
  Lost: ["lost", "closed lost", "dead", "reject"],
};

export function inferStageFromStatus(status: string): PipelineColumn {
  const s = status.trim().toLowerCase();
  if (!s) return "New";

  if (
    s.includes("not qualified") ||
    s.includes("unqualified") ||
    s.includes("disqualified") ||
    s === "nq"
  ) {
    return "Not Qualified";
  }

  for (const col of PIPELINE_COLUMNS) {
    if (col === "Not Qualified") continue;
    const aliases = STAGE_ALIASES[col];
    if (aliases.some((a) => s === a || s.includes(a))) {
      return col;
    }
  }

  return "New";
}
