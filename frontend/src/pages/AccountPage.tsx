import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { post } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ErrorState } from "@/components/Feedback";

export function AccountPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [pw, setPw] = useState({ old_password: "", new_password: "", confirm: "" });
  const [notice, setNotice] = useState<string | null>(null);

  const change = useMutation({
    mutationFn: () => post("/admin/account/change-password", { old_password: pw.old_password, new_password: pw.new_password }),
    onSuccess: (res) => {
      setPw({ old_password: "", new_password: "", confirm: "" });
      setNotice(res.message);
      void qc.invalidateQueries({ queryKey: ["me"] });
    },
  });

  const mismatch = pw.confirm.length > 0 && pw.new_password !== pw.confirm;

  return (
    <section className="max-w-xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Akun Saya</h1>
        <p className="mt-1 text-sm text-muted">Profil operator dan kredensial masuk.</p>
      </header>

      <div className="card mb-6">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-muted">Nama</dt>
            <dd className="font-medium">{user?.name ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Username</dt>
            <dd className="font-mono text-xs">{user?.username}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Email</dt>
            <dd>{user?.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Peran</dt>
            <dd>{user?.level ?? "—"}</dd>
          </div>
        </dl>
      </div>

      <form
        className="card space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!mismatch) change.mutate();
        }}
      >
        <h2 className="text-sm font-semibold">Ganti password</h2>
        {notice && (
          <p className="rounded-[12px] bg-emerald-500/10 p-3 text-sm text-emerald-400" role="status">
            {notice}
          </p>
        )}
        {change.error && <ErrorState message={(change.error as Error).message} />}
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted">Password lama</span>
          <input
            type="password"
            className="field"
            autoComplete="current-password"
            value={pw.old_password}
            onChange={(e) => setPw((p) => ({ ...p, old_password: e.target.value }))}
            required
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted">Password baru (min. 6 karakter)</span>
          <input
            type="password"
            className="field"
            autoComplete="new-password"
            value={pw.new_password}
            onChange={(e) => setPw((p) => ({ ...p, new_password: e.target.value }))}
            minLength={6}
            required
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted">Ulangi password baru</span>
          <input
            type="password"
            className="field"
            autoComplete="new-password"
            value={pw.confirm}
            onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
            required
          />
        </label>
        {mismatch && <p className="text-xs text-red-400">Konfirmasi password belum sama.</p>}
        <button className="pill btn-primary" disabled={change.isPending || mismatch}>
          {change.isPending ? "Menyimpan…" : "Simpan password"}
        </button>
      </form>
    </section>
  );
}
