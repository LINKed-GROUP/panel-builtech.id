import { Badge, EmptyState } from "@/components/Feedback";
import { useI18n } from "@/lib/i18n";
import { dateTimeID, timeAgo, type PreviewUser } from "./types";
import { Panel } from "./ui";

export function TenantUsersTable({ users, loading }: { users: PreviewUser[]; loading: boolean }) {
  const { t } = useI18n();
  const active = users.filter((u) => u.status === 1).length;

  return (
    <Panel
      title={t("preview.users.title")}
      hint={t("preview.users.hint", { active, total: users.length })}
    >
      {loading ? (
        <div className="space-y-2" aria-hidden>
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-9 animate-pulse rounded-[8px] bg-surface-2" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <EmptyState title={t("preview.users.empty")} hint={t("preview.users.emptyHint")} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b text-left text-[11px] uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                <th className="py-2 pr-3 font-medium">{t("preview.users.name")}</th>
                <th className="px-3 py-2 font-medium">{t("preview.users.role")}</th>
                <th className="px-3 py-2 font-medium">{t("preview.users.email")}</th>
                <th className="px-3 py-2 font-medium">{t("common.status")}</th>
                <th className="py-2 pl-3 font-medium">{t("preview.users.lastLogin")}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2.5 pr-3">
                    <p className="font-medium">{u.name || "—"}</p>
                    <p className="text-[11px] text-muted">{u.role_label}</p>
                  </td>
                  <td className="px-3 py-2.5 text-xs">{u.role || "—"}</td>
                  <td className="max-w-[180px] truncate px-3 py-2.5 text-xs text-muted" title={u.email || ""}>
                    {u.email || "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    {u.status === 1 ? <Badge tone="ok">{t("common.active")}</Badge> : <Badge tone="bad">{t("common.inactive")}</Badge>}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-3 text-xs text-muted">
                    {u.last_login_at ? (
                      <span title={dateTimeID(u.last_login_at)}>{timeAgo(u.last_login_at)}</span>
                    ) : (
                      t("preview.users.noLogin")
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
