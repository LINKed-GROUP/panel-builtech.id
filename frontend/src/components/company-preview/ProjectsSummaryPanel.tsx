import { useI18n } from "@/lib/i18n";
import { compactRupiah, rupiah, type PreviewMetrics, type PreviewProject } from "./types";
import { Donut, Panel } from "./ui";

/** Right column of row 2: status distribution + accumulated contract value. */
export function ProjectsSummaryPanel({ projects, metrics }: { projects: PreviewProject[]; metrics: PreviewMetrics }) {
  const { t } = useI18n();
  const p = metrics.projects;
  const items = [
    { label: t("preview.status.on_progress"), value: p.on_progress, tone: "var(--tone-sky)" },
    { label: t("preview.status.completed"), value: p.completed, tone: "var(--tone-emerald)" },
    { label: t("preview.status.delayed"), value: p.delayed, tone: "var(--tone-rose)" },
  ];
  const withValue = projects.filter((x) => x.value > 0);
  const maxValue = withValue.reduce((m, x) => Math.max(m, x.value), 0);

  return (
    <Panel title={t("preview.summary.title")} hint={t("preview.summary.hint")}>
      <Donut
        items={items}
        ariaLabel={t("preview.summary.aria", { count: projects.length })}
        centerTop={projects.length}
        centerBottom={t("preview.projects")}
      />

      <ul className="mt-4 space-y-2 text-sm">
        {items.map((it) => (
          <li key={it.label} className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: it.tone }} aria-hidden />
              {it.label}
            </span>
            <span className="tabular-nums text-muted">
              {it.value} · {projects.length > 0 ? Math.round((it.value / projects.length) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-[10px] bg-surface-2 px-3 py-2.5">
        <p className="text-xs text-muted">{t("preview.summary.totalValue")}</p>
        <p className="text-lg font-bold leading-tight tabular-nums">{rupiah(p.total_value)}</p>
        <p className="text-[11px] text-muted">
          {t("preview.summary.compact")}: {compactRupiah(p.total_value)}
        </p>
      </div>

      {withValue.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-muted">{t("preview.summary.largest")}</p>
          <ul className="space-y-2">
            {[...withValue]
              .sort((a, b) => b.value - a.value)
              .slice(0, 3)
              .map((x) => (
                <li key={x.id} className="text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-medium" title={x.name}>{x.name || x.code}</span>
                    <span className="shrink-0 tabular-nums text-muted">{compactRupiah(x.value)}</span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-pill bg-surface-2" aria-hidden>
                    <div
                      className="h-full rounded-pill bg-[var(--accent)]"
                      style={{ width: `${maxValue > 0 ? Math.max(2, Math.min(100, (x.value / maxValue) * 100)) : 0}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}