import { useQuery } from "@tanstack/react-query";
import { Building2, CalendarDays, CreditCard, Megaphone, Ticket, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { get } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { ErrorState, Spinner } from "@/components/Feedback";

interface DashboardData {
  total_company: number;
  total_company_all: number;
  total_user: number;
  total_event: number;
  total_ticket_open: number;
  pending_payment: number;
}

interface Announcement {
  id: number;
  title: string | null;
  type: string | null;
  content: string | null;
  name: string | null;
  created_at: string | null;
}

function Stat({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: number | string;
  icon: typeof Building2;
  hint?: string;
}) {
  return (
    <div className="card animate-rise">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-surface-2">
          <Icon size={16} className="text-brand-amber" aria-hidden />
        </span>
      </div>
      <p className="text-3xl font-bold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function DashboardPage() {
  const { t, lang } = useI18n();
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => get<DashboardData>("/admin/dashboard"),
  });
  const announcements = useQuery({
    queryKey: ["announcements"],
    queryFn: () => get<Announcement[]>("/admin/announcements"),
  });

  if (isLoading) return <Spinner />;
  if (error || !data) return <ErrorState message={error instanceof Error ? error.message : t("common.empty")} />;

  const d = data.data;
  const latest = (announcements.data?.data ?? []).slice(0, 5);
  const dateFmt = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "medium" });

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{t("dashboard.title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("dashboard.subtitle")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat
          label={t("dashboard.activeTenants")}
          value={d.total_company}
          icon={Building2}
          hint={t("dashboard.totalRegistered", { count: d.total_company_all })}
        />
        <Stat label={t("dashboard.users")} value={d.total_user} icon={Users} hint={t("dashboard.usersHint")} />
        <Stat label={t("dashboard.events")} value={d.total_event} icon={CalendarDays} />
        <Stat label={t("dashboard.openTickets")} value={d.total_ticket_open} icon={Ticket} hint={t("dashboard.ticketsHint")} />
        <Stat label={t("dashboard.pendingPayments")} value={d.pending_payment} icon={CreditCard} hint={t("dashboard.paymentsHint")} />
      </div>

      <div className="card mt-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Megaphone size={16} className="text-brand-amber" aria-hidden />
              {t("dashboard.announcements")}
            </h2>
            <p className="mt-1 text-xs text-muted">{t("dashboard.announcementsHint")}</p>
          </div>
          <Link to="/admin/announcements" className="pill btn-ghost !py-1.5">
            {t("dashboard.viewAll")}
          </Link>
        </div>

        {announcements.isLoading && <Spinner label={t("common.loading")} />}
        {!announcements.isLoading && latest.length === 0 && (
          <p className="py-6 text-center text-sm text-muted">{t("dashboard.noAnnouncements")}</p>
        )}
        {latest.length > 0 && (
          <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
            {latest.map((a) => (
              <li key={a.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{a.title ?? "—"}</p>
                  <p className="line-clamp-2 text-xs text-muted">{a.content ?? ""}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-muted">
                  <span className="badge bg-sky-500/15 text-sky-400">{a.type ?? "public"}</span>
                  <span>{a.created_at ? dateFmt.format(new Date(a.created_at)) : "—"}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
