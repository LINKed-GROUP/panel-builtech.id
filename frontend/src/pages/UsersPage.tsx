import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { get, post, put, qs } from "@/lib/api";
import type { PageMeta } from "@/lib/api";
import { SearchBar } from "@/components/SearchBar";
import { Pagination } from "@/components/Pagination";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { Modal } from "@/components/Modal";
import { TableActionButton, TableActions } from "@/components/TableActionButton";
import { Pencil } from "lucide-react";

interface PanelUser {
  id: number;
  username: string;
  name: string | null;
  email: string | null;
  position: string | null;
  level: string | null;
  status: number | null;
  id_company: number | null;
  image: string | null;
}

const LEVELS = ["it_head", "superadmin", "finance", "support", "manager", "direksi", "user", "warehouse"] as const;

const EMPTY = { username: "", name: "", email: "", position: "", level: "support", password: "" };

export function UsersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<PanelUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });

  const list = useQuery({
    queryKey: ["users", page, search],
    queryFn: () => get<PanelUser[]>(`/admin/users${qs({ page, per_page: 10, search })}`),
  });

  const save = useMutation({
    mutationFn: () =>
      editing
        ? put(`/admin/users/${editing.id}`, {
            name: form.name,
            email: form.email,
            position: form.position,
            level: form.level,
            ...(form.password ? { password: form.password } : {}),
          })
        : post("/admin/users", form),
    onSuccess: () => {
      setEditing(null);
      setCreating(false);
      void qc.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const rows = list.data?.data ?? [];
  const meta: PageMeta | undefined = list.data?.meta;

  function openCreate() {
    setForm({ ...EMPTY });
    setCreating(true);
  }
  function openEdit(u: PanelUser) {
    setForm({
      username: u.username,
      name: u.name ?? "",
      email: u.email ?? "",
      position: u.position ?? "",
      level: u.level ?? "support",
      password: "",
    });
    setEditing(u);
  }

  const modalOpen = creating || editing !== null;

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pengguna</h1>
          <p className="mt-1 text-sm text-muted">Akun operator panel dan hak aksesnya.</p>
        </div>
        <div className="flex w-full max-w-md items-center gap-2">
          <div className="flex-1">
            <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Cari nama atau username…" />
          </div>
          <button className="pill btn-primary whitespace-nowrap" onClick={openCreate}>
            Tambah
          </button>
        </div>
      </header>

      {list.isLoading && <Spinner />}
      {list.error && <ErrorState message={(list.error as Error).message} />}

      {!list.isLoading && !list.error && (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                  <th className="px-5 py-3 font-medium">Nama</th>
                  <th className="px-5 py-3 font-medium">Username</th>
                  <th className="px-5 py-3 font-medium">Peran</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                    <td className="px-5 py-3">
                      <p className="font-medium">{u.name ?? "—"}</p>
                      <p className="text-xs text-muted">{u.email ?? "tanpa email"}</p>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs">{u.username}</td>
                    <td className="px-5 py-3">{u.level ?? "—"}</td>
                    <td className="px-5 py-3">
                      {u.status === 1 ? <Badge tone="ok">Aktif</Badge> : <Badge tone="warn">Nonaktif</Badge>}
                    </td>
                    <td className="px-5 py-3">
                      <TableActions>
                        <TableActionButton icon={Pencil} tone="edit" onClick={() => openEdit(u)} label="Ubah" />
                      </TableActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState title="Tidak ada pengguna" />}
          <div className="px-5 pb-4">
            <Pagination meta={meta} onPage={setPage} />
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? `Ubah ${editing.username}` : "Tambah pengguna"}
        onClose={() => { setEditing(null); setCreating(false); }}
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
          {!editing && (
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Username</span>
              <input className="field" value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} />
            </label>
          )}
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Nama lengkap</span>
            <input className="field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Email</span>
            <input type="email" className="field" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Jabatan</span>
              <input className="field" value={form.position} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Peran</span>
              <select className="field" value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">
              {editing ? "Password baru (opsional)" : "Password"}
            </span>
            <input
              type="password"
              className="field"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </label>
        </div>
      </Modal>
    </section>
  );
}
