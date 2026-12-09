import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { del, get, post } from "@/lib/api";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";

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
  const [form, setForm] = useState({ title: "", type: "public", content: "" });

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
        <h1 className="text-2xl font-bold tracking-tight">Pengumuman</h1>
        <p className="mt-1 text-sm text-muted">Informasi yang tampil untuk tenant di dashboard mereka.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card !p-0 overflow-hidden">
          {list.isLoading && <Spinner />}
          {list.error && <ErrorState message={(list.error as Error).message} />}
          {!list.isLoading && !list.error && (
            <>
              {rows.length === 0 ? (
                <EmptyState title="Belum ada pengumuman" />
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
                          {a.name ?? "sistem"} · {a.created_at ? new Date(a.created_at).toLocaleString("id-ID") : ""}
                        </p>
                      </div>
                      <button className="pill btn-ghost !py-1.5" onClick={() => remove.mutate(a.id)}>
                        Hapus
                      </button>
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
          <h2 className="text-sm font-semibold">Pengumuman baru</h2>
          {create.error && <ErrorState message={(create.error as Error).message} />}
          <input
            className="field"
            placeholder="Judul"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
          <select className="field" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
            <option value="public">Publik</option>
            <option value="private">Privat</option>
          </select>
          <textarea
            className="field min-h-28 rounded-[16px]"
            placeholder="Isi pengumuman…"
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            required
          />
          <button className="pill btn-primary w-full justify-center" disabled={create.isPending}>
            {create.isPending ? "Mengirim…" : "Terbitkan"}
          </button>
        </form>
      </div>
    </section>
  );
}
