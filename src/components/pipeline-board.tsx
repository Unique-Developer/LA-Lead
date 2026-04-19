"use client";

import Link from "next/link";
import type { DisplayRow } from "@/lib/field-map";
import { getLeadStatusFromRow } from "@/lib/field-map";
import { getLeadSlug } from "@/lib/lead-route";
import {
  PIPELINE_COLUMNS,
  inferStageFromStatus,
  type PipelineColumn,
} from "@/lib/pipeline-stages";
import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "la-lead-pipeline-v1";

function loadOverrides(): Record<string, PipelineColumn> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    const out: Record<string, PipelineColumn> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if ((PIPELINE_COLUMNS as readonly string[]).includes(v)) {
        out[k] = v as PipelineColumn;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function persistOverrides(next: Record<string, PipelineColumn>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function PipelineBoard({ leads }: { leads: DisplayRow[] }) {
  const [overrides, setOverrides] = useState<Record<string, PipelineColumn>>({});

  useEffect(() => {
    setOverrides(loadOverrides());
  }, []);

  const columns = useMemo(() => {
    const map = new Map<PipelineColumn, DisplayRow[]>();
    for (const col of PIPELINE_COLUMNS) {
      map.set(col, []);
    }
    for (const lead of leads) {
      const key = getLeadSlug(lead);
      const stage =
        overrides[key] ?? inferStageFromStatus(getLeadStatusFromRow(lead.raw));
      const list = map.get(stage) ?? [];
      list.push(lead);
      map.set(stage, list);
    }
    return map;
  }, [leads, overrides]);

  function onDragStart(e: React.DragEvent, lead: DisplayRow) {
    e.dataTransfer.setData("text/plain", getLeadSlug(lead));
    e.dataTransfer.effectAllowed = "move";
  }

  function onDrop(e: React.DragEvent, col: PipelineColumn) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (!id) return;
    setOverrides((prev) => {
      const next = { ...prev, [id]: col };
      persistOverrides(next);
      return next;
    });
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  function clearOverrides() {
    setOverrides({});
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-[var(--color-text-muted)]">
          Drag cards between columns. Moves are saved in this browser until you
          reset — your Google Sheet is still the source of truth for exports.
        </p>
        <button
          type="button"
          onClick={clearOverrides}
          className="shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-border-strong)]"
        >
          Reset board
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {PIPELINE_COLUMNS.map((col) => (
          <div
            key={col}
            className="flex min-h-[min(60vh,520px)] w-[min(100%,260px)] shrink-0 flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, col)}
          >
            <h3 className="mb-3 flex items-baseline justify-between gap-2 px-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                {col}
              </span>
              <span className="text-[11px] tabular-nums text-[var(--color-text-subtle)]">
                {columns.get(col)?.length ?? 0}
              </span>
            </h3>
            <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
              {(columns.get(col) ?? []).map((lead) => (
                <li
                  key={getLeadSlug(lead)}
                  draggable
                  onDragStart={(e) => onDragStart(e, lead)}
                  className="cursor-grab rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-3 shadow-sm active:cursor-grabbing"
                >
                  <Link
                    href={`/leads/${getLeadSlug(lead)}`}
                    className="block space-y-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="line-clamp-2 font-medium leading-snug text-[var(--color-text)]">
                      {lead.fullName || "—"}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      #{lead.leadNumber || "—"}
                      {lead.city ? ` · ${lead.city}` : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
