import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { get, post, qs } from "@/lib/api";
import type { PageMeta } from "@/lib/api";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { Modal } from "@/components/Modal";
import { Pagination } from "@/components/Pagination";
import { TableActionButton, TableActions } from "@/components/TableActionButton";
import { Eye } from "lucide-react";

interface Ticket {
  id: number;
  ticket_number: string | null;
  title: string | null;
  detail: string | null;
  status: string | null;
  priority: string | null;
  type: string | null;
  name_user: string | null;
  name_company: string | null;
  created_at: string | null;
}

interface TicketDetail {
  ticket: Ticket;
  logs: { id: number; type: string | null; note: string | null; created_at: string | null }[];
  comments: { id: number; comment: string | null; nameUser: string | null; created_at: string | null }[];
}

const STATUS_LABEL: Record<string, string> = { "0": "Terbuka", "1": "Diproses", "2": "Selesai" };
const STATUS_TONE: Record<string, "warn" | "info" | "ok"> = { "0": "warn", "1": "info", "2": "ok" };

export function TicketsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");

  const list = useQuery({
    queryKey: ["tickets", page, filter],
    queryFn: () => get<Ticket[]>(`/admin/tickets${qs({ page, per_page: 10, status: filter })}`),
  });

  const detail = useQuery({
    queryKey: ["ticket", open?.id],
    queryFn: () => get<TicketDetail>(`/admin/tickets/${open?.id}`),
    enabled: open !== null,
  });

  const comment = useMutation({
    mutationFn: (v: { id: number; message: string }) => post(`/admin/tickets/${v.id}/comments`, { message: v.message }),
    onSuccess: () => {
      setReply("");
      void qc.invalidateQueries({ queryKey: ["ticket"] });
    },
  });

  const rows = list.data?.data ?? [];
  const meta: PageMeta | undefined = list.data?.meta;

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Tiket Dukungan</h1>
        <p className="mt-1 text-sm text-muted">Permintaan bantuan dari tenant dan riwayat penanganannya.</p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {([["", "Semua"], ["0", "Terbuka"], ["1", "Diproses"], ["2", "Selesai"]] as const).map(([v, label]) => (
          <button
            key={v}
            className={`pill !py-1.5 ${filter === v ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              setFilter(v);
              setPage(1);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {list.isLoading && <Spinner />}
      {list.error && <ErrorState message={(list.error as Error).message} />}

      {!list.isLoading && !list.error && (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                  <th className="px-5 py-3 font-medium">Nomor</th>
                  <th className="px-5 py-3 font-medium">Judul</th>
                  <th className="px-5 py-3 font-medium">Tenant</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                    <td className="px-5 py-3 font-mono text-xs">{t.ticket_number ?? `#${t.id}`}</td>
                    <td className="max-w-xs truncate px-5 py-3 font-medium">{t.title ?? "—"}</td>
                    <td className="px-5 py-3 text-muted">{t.name_company ?? t.name_user ?? "—"}</td>
                    <td className="px-5 py-3">
                      <Badge tone={STATUS_TONE[t.status ?? ""] ?? "warn"}>{STATUS_LABEL[t.status ?? ""] ?? t.status}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <TableActions>
                        <TableActionButton icon={Eye} tone="preview" onClick={() => setOpen(t)} label="Buka tiket" />
                      </TableActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState title="Tidak ada tiket" hint="Tiket baru muncul saat tenant mengirim permintaan." />}
          <div className="px-5 pb-4">
            <Pagination meta={meta} onPage={setPage} />
          </div>
        </div>
      )}

      <Modal open={open !== null} title={open?.title ?? "Tiket"} onClose={() => setOpen(null)} width="max-w-2xl">
        {detail.isLoading && <Spinner />}
        {detail.data && (
          <div className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">Detail</p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{detail.data.data.ticket.detail ?? "—"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs uppercase tracking-wide text-muted">Riwayat</p>
              <ol className="space-y-2">
                {detail.data.data.logs.map((l) => (
                  <li key={l.id} className="flex gap-3 text-sm">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-amber" aria-hidden />
                    <div>
                      <p className="font-medium">{l.type ?? "Catatan"}</p>
                      <p className="text-xs text-muted">{l.note ?? ""}</p>
                    </div>
                  </li>
                ))}
                {detail.data.data.logs.length === 0 && <li className="text-sm text-muted">Belum ada riwayat.</li>}
              </ol>
            </div>
            <div>
              <p className="mb-2 text-xs uppercase tracking-wide text-muted">Percakapan</p>
              <div className="space-y-2">
                {detail.data.data.comments.map((cm) => (
                  <div key={cm.id} className="rounded-[12px] bg-surface-2 p-3 text-sm">
                    <p className="mb-1 text-xs font-semibold">{cm.nameUser ?? "Pengguna"}</p>
                    <p>{cm.comment}</p>
                  </div>
                ))}
                {detail.data.data.comments.length === 0 && <p className="text-sm text-muted">Belum ada balasan.</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <input
                className="field"
                placeholder="Tulis balasan…"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button
                className="pill btn-primary whitespace-nowrap"
                disabled={!reply.trim() || comment.isPending}
                onClick={() => open && comment.mutate({ id: open.id, message: reply.trim() })}
              >
                Kirim
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
