"use client";

type Point = { label: string; value: number };

export function MonthlyGrowthChart({
  points,
  growthPct,
}: {
  points: Point[];
  growthPct: number | null;
}) {
  const max = Math.max(1, ...points.map((p) => p.value));
  const w = 320;
  const h = 140;
  const pad = 8;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;
  const step = points.length > 1 ? innerW / (points.length - 1) : 0;

  const pathPts = points.map((p, i) => {
    const x = pad + i * step;
    const y = pad + innerH - (p.value / max) * innerH;
    return { x, y };
  });

  const d =
    pathPts.length === 0
      ? ""
      : pathPts.length === 1
        ? `M ${pathPts[0].x} ${pathPts[0].y}`
        : pathPts.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`).join(" ");

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Monthly growth
          </p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            New leads by month from{" "}
            <span className="text-[var(--color-accent)]">created_time</span>
          </p>
        </div>
        {growthPct !== null ? (
          <span
            className={`rounded-lg px-2 py-1 text-xs font-semibold tabular-nums ${
              growthPct >= 0
                ? "bg-emerald-500/12 text-emerald-800"
                : "bg-red-500/12 text-red-800"
            }`}
          >
            {growthPct >= 0 ? "+" : ""}
            {growthPct}% vs prev.
          </span>
        ) : (
          <span className="text-xs text-[var(--color-text-subtle)]">—</span>
        )}
      </div>
      {points.length === 0 ? (
        <p className="py-10 text-center text-sm text-[var(--color-text-muted)]">
          Add timestamps to see the trend.
        </p>
      ) : (
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full max-h-[160px] text-[var(--color-accent)]"
          role="img"
          aria-label="Monthly lead growth"
        >
          <defs>
            <linearGradient id="mgFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {pathPts.length > 1 ? (
            <path
              d={`${d} L ${pathPts[pathPts.length - 1].x} ${pad + innerH} L ${pathPts[0].x} ${pad + innerH} Z`}
              fill="url(#mgFill)"
              className="opacity-90"
            />
          ) : null}
          <path
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {pathPts.map((pt, i) => (
            <circle key={i} cx={pt.x} cy={pt.y} r="3.5" fill="currentColor" />
          ))}
        </svg>
      )}
      {points.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {points.slice(-6).map((p) => (
            <span
              key={p.label}
              className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 text-[10px] font-medium text-[var(--color-text-muted)]"
            >
              {p.label}: {p.value}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function HorizontalBarList({
  title,
  subtitle,
  rows,
  valueLabel,
}: {
  title: string;
  subtitle?: string;
  rows: { label: string; value: number; pct?: number }[];
  valueLabel?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
        {title}
      </p>
      {subtitle ? (
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{subtitle}</p>
      ) : null}
      <ul className="mt-4 space-y-3">
        {rows.length === 0 ? (
          <li className="text-sm text-[var(--color-text-muted)]">No data yet.</li>
        ) : (
          rows.map((row) => (
            <li key={row.label}>
              <div className="mb-1 flex justify-between gap-2 text-xs">
                <span className="min-w-0 truncate font-medium text-[var(--color-text)]">
                  {row.label}
                </span>
                <span className="shrink-0 tabular-nums text-[var(--color-text-muted)]">
                  {row.value}
                  {valueLabel ? ` ${valueLabel}` : ""}
                  {row.pct !== undefined ? ` (${row.pct}%)` : ""}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--color-accent)]"
                  style={{ width: `${Math.max(6, Math.round((row.value / max) * 100))}%` }}
                />
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export function DonutMetric({
  label,
  valuePct,
  caption,
}: {
  label: string;
  valuePct: number;
  caption?: string;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const dash = (valuePct / 100) * c;
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
        {label}
      </p>
      <div className="relative mt-4 h-[120px] w-[120px]">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="var(--color-surface-muted)"
            strokeWidth="12"
          />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="12"
            strokeDasharray={`${dash} ${c - dash}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[var(--color-text)]">
            {valuePct}%
          </span>
        </div>
      </div>
      {caption ? (
        <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">{caption}</p>
      ) : null}
    </div>
  );
}
