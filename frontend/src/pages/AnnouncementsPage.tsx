import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { del, get, post } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { Modal } from "@/components/Modal";
import { TableActionButton } from "@/components/TableActionButton";
import { Trash2 } from "lucide-react";

interface Announcement {
  id: number;
  title: string | null;
  type: string | null;
  content: string | null;
  name: string | null;
  created_at: string | null;
}

export function AnnouncementsPage() {
  const qc = useQueryClient();
  const { t, lang } = useI18n();
  const [form, setForm] = useState({ title: "", type: "public", content: "" });
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);

  const list = useQuery({ queryKey: ["announcements"], queryFn: () => get<Announcement[]>("/admin/announcements") });

  const create = useMutation({
    mutationFn: () => post("/admin/announcements", form),
    onSuccess: () => {
      setForm({ title: "", type: "public", content: "" });
      void qc.invalidateQueries({ queryKey: ["announcements"] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => del(`/admin/announcements/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["announcements"] }),
  });

  const rows = list.data?.data ?? [];

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{t("announcements.title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("announcements.subtitle")}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card !p-0 overflow-hidden">
          {list.isLoading && <Spinner />}
          {list.error && <ErrorState message={(list.error as Error).message} />}
          {!list.isLoading && !list.error && (
            <>
              {rows.length === 0 ? (
                <EmptyState title={t("common.empty")} />
              ) : (
                <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {rows.map((a) => (
                    <li key={a.id} className="flex items-start justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <div className="mb-1 flex items-center gap-2">
                          <p className="truncate font-medium">{a.title ?? "—"}</p>
                          <Badge tone={a.type === "public" ? "info" : "warn"}>{a.type ?? "—"}</Badge>
                        </div>
                        <p className="line-clamp-2 text-sm text-muted">{a.content ?? ""}</p>
                        <p className="mt-1 text-[11px] text-muted">
                          {a.name ?? "sistem"} · {a.created_at ? new Date(a.created_at).toLocaleString(lang === "id" ? "id-ID" : "en-GB") : ""}
                        </p>
                      </div>
                      <TableActionButton icon={Trash2} tone="danger" onClick={() => setDeleteTarget(a)} label={t("common.delete")} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <form
          className="card h-fit space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <h2 className="text-sm font-semibold">{t("announcements.new")}</h2>
          {create.error && <ErrorState message={(create.error as Error).message} />}
          <input
            className="field"
            placeholder={t("announcements.fieldTitle")}
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
          <select className="field" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
            <option value="public">{t("announcements.public")}</option>
            <option value="private">{t("announcements.private")}</option>
          </select>
          <textarea
            className="field min-h-28 rounded-[16px]"
            placeholder={t("announcements.fieldContent")}
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            required
          />
          <button className="pill btn-primary w-full justify-center" disabled={create.isPending}>
            {create.isPending ? t("companyForm.submitting") : t("announcements.new")}
          </button>
        </form>
      </div>

      <Modal
        open={deleteTarget !== null}
        title={t("common.delete")}
        onClose={() => setDeleteTarget(null)}
        footer={
          <>
            <button className="pill btn-ghost" onClick={() => setDeleteTarget(null)}>
              {t("common.cancel")}
            </button>
            <button
              className="pill btn-danger"
              disabled={remove.isPending}
              onClick={() => {
                if (!deleteTarget) return;
                remove.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
              }}
            >
              {remove.isPending ? t("common.saving") : t("common.delete")}
            </button>
          </>
        }
      >
        <p className="text-sm">{deleteTarget?.title ?? "—"}</p>
        {remove.error && <ErrorState message={(remove.error as Error).message} />}
      </Modal>
    </section>
  );
}
