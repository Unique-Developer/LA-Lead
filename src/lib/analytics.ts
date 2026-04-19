import type { DisplayRow } from "@/lib/field-map";
import {
  getCreatedTimeFromRow,
  getLeadSourceFromRow,
  getLeadStatusFromRow,
  getSalesRepFromRow,
  getFollowUpDateFromRow,
} from "@/lib/field-map";
import { inferStageFromStatus } from "@/lib/pipeline-stages";

function parseTimeMs(s: string): number {
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : 0;
}

function startOfTodayMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function endOfTodayMs(): number {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

function monthKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  if (!y || !m) return key;
  return new Date(y, m - 1, 1).toLocaleString(undefined, {
    month: "short",
    year: "numeric",
  });
}

export type DashboardAnalytics = {
  totalLeads: number;
  newToday: number;
  qualified: number;
  converted: number;
  lost: number;
  followUpsDueToday: number;
  conversionRatePct: number;
  leadsBySource: { source: string; count: number }[];
  monthlyCounts: { key: string; label: string; count: number }[];
  monthlyGrowthPct: number | null;
  topSalesExec: { name: string; count: number }[];
  sourcePerformance: { source: string; count: number; pct: number }[];
};

export function computeDashboardAnalytics(leads: DisplayRow[]): DashboardAnalytics {
  const totalLeads = leads.length;
  const t0 = startOfTodayMs();
  const t1 = endOfTodayMs();

  let newToday = 0;
  let qualified = 0;
  let converted = 0;
  let lost = 0;
  let followUpsDueToday = 0;

  const sourceMap = new Map<string, number>();
  const repMap = new Map<string, number>();
  const monthMap = new Map<string, number>();

  for (const lead of leads) {
    const created = getCreatedTimeFromRow(lead.raw);
    const ct = parseTimeMs(created);
    if (ct >= t0 && ct <= t1) newToday += 1;

    const status = getLeadStatusFromRow(lead.raw);
    const stage = inferStageFromStatus(status);
    if (stage === "Qualified") qualified += 1;
    if (stage === "Deal Done") converted += 1;
    if (stage === "Lost") lost += 1;

    const fu = getFollowUpDateFromRow(lead.raw);
    if (fu) {
      const ft = parseTimeMs(fu);
      if (ft >= t0 && ft <= t1) followUpsDueToday += 1;
    }

    const src = getLeadSourceFromRow(lead.raw);
    sourceMap.set(src, (sourceMap.get(src) ?? 0) + 1);

    const rep = getSalesRepFromRow(lead.raw);
    if (rep && rep !== "—") {
      repMap.set(rep, (repMap.get(rep) ?? 0) + 1);
    }

    if (ct > 0) {
      const mk = monthKey(ct);
      monthMap.set(mk, (monthMap.get(mk) ?? 0) + 1);
    }
  }

  const conversionRatePct =
    totalLeads > 0 ? Math.round((converted / totalLeads) * 1000) / 10 : 0;

  const leadsBySource = [...sourceMap.entries()]
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  const sortedMonths = [...monthMap.keys()].sort();
  const monthlyCounts = sortedMonths.map((key) => ({
    key,
    label: monthLabel(key),
    count: monthMap.get(key) ?? 0,
  }));

  let monthlyGrowthPct: number | null = null;
  if (monthlyCounts.length >= 2) {
    const last = monthlyCounts[monthlyCounts.length - 1]?.count ?? 0;
    const prev = monthlyCounts[monthlyCounts.length - 2]?.count ?? 0;
    if (prev > 0) {
      monthlyGrowthPct = Math.round(((last - prev) / prev) * 1000) / 10;
    } else if (last > 0) {
      monthlyGrowthPct = 100;
    }
  }

  const topSalesExec = [...repMap.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const sourcePerformance = leadsBySource.map((row) => ({
    source: row.source,
    count: row.count,
    pct: totalLeads > 0 ? Math.round((row.count / totalLeads) * 1000) / 10 : 0,
  }));

  return {
    totalLeads,
    newToday,
    qualified,
    converted,
    lost,
    followUpsDueToday,
    conversionRatePct,
    leadsBySource,
    monthlyCounts,
    monthlyGrowthPct,
    topSalesExec,
    sourcePerformance,
  };
}
