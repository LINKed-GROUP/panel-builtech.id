import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { del, get, post } from "@/lib/api";
import { EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { Modal } from "@/components/Modal";
import { TableActionButton } from "@/components/TableActionButton";
import { Trash2 } from "lucide-react";

interface Asset {
  id: number;
  url: string | null;
  file: string | null;
  description: string | null;
  title?: string | null;
}

type Kind = "banners" | "clients" | "gallery";

const TABS: { key: Kind; label: string; hint: string }[] = [
  { key: "banners", label: "Banner", hint: "Sorotan di beranda publik." },
  { key: "clients", label: "Klien", hint: "Logo mitra yang ditampilkan." },
  { key: "gallery", label: "Galeri", hint: "Foto kegiatan." },
];

export function WebsitePage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Kind>("banners");
  const [form, setForm] = useState({ title: "", description: "", url: "", file: "" });
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);

  const list = useQuery({ queryKey: ["website", tab], queryFn: () => get<Asset[]>(`/admin/website/${tab}`) });

  const create = useMutation({
    mutationFn: () => post(`/admin/website/${tab}`, form),
    onSuccess: () => {
      setForm({ title: "", description: "", url: "", file: "" });
      void qc.invalidateQueries({ queryKey: ["website", tab] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => del(`/admin/website/${tab}/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["website", tab] }),
  });

  const rows = list.data?.data ?? [];
  const active = TABS.find((t) => t.key === tab);

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Konten Website</h1>
        <p className="mt-1 text-sm text-muted">Aset yang tampil di situs publik builtech.id.</p>
      </header>

      <div className="mb-4 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`pill !py-1.5 ${tab === t.key ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card !p-0 overflow-hidden">
          {list.isLoading && <Spinner />}
          {list.error && <ErrorState message={(list.error as Error).message} />}
          {!list.isLoading && !list.error && (
            <>
              {rows.length === 0 ? (
                <EmptyState title={`Belum ada ${active?.label.toLowerCase()}`} hint={active?.hint} />
              ) : (
                <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {rows.map((row) => (
                    <li key={row.id} className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{row.title ?? row.description ?? `#${row.id}`}</p>
                        <p className="truncate font-mono text-xs text-muted">{row.file ?? row.url ?? "—"}</p>
                      </div>
                      <TableActionButton icon={Trash2} tone="danger" label="Hapus" onClick={() => setDeleteTarget(row)} />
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
          <h2 className="text-sm font-semibold">Tambah {active?.label.toLowerCase()}</h2>
          {create.error && <ErrorState message={(create.error as Error).message} />}
          {tab === "banners" && (
            <input className="field" placeholder="Judul banner" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          )}
          <input
            className="field"
            placeholder="Deskripsi"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <input className="field" placeholder="URL tujuan (opsional)" value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} />
          <input
            className="field"
            placeholder="Nama berkas gambar"
            value={form.file}
            onChange={(e) => setForm((f) => ({ ...f, file: e.target.value }))}
          />
          <button className="pill btn-primary w-full justify-center" disabled={create.isPending}>
            {create.isPending ? "Menyimpan…" : "Simpan"}
          </button>
        </form>
      </div>

      <Modal
        open={deleteTarget !== null}
        title="Hapus konten"
        onClose={() => setDeleteTarget(null)}
        footer={
          <>
            <button className="pill btn-ghost" onClick={() => setDeleteTarget(null)}>Batal</button>
            <button
              className="pill btn-danger"
              disabled={remove.isPending}
              onClick={() => {
                if (!deleteTarget) return;
                remove.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
              }}
            >
              {remove.isPending ? "Menghapus…" : "Hapus"}
            </button>
          </>
        }
      >
        <p className="text-sm">{deleteTarget?.title ?? deleteTarget?.description ?? `#${deleteTarget?.id}`}</p>
        {remove.error && <ErrorState message={(remove.error as Error).message} />}
      </Modal>
    </section>
  );
}
