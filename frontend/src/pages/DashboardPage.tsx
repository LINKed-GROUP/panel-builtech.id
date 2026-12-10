import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  LifeBuoy,
  MapPin,
  Megaphone,
  RefreshCw,
  Ticket,
  TriangleAlert,
  UserPlus,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { get, qs } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Badge, EmptyState, ErrorState } from "@/components/Feedback";
import { SkeletonBlock, SkeletonRows } from "@/components/Skeleton";
import { TrendChart } from "@/components/TrendChart";

type Range = "today" | "7d" | "30d";

interface Overview {
  range: string;
  kpi: {
    active_tenants: number;
    total_tenants: number;
    expiring_tenants: number;
    new_tenants: number;
    panel_users: number;
    panel_staff: number;
    pending_payments: number;
    verified_revenue: number;
    open_tickets: number;
    urgent_tickets: number;
    avg_response_h: number | null;
    online_nodes: number;
    offline_nodes: number;
    session_users: number;
    upcoming_events: number;
  };
  package_distribution: { name: string; tenants: number; percent: number; max_auditor: number; max_ap: number }[];
  monthly_trends: { month: string; label: string; registrations: number; revenue: number }[];
  recent_tenants: {
    id: number;
    company_name: string;
    package_name: string;
    status: number;
    created_at: string;
    max_users: number;
    used_users: number;
    max_projects: number;
    used_projects: number;
    expires_at: string | null;
  }[];
  action_queue: {
    kind: "payment" | "ticket";
    id: number;
    title: string;
    subtitle: string | null;
    amount?: string;
    priority?: string;
    created_at: string;
  }[];
  latest_announcements: { id: number; title: string; type: string | null; content: string | null; created_at: string; author: string | null }[];
  upcoming_events: { id: number; title: string; type_event: string | null; date: string | null; start: string | null; end: string | null; location: string | null }[];
}

const RANGES: Range[] = ["today", "7d", "30d"];

/** Reads a CSS variable so the palette stays in index.css. */
function token(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  to,
  linkLabel,
  badge,
  loading,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: typeof Building2;
  to: string;
  linkLabel: string;
  badge?: { tone: "ok" | "warn" | "bad" | "info"; text: string };
  loading?: boolean;
}) {
  return (
    <div className="card animate-rise flex flex-col gap-3 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2">
          <Icon size={16} className="text-accent" aria-hidden />
        </span>
      </div>
      {loading ? (
        <SkeletonBlock className="h-9 w-24" />
      ) : (
        <p className="text-3xl font-bold tabular-nums leading-none">{value}</p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {badge && <Badge tone={badge.tone}>{badge.text}</Badge>}
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      <Link
        to={to}
        className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-[var(--link)] hover:underline"
      >
        {linkLabel}
        <ArrowUpRight size={12} aria-hidden />
      </Link>
    </div>
  );
}

function MiniBar({ used, max }: { used: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0;
  const tone = pct >= 85 ? "var(--tone-rose)" : pct >= 60 ? "var(--tone-amber)" : "var(--tone-emerald)";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-pill bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-pill" style={{ width: `${pct}%`, background: tone }} />
    </div>
  );
}

/** Donut of tenants per package tier. Pure SVG, no chart dependency. */
function PackageDonut({ items, total }: { items: { name: string; tenants: number }[]; total: number }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  const tones = ["var(--accent)", "var(--tone-sky)", "var(--tone-emerald)", "var(--tone-amber)", "var(--tone-rose)"];
  let offset = 0;
  return (
    <div className="relative mx-auto h-[150px] w-[150px]">
      <svg viewBox="0 0 130 130" className="h-full w-full -rotate-90" role="img" aria-label={`${total} tenants by package`}>
        <circle cx="65" cy="65" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="14" />
        {items.map((p, i) => {
          const frac = total > 0 ? p.tenants / total : 0;
          const dash = frac * C;
          const el = (
            <circle
              key={p.name}
              cx="65"
              cy="65"
              r={R}
              fill="none"
              stroke={tones[i % tones.length]}
              strokeWidth="14"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            >
              <title>{`${p.name}: ${p.tenants} (${Math.round(frac * 100)}%)`}</title>
            </circle>
          );
          offset += dash;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <p className="text-2xl font-bold tabular-nums leading-none">{total}</p>
        <p className="mt-1 text-[11px] text-muted">tenants</p>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { t, lang } = useI18n();
  const [range, setRange] = useState<Range>("30d");
  const query = useQuery({
    queryKey: ["dashboard-overview", range],
    queryFn: () => get<Overview>(`/admin/dashboard/overview${qs({ range })}`),
    refetchInterval: 60_000,
  });

  const fmtDate = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "medium" });
  const fmtMoney = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });

  if (query.error) return <ErrorState message={(query.error as Error).message} />;
  const d = query.data?.data;
  const loading = query.isLoading;
  const k = d?.kpi;
  const healthBadge = (k?.offline_nodes ?? 0) === 0 ? { tone: "ok" as const, text: t("dash.health.ok") } : { tone: "warn" as const, text: t("dash.health.warn", { count: k?.offline_nodes ?? 0 }) };

  return (
    <section className="space-y-6">
      {/* ---- Top action header ---- */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("dash.overview")}</h1>
          <p className="mt-1 text-sm text-muted">{t("dash.overviewSub")}</p>
          <p className="mt-2 inline-flex items-center gap-2 text-xs text-muted" role="status">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--tone-emerald)]" aria-hidden />
            {t("dash.systemOperational")} • {t("dash.updatedNow")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-pill border p-1" style={{ borderColor: "var(--border)" }} role="group" aria-label={t("dash.range")}>
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className={`rounded-pill px-3 py-1 text-xs transition-colors ${
                  range === r ? "bg-brand-amber font-semibold text-[#1a1a1a]" : "hover:bg-surface-2"
                }`}
              >
                {t(`dash.range.${r}`)}
              </button>
            ))}
          </div>
          <Link to="/admin/companies/new" className="pill btn-primary !py-1.5">
            <UserPlus size={14} aria-hidden /> {t("dash.registerTenant")}
          </Link>
          <button
            className="pill btn-ghost !px-3"
            onClick={() => void query.refetch()}
            aria-label={t("dash.refresh")}
            title={t("dash.refresh")}
          >
            <RefreshCw size={14} className={query.isFetching ? "animate-spin" : ""} aria-hidden />
          </button>
        </div>
      </header>

      {/* ---- Row 1: KPI cards ---- */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={t("dash.kpi.tenants")}
          value={loading ? "…" : (k?.active_tenants ?? 0)}
          hint={t("dash.kpi.tenantsHint", { total: k?.total_tenants ?? 0, expiring: k?.expiring_tenants ?? 0 })}
          icon={Building2}
          to="/admin/companies"
          linkLabel={t("dash.kpi.openCompanies")}
          badge={{ tone: "ok", text: t("dash.kpi.newThisRange", { count: k?.new_tenants ?? 0 }) }}
          loading={loading}
        />
        <KpiCard
          label={t("dash.kpi.revenue")}
          value={loading ? "…" : fmtMoney.format(k?.verified_revenue ?? 0)}
          hint={t("dash.kpi.revenueHint")}
          icon={CreditCard}
          to="/admin/payments"
          linkLabel={t("dash.kpi.openPayments")}
          badge={
            (k?.pending_payments ?? 0) > 0
              ? { tone: "warn", text: t("dash.kpi.pendingCount", { count: k?.pending_payments ?? 0 }) }
              : { tone: "ok", text: t("dash.kpi.noPending") }
          }
          loading={loading}
        />
        <KpiCard
          label={t("dash.kpi.tickets")}
          value={loading ? "…" : (k?.open_tickets ?? 0)}
          hint={
            k?.avg_response_h != null
              ? t("dash.kpi.avgResponse", { hours: k.avg_response_h.toFixed(1) })
              : t("dash.kpi.avgResponseEmpty")
          }
          icon={Ticket}
          to="/admin/tickets"
          linkLabel={t("dash.kpi.openTickets")}
          badge={
            (k?.urgent_tickets ?? 0) > 0
              ? { tone: "bad", text: t("dash.kpi.urgent", { count: k?.urgent_tickets ?? 0 }) }
              : { tone: "ok", text: t("dash.kpi.noUrgent") }
          }
          loading={loading}
        />
        <KpiCard
          label={t("dash.kpi.health")}
          value={loading ? "…" : `${k?.online_nodes ?? 0}/${k?.total_tenants ?? 0}`}
          hint={t("dash.kpi.healthHint", { users: k?.panel_users ?? 0, staff: k?.panel_staff ?? 0 })}
          icon={MapPin}
          to="/admin/monitoring"
          linkLabel={t("dash.kpi.openMonitoring")}
          badge={healthBadge}
          loading={loading}
        />
      </div>

      {/* ---- Row 2: trends + package distribution ---- */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{t("dash.trend.title")}</h2>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full" style={{ background: token("--accent", "#ffdf00") }} aria-hidden />
                {t("dash.trend.registrations")}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full" style={{ background: token("--tone-sky", "#38bdf8") }} aria-hidden />
                {t("dash.trend.revenue")}
              </span>
            </div>
          </div>
          {loading ? <SkeletonBlock className="h-[220px] w-full" /> : <TrendChart data={d?.monthly_trends ?? []} />}
        </div>

        <div className="card lg:col-span-4">
          <h2 className="mb-4 text-sm font-semibold">{t("dash.packages.title")}</h2>
          {loading && <SkeletonRows rows={3} />}
          {!loading && (d?.package_distribution.length ?? 0) === 0 && <EmptyState title={t("dash.packages.empty")} />}
          {!loading && (d?.package_distribution.length ?? 0) > 0 && (
            <PackageDonut items={d?.package_distribution ?? []} total={k?.total_tenants ?? 0} />
          )}
          <ul className="mt-5 space-y-4">
            {d?.package_distribution.map((p, i) => (
              <li key={p.name}>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ background: ["var(--accent)", "var(--tone-sky)", "var(--tone-emerald)", "var(--tone-amber)", "var(--tone-rose)"][i % 5] }}
                      aria-hidden
                    />
                    {p.name}
                  </span>
                  <span className="tabular-nums text-muted">
                    {p.tenants} · {Math.round(p.percent)}%
                  </span>
                </div>
                <MiniBar used={p.tenants} max={Math.max(1, k?.total_tenants ?? 1)} />
                <p className="mt-1 text-[11px] text-muted">
                  {t("dash.packages.limits", { users: p.max_auditor, projects: p.max_ap })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ---- Row 3: recent tenants + action queue ---- */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card !p-0 overflow-hidden lg:col-span-7 min-w-0">
          <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: "var(--border)" }}>
            <h2 className="text-sm font-semibold">{t("dash.recent.title")}</h2>
            <Link to="/admin/companies" className="text-xs text-[var(--link)] hover:underline">
              {t("dash.viewAll")}
            </Link>
          </div>
          {loading && <SkeletonRows rows={5} />}
          {!loading && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted">
                  <tr style={{ background: "var(--surface-2)" }}>
                    <th className="px-4 py-2.5 font-medium">{t("dash.recent.company")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("dash.recent.package")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("dash.recent.quota")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("dash.recent.expiry")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("dash.recent.status")}</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {(d?.recent_tenants ?? []).map((r) => (
                    <tr key={r.id} className="table-row border-t" style={{ borderColor: "var(--border)" }}>
                      <td className="px-4 py-3 font-medium">{r.company_name || `#${r.id}`}</td>
                      <td className="px-4 py-3 text-muted">{r.package_name}</td>
                      <td className="w-40 px-4 py-3">
                        <p className="mb-1 text-[11px] text-muted">
                          {r.used_users}/{r.max_users} {t("dash.recent.users")} • {r.used_projects}/{r.max_projects}{" "}
                          {t("dash.recent.projects")}
                        </p>
                        <MiniBar used={r.used_users} max={r.max_users || 1} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {r.expires_at ? fmtDate.format(new Date(r.expires_at)) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {r.status === 1 ? (
                          <Badge tone="ok">{t("dash.status.active")}</Badge>
                        ) : (
                          <Badge tone="bad">{t("dash.status.suspended")}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link to={`/admin/companies?inspect=${r.id}`} className="pill btn-ghost !px-3 !py-1 text-xs">
                          {t("dash.recent.inspect")}
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {(d?.recent_tenants.length ?? 0) === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted">
                        {t("dash.recent.empty")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <TriangleAlert size={16} className="text-accent" aria-hidden />
            <h2 className="text-sm font-semibold">{t("dash.queue.title")}</h2>
            {(d?.action_queue.length ?? 0) > 0 && <Badge tone="warn">{d?.action_queue.length}</Badge>}
          </div>
          {loading && <SkeletonRows rows={3} />}
          {!loading && (d?.action_queue.length ?? 0) === 0 && (
            <div className="flex h-[220px] flex-col items-center justify-center gap-2 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-surface-2">
                <CheckCircle2 size={20} className="text-[var(--tone-emerald)]" aria-hidden />
              </span>
              <p className="text-sm font-medium">{t("dash.queue.allCaughtUp")}</p>
              <p className="max-w-[240px] text-xs text-muted">{t("dash.queue.allCaughtUpHint")}</p>
            </div>
          )}
          <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
            {d?.action_queue.map((item) => (
              <li key={`${item.kind}-${item.id}`} className="flex items-start gap-3 py-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2">
                  {item.kind === "payment" ? <CreditCard size={14} aria-hidden /> : <LifeBuoy size={14} aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title || `#${item.id}`}</p>
                  <p className="truncate text-xs text-muted">
                    {item.kind === "payment"
                      ? `${item.subtitle ?? ""} · ${item.amount ?? ""}`
                      : `${item.subtitle ?? ""} · ${t(`dash.priority.${item.priority ?? "4"}`)}`}
                  </p>
                </div>
                <Link
                  to={item.kind === "payment" ? "/admin/payments?status=pending" : "/admin/tickets"}
                  className="pill btn-ghost shrink-0 !px-3 !py-1 text-xs"
                >
                  {t("dash.queue.review")}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ---- Row 4: announcements + events ---- */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Megaphone size={16} className="text-accent" aria-hidden />
              {t("dash.ann.title")}
            </h2>
            <Link to="/admin/announcements" className="pill btn-ghost !py-1.5 text-xs">
              {t("dash.ann.manage")}
            </Link>
          </div>
          {loading && <SkeletonRows rows={3} />}
          {!loading && (d?.latest_announcements.length ?? 0) === 0 && <EmptyState title={t("dash.ann.empty")} />}
          <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
            {d?.latest_announcements.map((a) => (
              <li key={a.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{a.title || "—"}</p>
                  <p className="truncate text-xs text-muted">{a.content ?? ""}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-muted">
                  {a.type === "public" ? <Badge tone="ok">public</Badge> : <Badge tone="info">{a.type ?? "private"}</Badge>}
                  <span>{fmtDate.format(new Date(a.created_at))}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <CalendarDays size={16} className="text-accent" aria-hidden />
              {t("dash.events.title")}
            </h2>
            <Link to="/admin/events" className="pill btn-ghost !py-1.5 text-xs">
              {t("dash.viewAll")}
            </Link>
          </div>
          {loading && <SkeletonRows rows={3} />}
          {!loading && (d?.upcoming_events.length ?? 0) === 0 && <EmptyState title={t("dash.events.empty")} />}
          <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
            {d?.upcoming_events.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{e.title || "—"}</p>
                  <p className="truncate text-xs text-muted">
                    {e.date ? fmtDate.format(new Date(e.date)) : "—"}
                    {e.location ? ` · ${e.location}` : ""}
                  </p>
                </div>
                {e.type_event && <Badge tone="info">{e.type_event}</Badge>}
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <Users size={12} aria-hidden />
            {t("dash.events.upcomingCount", { count: k?.upcoming_events ?? 0 })}
          </p>
        </div>
      </div>
    </section>
  );
}
