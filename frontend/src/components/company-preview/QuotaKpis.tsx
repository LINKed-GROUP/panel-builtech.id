import { Activity, Boxes, Database, FolderKanban, HardDrive, Server, Users } from "lucide-react";
import { Badge } from "@/components/Feedback";
import { useI18n } from "@/lib/i18n";
import { dateTimeID, timeAgo, type PreviewMetrics } from "./types";
import { UsageBar } from "./ui";

function KpiShell({
  label,
  icon: Icon,
  badge,
  children,
}: {
  label: string;
  icon: typeof Users;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="card animate-rise flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2">
          <Icon size={16} className="text-accent" aria-hidden />
        </span>
      </div>
      {children}
      {badge && <div className="mt-auto flex flex-wrap items-center gap-2">{badge}</div>}
    </div>
  );
}

export function QuotaKpis({ m }: { m: PreviewMetrics }) {
  const { t } = useI18n();
  const u = m.users;
  const p = m.projects;
  const s = m.storage;
  const a = m.activity;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Users quota */}
      <KpiShell
        label={t("preview.kpi.users")}
        icon={Users}
        badge={
          u.percent >= 80 ? (
            <Badge tone="warn">{t("preview.kpi.nearLimit")}</Badge>
          ) : (
            <Badge tone="ok">{t("preview.kpi.safe")}</Badge>
          )
        }
      >
        <p className="text-2xl font-bold leading-none tabular-nums">
          {u.used} <span className="text-base font-medium text-muted">/ {u.max} {t("preview.users")}</span>
        </p>
        <UsageBar used={u.used} max={u.max} label={t("preview.kpi.users")} />
        <p className="text-xs tabular-nums text-muted">
          {u.percent}% · {t("preview.kpi.base")} {u.base_max} + {t("preview.kpi.addon")} {u.addon}
        </p>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {u.roles.map((r) => (
            <li key={r.label} className="inline-flex items-center gap-1">
              <span className="font-semibold tabular-nums">{r.count}</span>
              <span className="text-muted">{r.label}</span>
            </li>
          ))}
        </ul>
      </KpiShell>

      {/* 2. Projects quota */}
      <KpiShell
        label={t("preview.kpi.projects")}
        icon={FolderKanban}
        badge={
          p.percent >= 80 ? (
            <Badge tone="warn">{t("preview.kpi.nearLimit")}</Badge>
          ) : (
            <Badge tone="ok">{t("preview.kpi.safe")}</Badge>
          )
        }
      >
        <p className="text-2xl font-bold leading-none tabular-nums">
          {p.used} <span className="text-base font-medium text-muted">/ {p.max} {t("preview.projects")}</span>
        </p>
        <UsageBar used={p.used} max={p.max} label={t("preview.kpi.projects")} />
        <div className="flex flex-wrap gap-1.5 text-xs">
          <Badge tone="info">{p.on_progress} {t("preview.status.on_progress")}</Badge>
          <Badge tone="ok">{p.completed} {t("preview.status.completed")}</Badge>
          <Badge tone="bad">{p.delayed} {t("preview.status.delayed")}</Badge>
        </div>
        <p className="text-xs text-muted">
          {t("preview.kpi.avgProgress")}: <span className="font-semibold tabular-nums text-fg">{p.avg_progress}%</span>
        </p>
      </KpiShell>

      {/* 3. Storage - simulated usage, real limit */}
      <KpiShell
        label={t("preview.kpi.storage")}
        icon={HardDrive}
        badge={<Badge tone="warn">{t("preview.simulated")}</Badge>}
      >
        <p className="text-2xl font-bold leading-none tabular-nums">
          {s.used_gb} <span className="text-base font-medium text-muted">GB / {s.max_gb} GB</span>
        </p>
        <UsageBar used={s.used_gb} max={s.max_gb} label={t("preview.kpi.storage")} />
        <p className="text-xs tabular-nums text-muted">{s.percent}% · {t("preview.kpi.estimated")}</p>
        <ul className="space-y-1 text-xs">
          {s.breakdown.map((b) => (
            <li key={b.label} className="flex items-baseline justify-between gap-2">
              <span className="text-muted">{t(`preview.storage.${b.label}`)}</span>
              <span className="tabular-nums">
                {b.gb} GB <span className="text-muted">· {b.files} {t("preview.files")}</span>
              </span>
            </li>
          ))}
        </ul>
      </KpiShell>

      {/* 4. Last activity + node health */}
      <KpiShell
        label={t("preview.kpi.activity")}
        icon={Activity}
        badge={
          <Badge tone={a.node_status === "healthy" ? "ok" : a.node_status === "suspended" ? "bad" : "warn"}>
            <span className="inline-flex items-center gap-1">
              <Server size={12} aria-hidden /> {t(`preview.node.${a.node_status}`)}
            </span>
          </Badge>
        }
      >
        <div>
          <p className="text-sm font-semibold">{timeAgo(a.last_activity_at) ?? t("preview.kpi.noActivity")}</p>
          <p className="text-xs text-muted">
            {a.last_activity_by ? `${t("preview.by")} ${a.last_activity_by} · ` : ""}
            {dateTimeID(a.last_activity_at)}
          </p>
        </div>
        <div className="rounded-[10px] bg-surface-2 px-3 py-2">
          <p className="text-xs text-muted">{t("preview.kpi.trx7d")}</p>
          <p className="text-lg font-bold leading-tight tabular-nums">{a.transactions_7d}</p>
          <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted">
            {a.breakdown_7d.map((b) => (
              <li key={b.label} className="tabular-nums">
                {b.count} {t(`preview.trx.${b.label}`)}
              </li>
            ))}
          </ul>
        </div>
        <p className="inline-flex items-center gap-1 text-[11px] text-muted">
          <Database size={11} aria-hidden /> {a.tenant_db ?? t("preview.kpi.noTenantDb")}
        </p>
      </KpiShell>
    </div>
  );
}

export function ProjectsSummary({ m }: { m: PreviewMetrics }) {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-2 gap-2 text-xs">
      <div className="rounded-[10px] bg-surface-2 px-3 py-2">
        <p className="text-muted">{t("preview.kpi.totalValue")}</p>
        <p className="mt-0.5 inline-flex items-center gap-1 font-semibold tabular-nums">
          <Boxes size={12} className="text-accent" aria-hidden /> {new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(m.projects.total_value)}
        </p>
      </div>
      <div className="rounded-[10px] bg-surface-2 px-3 py-2">
        <p className="text-muted">{t("preview.kpi.avgProgress")}</p>
        <p className="mt-0.5 font-semibold tabular-nums">{m.projects.avg_progress}%</p>
      </div>
    </div>
  );
}
