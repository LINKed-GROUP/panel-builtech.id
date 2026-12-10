import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge, EmptyState } from "@/components/Feedback";
import { useI18n } from "@/lib/i18n";
import { dateID, rupiah, type PreviewProject } from "./types";
import { MiniBar, Panel } from "./ui";

type Filter = "all" | "on_progress" | "completed" | "delayed";

const PAGE = 8;

const STATUS_TONE = { on_progress: "info", completed: "ok", delayed: "bad" } as const;

export function ProjectsTable({ projects, loading }: { projects: PreviewProject[]; loading: boolean }) {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== "all" && p.status !== filter) return false;
      if (!q) return true;
      return [p.name, p.code, p.location, p.pm ?? "", p.category].some((v) => v.toLowerCase().includes(q));
    });
  }, [projects, search, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE, current * PAGE);

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: t("preview.filter.all"), count: projects.length },
    { key: "on_progress", label: t("preview.status.on_progress"), count: projects.filter((p) => p.status === "on_progress").length },
    { key: "completed", label: t("preview.status.completed"), count: projects.filter((p) => p.status === "completed").length },
    { key: "delayed", label: t("preview.status.delayed"), count: projects.filter((p) => p.status === "delayed").length },
  ];

  return (
    <Panel
      title={t("preview.projects.title")}
      hint={t("preview.projects.hint", { count: projects.length })}
      action={
        <label className="relative block w-full sm:w-[220px]">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input
            className="field !pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t("preview.projects.search")}
            aria-label={t("preview.projects.search")}
          />
        </label>
      }
    >
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label={t("preview.projects.filter")}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={filter === tab.key}
            className={`pill !px-3 !py-1 text-xs ${filter === tab.key ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              setFilter(tab.key);
              setPage(1);
            }}
          >
            {tab.label}
            <span className="ml-1 tabular-nums opacity-70">{tab.count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2 py-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-[8px] bg-surface-2" aria-hidden />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title={t("preview.projects.empty")} hint={t("preview.projects.emptyHint")} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b text-left text-[11px] uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                  <th className="py-2 pr-3 font-medium">{t("preview.projects.project")}</th>
                  <th className="px-3 py-2 font-medium">{t("preview.projects.location")}</th>
                  <th className="px-3 py-2 font-medium">{t("preview.projects.pm")}</th>
                  <th className="px-3 py-2 text-right font-medium">{t("preview.projects.value")}</th>
                  <th className="px-3 py-2 font-medium">{t("preview.projects.progress")}</th>
                  <th className="px-3 py-2 font-medium">{t("preview.projects.timeline")}</th>
                  <th className="py-2 pl-3 font-medium">{t("common.status")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="table-row border-b last:border-0 align-top" style={{ borderColor: "var(--border)" }}>
                    <td className="max-w-[220px] py-2.5 pr-3">
                      <p className="truncate font-medium" title={p.name}>{p.name || "—"}</p>
                      <p className="text-[11px] text-muted">
                        {p.code}
                        {p.category ? ` · ${p.category}` : ""}
                      </p>
                    </td>
                    <td className="max-w-[180px] px-3 py-2.5">
                      <p className="truncate text-xs" title={p.location}>{p.location || "—"}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs">{p.pm ?? <span className="text-muted">—</span>}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right text-xs tabular-nums">{rupiah(p.value)}</td>
                    <td className="w-[110px] px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <MiniBar value={p.progress} />
                        <span className="w-9 shrink-0 text-right text-[11px] tabular-nums">{p.has_progress ? `${p.progress}%` : "—"}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[11px] tabular-nums text-muted">
                      {dateID(p.start_date)} → {dateID(p.end_date)}
                    </td>
                    <td className="py-2.5 pl-3">
                      <Badge tone={STATUS_TONE[p.status]}>{t(`preview.status.${p.status}`)}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
              <span className="tabular-nums">
                {t("preview.page", { page: current, pages: totalPages, total: filtered.length })}
              </span>
              <div className="flex gap-1.5">
                <button className="pill btn-ghost !px-3 !py-1" disabled={current <= 1} onClick={() => setPage(current - 1)}>
                  {t("common.prev")}
                </button>
                <button className="pill btn-ghost !px-3 !py-1" disabled={current >= totalPages} onClick={() => setPage(current + 1)}>
                  {t("common.next")}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
