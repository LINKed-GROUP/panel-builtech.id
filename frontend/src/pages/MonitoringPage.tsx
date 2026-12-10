import { useQuery } from "@tanstack/react-query";
import { UserRound } from "lucide-react";
import { useState } from "react";
import { get, qs } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { ClientMap } from "@/components/ClientMap";

export type Period = "day" | "week" | "month" | "year" | "all";

interface ActiveUser {
  id_user: number | string | null;
  username: string | null;
  name: string | null;
  level: string | null;
  company: string | null;
  ip: string | null;
  last_seen: string | null;
  lat: number;
  lng: number;
}

interface Marker {
  id: number;
  user: string | null;
  username: string | null;
  company: string | null;
  ip: string | null;
  lat: number;
  lng: number;
  created_at: string | null;
}

interface MonitoringData {
  active_users: ActiveUser[];
  markers: Marker[];
  total_sessions: number;
  period: string;
}

interface ClientOption {
  id: number;
  company_name: string | null;
}

const PERIODS: Period[] = ["day", "week", "month", "year", "all"];

export function MonitoringPage() {
  const { t, lang } = useI18n();
  const [client, setClient] = useState("");
  const [period, setPeriod] = useState<Period>("all");

  const clients = useQuery({
    queryKey: ["companies", "monitoring"],
    queryFn: () => get<ClientOption[]>(`/admin/companies${qs({ page: 1, per_page: 100 })}`),
  });

  const sessions = useQuery({
    queryKey: ["monitoring", client, period],
    queryFn: () => get<MonitoringData>(`/admin/monitoring/sessions${qs({ client, range: period })}`),
  });

  const data = sessions.data?.data;
  const fmt = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "short" });

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{t("monitoring.title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("monitoring.subtitle")}</p>
      </header>

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted">{t("monitoring.client")}</span>
          <select className="field min-w-[220px]" value={client} onChange={(e) => setClient(e.target.value)}>
            <option value="">{t("monitoring.allClients")}</option>
            {(clients.data?.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.company_name ?? `#${c.id}`}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span className="mb-1 block text-xs font-medium text-muted">{t("monitoring.period")}</span>
          <div className="inline-flex rounded-pill border p-1" style={{ borderColor: "var(--border)" }}>
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-pill px-3 py-1 text-xs transition-colors ${
                  period === p ? "bg-brand-amber font-semibold text-[#1a1a1a]" : "hover:bg-surface-2"
                }`}
              >
                {t(`monitoring.range.${p}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {sessions.error && <ErrorState message={(sessions.error as Error).message} />}

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="card !p-0 overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: "var(--border)" }}>
            <h2 className="text-sm font-semibold">{t("monitoring.map")}</h2>
            <span className="text-xs text-muted">
              {t("monitoring.sessionsCount", { count: data?.total_sessions ?? 0 })}
            </span>
          </div>
          <ClientMap markers={data?.markers ?? []} emptyLabel={t("monitoring.noLocation")} />
        </div>

        <div className="card !p-0 overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: "var(--border)" }}>
            <h2 className="text-sm font-semibold">{t("monitoring.activeUsers")}</h2>
            <Badge tone="info">{data?.active_users.length ?? 0}</Badge>
          </div>

          {sessions.isLoading && <Spinner />}
          {!sessions.isLoading && (data?.active_users.length ?? 0) === 0 && (
            <EmptyState title={t("monitoring.noUsers")} hint={t("monitoring.noUsersHint")} />
          )}
          {(data?.active_users.length ?? 0) > 0 && (
            <ul className="max-h-[520px] divide-y overflow-y-auto" style={{ borderColor: "var(--border)" }}>
              {data?.active_users.map((u, i) => (
                <li key={`${u.id_user}-${i}`} className="flex items-start gap-3 px-5 py-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2">
                    <UserRound size={15} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{u.name ?? u.username ?? "—"}</p>
                    <p className="truncate text-xs text-muted">
                      {u.company ?? t("monitoring.noClient")} · {u.level ?? "—"}
                    </p>
                    <p className="truncate text-[11px] text-muted">
                      {u.ip ?? "—"} · {u.last_seen ? fmt.format(new Date(u.last_seen)) : "—"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
