import type { ReactNode } from "react";

/** Usage meter: amber at >=80%, rose at >=100%. */
export function UsageBar({ used, max, label }: { used: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : used > 0 ? 100 : 0;
  const tone = pct >= 100 ? "var(--tone-rose)" : pct >= 80 ? "var(--tone-amber)" : "var(--tone-emerald)";
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-pill bg-surface-2"
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-pill transition-[width]" style={{ width: `${pct}%`, background: tone }} />
    </div>
  );
}

/** Thin progress bar for one project row (0-100). */
export function MiniBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-pill bg-surface-2" aria-hidden>
      <div className="h-full rounded-pill bg-[var(--accent)]" style={{ width: `${pct}%` }} />
    </div>
  );
}

export const DONUT_TONES = [
  "var(--accent)",
  "var(--tone-sky)",
  "var(--tone-emerald)",
  "var(--tone-amber)",
  "var(--tone-rose)",
];

/** Pure-SVG donut; each slice keeps a <title> for hover and screen readers. */
export function Donut({
  items,
  centerTop,
  centerBottom,
  ariaLabel,
  size = 150,
}: {
  items: { label: string; value: number; tone?: string }[];
  centerTop: ReactNode;
  centerBottom?: ReactNode;
  ariaLabel: string;
  size?: number;
}) {
  const R = 52;
  const C = 2 * Math.PI * R;
  const total = items.reduce((s, i) => s + i.value, 0);
  let offset = 0;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox="0 0 130 130" className="h-full w-full -rotate-90" role="img" aria-label={ariaLabel}>
        <circle cx="65" cy="65" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="14" />
        {items.map((it, i) => {
          const frac = total > 0 ? it.value / total : 0;
          const dash = frac * C;
          const el = (
            <circle
              key={it.label}
              cx="65"
              cy="65"
              r={R}
              fill="none"
              stroke={it.tone ?? DONUT_TONES[i % DONUT_TONES.length]}
              strokeWidth="14"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-offset}
            >
              <title>{`${it.label}: ${it.value} (${Math.round(frac * 100)}%)`}</title>
            </circle>
          );
          offset += dash;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <div className="text-xl font-bold leading-none tabular-nums">{centerTop}</div>
        {centerBottom && <div className="mt-1 text-[11px] text-muted">{centerBottom}</div>}
      </div>
    </div>
  );
}

/** Section card with a heading row and optional right-side action. */
export function Panel({
  title,
  hint,
  action,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
