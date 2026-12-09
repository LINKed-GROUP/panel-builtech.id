import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { get, post, qs } from "@/lib/api";
import type { PageMeta } from "@/lib/api";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { Pagination } from "@/components/Pagination";
import { Modal } from "@/components/Modal";

interface Payment {
  id: number;
  email: string | null;
  noref: string | null;
  nominal: string | number | null;
  status: string | null;
  date_buy: string | null;
  date_expired: string | null;
  bukti: string | null;
}

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

const STATUS: Record<string, { label: string; tone: "ok" | "warn" | "bad" }> = {
  "1": { label: "Lunas", tone: "ok" },
  "0": { label: "Menunggu", tone: "warn" },
  "-2": { label: "Ditolak", tone: "bad" },
};

export function PaymentsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [confirm, setConfirm] = useState<{ row: Payment; status: string } | null>(null);

  const list = useQuery({
    queryKey: ["payments", page, filter],
    queryFn: () => get<Payment[]>(`/admin/payments${qs({ page, per_page: 10, status: filter })}`),
  });

  const update = useMutation({
    mutationFn: (v: { id: number; status: string }) => post(`/admin/payments/${v.id}/status`, { status: v.status }),
    onSuccess: () => {
      setConfirm(null);
      void qc.invalidateQueries({ queryKey: ["payments"] });
    },
  });

  const rows = list.data?.data ?? [];
  const meta: PageMeta | undefined = list.data?.meta;

  const FILTERS = [
    ["", "Semua"],
    ["0", "Menunggu"],
    ["1", "Lunas"],
    ["-2", "Ditolak"],
  ] as const;

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Pembayaran</h1>
        <p className="mt-1 text-sm text-muted">Verifikasi bukti transfer dan aktivasi langganan.</p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([v, label]) => (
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
                  <th className="px-5 py-3 font-medium">Referensi</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Nominal</th>
                  <th className="px-5 py-3 font-medium">Tanggal</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const s = STATUS[p.status ?? ""] ?? { label: p.status ?? "—", tone: "warn" as const };
                  return (
                    <tr key={p.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                      <td className="px-5 py-3 font-mono text-xs">{p.noref ?? `#${p.id}`}</td>
                      <td className="px-5 py-3">{p.email ?? "—"}</td>
                      <td className="px-5 py-3 tabular-nums">{p.nominal != null ? rupiah.format(Number(p.nominal)) : "—"}</td>
                      <td className="px-5 py-3 text-muted">{p.date_buy ? new Date(p.date_buy).toLocaleDateString("id-ID") : "—"}</td>
                      <td className="px-5 py-3"><Badge tone={s.tone}>{s.label}</Badge></td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          {p.status !== "1" && (
                            <button className="pill btn-primary !py-1.5" onClick={() => setConfirm({ row: p, status: "1" })}>
                              Verifikasi
                            </button>
                          )}
                          {p.status !== "-2" && (
                            <button className="pill btn-ghost !py-1.5" onClick={() => setConfirm({ row: p, status: "-2" })}>
                              Tolak
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState title="Tidak ada pembayaran" hint="Filter lain mungkin berisi data." />}
          <div className="px-5 pb-4">
            <Pagination meta={meta} onPage={setPage} />
          </div>
        </div>
      )}

      <Modal
        open={confirm !== null}
        title={confirm?.status === "1" ? "Verifikasi pembayaran" : "Tolak pembayaran"}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button className="pill btn-ghost" onClick={() => setConfirm(null)}>
              Batal
            </button>
            <button
              className={`pill ${confirm?.status === "1" ? "btn-primary" : "btn-ghost"}`}
              disabled={update.isPending}
              onClick={() => confirm && update.mutate({ id: confirm.row.id, status: confirm.status })}
            >
              {update.isPending ? "Memproses…" : "Ya, lanjutkan"}
            </button>
          </>
        }
      >
        <p className="text-sm">
          {confirm?.status === "1"
            ? "Pembayaran akan ditandai lunas dan langganan tenant diaktifkan. Tindakan ini tercatat di audit log."
            : "Pembayaran akan ditolak. Tindakan ini tercatat di audit log."}
        </p>
        <p className="mt-2 font-mono text-xs text-muted">{confirm?.row.noref ?? `#${confirm?.row.id}`}</p>
        {update.error && <div className="mt-3"><ErrorState message={(update.error as Error).message} /></div>}
      </Modal>
    </section>
  );
}
