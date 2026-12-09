import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { get, post, put } from "@/lib/api";
import { EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { Modal } from "@/components/Modal";

interface Package {
  id: number;
  name: string;
  max_ap: number | null;
  max_auditor: number | null;
  max_storage: number | null;
  price: number;
  status: number | null;
}

interface AddOn {
  id: number;
  name: string;
  price: number | null;
  duration: number | null;
}

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const EMPTY = { name: "", max_ap: 0, max_auditor: 0, max_storage: 0, price: 0 };

export function PackagesPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Package | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });

  const list = useQuery({ queryKey: ["packages"], queryFn: () => get<Package[]>("/admin/packages") });
  const addons = useQuery({ queryKey: ["package-addons"], queryFn: () => get<AddOn[]>("/admin/packages/additional") });

  const save = useMutation({
    mutationFn: () => (editing ? put(`/admin/packages/${editing.id}`, form) : post("/admin/packages", form)),
    onSuccess: () => {
      setEditing(null);
      setCreating(false);
      void qc.invalidateQueries({ queryKey: ["packages"] });
    },
  });

  const rows = list.data?.data ?? [];
  const addonRows = addons.data?.data ?? [];
  const open = creating || editing !== null;

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Paket Langganan</h1>
          <p className="mt-1 text-sm text-muted">Batas kuota dan harga master paket serta add-on.</p>
        </div>
        <button
          className="pill btn-primary"
          onClick={() => {
            setForm({ ...EMPTY });
            setCreating(true);
          }}
        >
          Tambah paket
        </button>
      </header>

      {list.isLoading && <Spinner />}
      {list.error && <ErrorState message={(list.error as Error).message} />}

      {rows.length > 0 && (
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {rows.map((p) => (
            <article key={p.id} className="card flex flex-col">
              <div className="mb-4 flex items-start justify-between">
                <h2 className="text-lg font-bold">{p.name}</h2>
                {p.status === 1 ? null : <span className="badge bg-amber-400/15 text-amber-400">Draft</span>}
              </div>
              <p className="text-2xl font-bold tabular-nums">{rupiah.format(p.price)}</p>
              <p className="mb-4 text-xs text-muted">per bulan</p>
              <ul className="mb-5 space-y-1 text-sm text-muted">
                <li>AP: {p.max_ap ?? "tak terbatas"}</li>
                <li>Auditor: {p.max_auditor ?? "tak terbatas"}</li>
                <li>Penyimpanan: {p.max_storage ?? "tak terbatas"} GB</li>
              </ul>
              <button
                className="pill btn-ghost mt-auto justify-center"
                onClick={() => {
                  setForm({
                    name: p.name,
                    max_ap: p.max_ap ?? 0,
                    max_auditor: p.max_auditor ?? 0,
                    max_storage: p.max_storage ?? 0,
                    price: p.price,
                  });
                  setEditing(p);
                }}
              >
                Ubah paket
              </button>
            </article>
          ))}
        </div>
      )}

      <h2 className="mb-3 text-lg font-bold">Add-on</h2>
      <div className="card !p-0 overflow-hidden">
        {addons.isLoading && <Spinner />}
        {addonRows.length === 0 && !addons.isLoading ? (
          <EmptyState title="Belum ada add-on" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                <th className="px-5 py-3 font-medium">Nama</th>
                <th className="px-5 py-3 font-medium">Harga</th>
                <th className="px-5 py-3 font-medium">Durasi (hari)</th>
              </tr>
            </thead>
            <tbody>
              {addonRows.map((a) => (
                <tr key={a.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                  <td className="px-5 py-3 font-medium">{a.name}</td>
                  <td className="px-5 py-3 tabular-nums">{a.price != null ? rupiah.format(a.price) : "—"}</td>
                  <td className="px-5 py-3">{a.duration ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={open}
        title={editing ? `Ubah ${editing.name}` : "Tambah paket"}
        onClose={() => {
          setEditing(null);
          setCreating(false);
        }}
        footer={
          <>
            <button className="pill btn-ghost" onClick={() => { setEditing(null); setCreating(false); }}>
              Batal
            </button>
            <button className="pill btn-primary" disabled={save.isPending} onClick={() => save.mutate()}>
              {save.isPending ? "Menyimpan…" : "Simpan"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {save.error && <ErrorState message={(save.error as Error).message} />}
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Nama paket</span>
            <input className="field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ["max_ap", "Maks. AP"],
                ["max_auditor", "Maks. auditor"],
                ["max_storage", "Storage (GB)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
                <input
                  type="number"
                  min={0}
                  className="field"
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: Number(e.target.value) }))}
                />
              </label>
            ))}
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Harga (Rp)</span>
            <input
              type="number"
              min={0}
              className="field"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
            />
          </label>
        </div>
      </Modal>
    </section>
  );
}
