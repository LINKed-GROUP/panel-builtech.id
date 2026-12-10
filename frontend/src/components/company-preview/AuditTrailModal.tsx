import { Modal } from "@/components/Modal";
import { EmptyState } from "@/components/Feedback";
import { useI18n } from "@/lib/i18n";
import { dateTimeID, type PreviewAudit } from "./types";

/** Read-only view of admin_audit_logs rows for this tenant and its quota rows. */
export function AuditTrailModal({ open, onClose, rows }: { open: boolean; onClose: () => void; rows: PreviewAudit[] }) {
  const { t } = useI18n();
  return (
    <Modal open={open} title={t("preview.audit.title")} onClose={onClose} width="max-w-2xl">
      {rows.length === 0 ? (
        <EmptyState title={t("preview.audit.empty")} hint={t("preview.audit.emptyHint")} />
      ) : (
        <ul className="max-h-[60vh] divide-y overflow-y-auto" style={{ borderColor: "var(--border)" }}>
          {rows.map((r) => (
            <li key={r.id} className="py-2.5 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{r.action}</span>
                <span className="text-[11px] tabular-nums text-muted">{dateTimeID(r.created_at)}</span>
              </div>
              <p className="text-[11px] text-muted">
                {r.entity} #{r.entity_id}
                {r.actor_level ? ` · ${r.actor_level}` : ""}
                {r.ip ? ` · ${r.ip}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
