import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { get, qs } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Badge, ErrorState, Spinner } from "@/components/Feedback";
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

  function coords(u: ActiveUser) {
    if (!u.lat && !u.lng) return "—";
    return `${u.lat.toFixed(5)}, ${u.lng.toFixed(5)}`;
  }

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{t("monitoring.title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("monitoring.subtitle")}</p>
      </header>

      {/* 1. Filters */}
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
                aria-pressed={period === p}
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

      {/* 2. Map, full width */}
      <div className="card !p-0 mb-6 overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold">{t("monitoring.map")}</h2>
          <span className="text-xs text-muted">
            {t("monitoring.sessionsCount", { count: data?.total_sessions ?? 0 })}
          </span>
        </div>
        <ClientMap markers={data?.markers ?? []} emptyLabel={t("monitoring.noLocation")} />
      </div>

      {/* 3. Active users table */}
      <div className="card !p-0 overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold">{t("monitoring.activeUsers")}</h2>
          <Badge tone="info">{data?.active_users.length ?? 0}</Badge>
        </div>

        {sessions.isLoading && <Spinner />}

        {!sessions.isLoading && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr style={{ background: "var(--surface-2)" }}>
                  <th className="w-12 px-4 py-3 font-medium">{t("monitoring.col.no")}</th>
                  <th className="px-4 py-3 font-medium">{t("monitoring.col.name")}</th>
                  <th className="px-4 py-3 font-medium">{t("monitoring.col.company")}</th>
                  <th className="px-4 py-3 font-medium">{t("monitoring.col.ip")}</th>
                  <th className="px-4 py-3 font-medium">{t("monitoring.col.coordinates")}</th>
                  <th className="px-4 py-3 font-medium">{t("monitoring.col.location")}</th>
                  <th className="px-4 py-3 font-medium">{t("monitoring.col.time")}</th>
                </tr>
              </thead>
              <tbody>
                {(data?.active_users.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-muted">
                      {t("monitoring.noUsers")} — {t("monitoring.noUsersHint")}
                    </td>
                  </tr>
                )}
                {data?.active_users.map((u, i) => (
                  <tr key={`${u.id_user}-${i}`} className="table-row border-t" style={{ borderColor: "var(--border)" }}>
                    <td className="px-4 py-3 text-muted">{i + 1}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{u.name ?? u.username ?? "—"}</p>
                      <p className="text-xs text-muted">
                        {u.username ?? ""} · {u.level ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">{u.company ?? t("monitoring.noClient")}</td>
                    <td className="px-4 py-3 font-mono text-xs">{u.ip ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs">{coords(u)}</td>
                    <td className="px-4 py-3">
                      {u.lat || u.lng ? (
                        <a
                          className="text-[var(--link)] underline-offset-2 hover:underline"
                          href={`https://www.openstreetmap.org/?mlat=${u.lat}&mlon=${u.lng}#map=15/${u.lat}/${u.lng}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t("monitoring.openMap")}
                        </a>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                      {u.last_seen ? fmt.format(new Date(u.last_seen)) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
