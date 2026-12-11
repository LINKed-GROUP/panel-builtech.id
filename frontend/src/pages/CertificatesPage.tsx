import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { del, get, post } from "@/lib/api";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { TableActionButton } from "@/components/TableActionButton";
import { Trash2 } from "lucide-react";
import { Modal } from "@/components/Modal";

interface Certificate {
  id: number;
  name: string | null;
  file: string | null;
  status: string | null;
  created_at: string | null;
}

export function CertificatesPage() {
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", file: "" });

  const list = useQuery({ queryKey: ["certificates"], queryFn: () => get<Certificate[]>("/admin/certificates") });

  const create = useMutation({
    mutationFn: () => post("/admin/certificates", form),
    onSuccess: () => {
      setCreating(false);
      setForm({ name: "", file: "" });
      void qc.invalidateQueries({ queryKey: ["certificates"] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => del(`/admin/certificates/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["certificates"] }),
  });

  const rows = list.data?.data ?? [];

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sertifikat</h1>
          <p className="mt-1 text-sm text-muted">Template sertifikat untuk peserta event.</p>
        </div>
        <button className="pill btn-primary" onClick={() => setCreating(true)}>
          Tambah sertifikat
        </button>
      </header>

      {list.isLoading && <Spinner />}
      {list.error && <ErrorState message={(list.error as Error).message} />}

      {!list.isLoading && !list.error && (
        <div className="card !p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                <th className="px-5 py-3 font-medium">Nama</th>
                <th className="px-5 py-3 font-medium">Berkas</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((cert) => (
                <tr key={cert.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                  <td className="px-5 py-3 font-medium">{cert.name ?? "—"}</td>
                  <td className="px-5 py-3 font-mono text-xs text-muted">{cert.file ?? "—"}</td>
                  <td className="px-5 py-3">
                    {cert.status === "1" ? <Badge tone="ok">Aktif</Badge> : <Badge tone="warn">Draft</Badge>}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <TableActionButton
                      icon={Trash2}
                      tone="danger"
                      label="Hapus sertifikat"
                      onClick={() => {
                        if (window.confirm(`Hapus sertifikat "${cert.name}"?`)) remove.mutate(cert.id);
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState title="Belum ada sertifikat" />}
        </div>
      )}

      <Modal
        open={creating}
        title="Tambah sertifikat"
        onClose={() => setCreating(false)}
        footer={
          <>
            <button className="pill btn-ghost" onClick={() => setCreating(false)}>
              Batal
            </button>
            <button className="pill btn-primary" disabled={create.isPending} onClick={() => create.mutate()}>
              {create.isPending ? "Menyimpan…" : "Simpan"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {create.error && <ErrorState message={(create.error as Error).message} />}
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Nama sertifikat</span>
            <input className="field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Nama berkas template</span>
            <input className="field" value={form.file} onChange={(e) => setForm((f) => ({ ...f, file: e.target.value }))} />
          </label>
        </div>
      </Modal>
    </section>
  );
}
