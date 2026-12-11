import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { del, get, post, put } from "@/lib/api";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { TableActionButton, TableActions } from "@/components/TableActionButton";
import { Pencil, Upload, Download, Trash2 } from "lucide-react";
import { Modal } from "@/components/Modal";

interface Event {
  id: number;
  title: string | null;
  type: string | null;
  type_event: string | null;
  tgl: string | null;
  location: string | null;
  desc: string | null;
  status: string | null;
}

const EMPTY = { title: "", type: "online", type_event: "workshop", tgl: "", location: "", desc: "", zoom_link: "" };

export function EventsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Event | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });

  const list = useQuery({ queryKey: ["events"], queryFn: () => get<Event[]>("/admin/events") });

  const save = useMutation({
    mutationFn: () => (editing ? put(`/admin/events/${editing.id}`, form) : post("/admin/events", form)),
    onSuccess: () => {
      setEditing(null);
      setCreating(false);
      void qc.invalidateQueries({ queryKey: ["events"] });
    },
  });

  const publish = useMutation({
    mutationFn: (v: { id: number; status: string }) => post(`/admin/events/${v.id}/publish`, { status: v.status }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["events"] }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => del(`/admin/events/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["events"] }),
  });

  const rows = list.data?.data ?? [];
  const open = creating || editing !== null;

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Event</h1>
          <p className="mt-1 text-sm text-muted">Pelatihan, webinar, dan kegiatan tenant.</p>
        </div>
        <button
          className="pill btn-primary"
          onClick={() => {
            setForm({ ...EMPTY });
            setCreating(true);
          }}
        >
          Buat event
        </button>
      </header>

      {list.isLoading && <Spinner />}
      {list.error && <ErrorState message={(list.error as Error).message} />}
      {remove.error && <ErrorState message={(remove.error as Error).message} />}

      {!list.isLoading && !list.error && (
        <div className="card !p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                <th className="px-5 py-3 font-medium">Judul</th>
                <th className="px-5 py-3 font-medium">Tipe</th>
                <th className="px-5 py-3 font-medium">Tanggal</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((ev) => {
                const published = ev.status === "1";
                return (
                  <tr key={ev.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                    <td className="px-5 py-3 font-medium">{ev.title ?? "—"}</td>
                    <td className="px-5 py-3 text-muted">{ev.type ?? "—"}</td>
                    <td className="px-5 py-3 text-muted">{ev.tgl ? new Date(ev.tgl).toLocaleDateString("id-ID") : "—"}</td>
                    <td className="px-5 py-3">
                      <Badge tone={published ? "ok" : "warn"}>{published ? "Terbit" : "Draft"}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <TableActions>
                        <TableActionButton
                          icon={Pencil}
                          tone="edit"
                          onClick={() => {
                            setForm({
                              title: ev.title ?? "",
                              type: ev.type ?? "online",
                              type_event: ev.type_event ?? "workshop",
                              tgl: ev.tgl?.slice(0, 10) ?? "",
                              location: ev.location ?? "",
                              desc: ev.desc ?? "",
                              zoom_link: "",
                            });
                            setEditing(ev);
                          }}
                          label="Ubah"
                        />
                        <TableActionButton
                          icon={published ? Download : Upload}
                          tone={published ? "warn" : "approve"}
                          onClick={() => publish.mutate({ id: ev.id, status: published ? "0" : "1" })}
                          label={published ? "Tarik dari publikasi" : "Terbitkan"}
                        />
                        <TableActionButton
                          icon={Trash2}
                          tone="danger"
                          label="Hapus event"
                          onClick={() => {
                            if (window.confirm(`Hapus event "${ev.title}"? Tindakan ini tidak bisa dibatalkan.`)) remove.mutate(ev.id);
                          }}
                        />
                      </TableActions>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState title="Belum ada event" />}
        </div>
      )}

      <Modal
        open={open}
        title={editing ? `Ubah ${editing.title}` : "Buat event"}
        onClose={() => { setEditing(null); setCreating(false); }}
        width="max-w-xl"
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
            <span className="mb-1 block text-xs font-medium text-muted">Judul</span>
            <input className="field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Mode</span>
              <select className="field" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Tanggal</span>
              <input type="date" className="field" value={form.tgl} onChange={(e) => setForm((f) => ({ ...f, tgl: e.target.value }))} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Lokasi / tautan</span>
            <input className="field" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Deskripsi</span>
            <textarea
              className="field min-h-24 rounded-[16px]"
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            />
          </label>
        </div>
      </Modal>
    </section>
  );
}
