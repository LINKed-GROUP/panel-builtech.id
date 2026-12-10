import { ReceiptText } from "lucide-react";
import { Badge, EmptyState } from "@/components/Feedback";
import { useI18n } from "@/lib/i18n";
import { dateID, rupiah, type PreviewAddon, type PreviewBilling } from "./types";
import { Panel } from "./ui";

export function BillingHistory({ billing, addons, loading }: { billing: PreviewBilling[]; addons: PreviewAddon[]; loading: boolean }) {
  const { t } = useI18n();
  const verified = billing.filter((b) => b.tone === "ok");
  const total = verified.reduce((s, b) => s + b.nominal, 0);

  return (
    <Panel
      title={t("preview.billing.title")}
      hint={t("preview.billing.hint", { count: billing.length, total: rupiah(total) })}
    >
      {loading ? (
        <div className="space-y-2" aria-hidden>
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-9 animate-pulse rounded-[8px] bg-surface-2" />
          ))}
        </div>
      ) : billing.length === 0 ? (
        <EmptyState title={t("preview.billing.empty")} hint={t("preview.billing.emptyHint")} />
      ) : (
        <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
          {billing.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span className="inline-flex items-center gap-2">
                <ReceiptText size={14} className="text-muted" aria-hidden />
                <span>
                  <span className="font-medium">{b.noref || `#${b.id}`}</span>
                  <span className="block text-[11px] text-muted">
                    {dateID(b.date)} · {b.month || "—"} · {b.method || "—"}
                    {b.bank ? ` (${b.bank})` : ""}
                  </span>
                </span>
              </span>
              <span className="flex items-center gap-2">
                <span className="tabular-nums">{rupiah(b.nominal)}</span>
                <Badge tone={b.tone}>{b.status_label}</Badge>
              </span>
              <span className="w-full text-[11px] text-muted sm:w-auto">
                {t("preview.billing.validUntil")} {dateID(b.expires_at)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <p className="mb-2 text-xs font-medium text-muted">{t("preview.billing.addonsTitle")}</p>
        {addons.length === 0 ? (
          <p className="text-xs text-muted">{t("companies.noAddons")}</p>
        ) : (
          <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
            {addons.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-2 text-sm">
                <span>
                  {a.name}
                  <span className="block text-[11px] text-muted">
                    {dateID(a.added)}
                    {a.unit ? ` · ${a.unit}` : ""}
                  </span>
                </span>
                <span className="tabular-nums text-muted">
                  ×{a.qty}
                  {a.price > 0 ? ` · ${rupiah(a.price)}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
