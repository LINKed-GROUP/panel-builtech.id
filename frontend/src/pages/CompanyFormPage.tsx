import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { get, post } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { ErrorState, Spinner, SuccessState } from "@/components/Feedback";

/*
  Rewrite of the legacy views/pages/add_kaplist.php: one form that provisions a
  tenant database, the dm_Company row, its add-on quota rows and the direksi
  account. Field names mirror the PHP POST payload.
*/
interface Package {
  id: number;
  name: string | null;
  max_ap: number | null;
  max_auditor: number | null;
  max_storage: number | null;
}

interface Additional {
  id: number;
  name: string | null;
}

interface Row {
  key: number;
  id_additional: number;
  qty: number;
}

const USERNAME_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789_";
const PASSWORD_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_";

function generate(chars: string, length = 8) {
  let out = "";
  const buf = new Uint32Array(length);
  crypto.getRandomValues(buf);
  for (let i = 0; i < length; i++) out += chars[(buf[i] ?? 0) % chars.length];
  return out;
}

export function CompanyFormPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [companyName, setCompanyName] = useState("");
  const [packageId, setPackageId] = useState("");
  const [direksiName, setDireksiName] = useState("");
  const [username, setUsername] = useState(() => generate(USERNAME_CHARS));
  const [password, setPassword] = useState(() => generate(PASSWORD_CHARS));
  const [database, setDatabase] = useState("");
  const [rows, setRows] = useState<Row[]>([{ key: 1, id_additional: 0, qty: 0 }]);
  const [nextKey, setNextKey] = useState(2);

  const packages = useQuery({
    queryKey: ["packages"],
    queryFn: () => get<Package[]>("/admin/packages"),
  });
  const additionals = useQuery({
    queryKey: ["packages-additional"],
    queryFn: () => get<Additional[]>("/admin/packages-additional"),
  });

  const selectedPackage = useMemo(
    () => packages.data?.data.find((p) => String(p.id) === packageId) ?? null,
    [packages.data, packageId],
  );

  const totalQty = rows.reduce((sum, r) => sum + (Number.isFinite(r.qty) ? r.qty : 0), 0);

  const create = useMutation({
    mutationFn: () =>
      post("/admin/companies", {
        company_name: companyName.trim(),
        package: packageId,
        database: database.trim(),
        direksi_name: direksiName.trim(),
        real_username: username.trim(),
        real_password: password,
        additional: rows.map((r) => r.id_additional),
        qty: rows.map((r) => r.qty),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["companies"] });
      setTimeout(() => navigate("/admin/companies"), 900);
    },
  });

  function updateRow(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/admin/companies" className="mb-2 inline-flex items-center gap-1 text-xs text-muted hover:underline">
            <ArrowLeft size={14} /> {t("companies.title")}
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{t("companyForm.title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("companyForm.subtitle")}</p>
        </div>
      </header>

      <form
        className="card space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate();
        }}
      >
        {create.error && <ErrorState message={(create.error as Error).message} />}
        {create.isSuccess && <SuccessState message={t("companyForm.success")} />}

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.companyName")}</span>
          <input className="field" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
        </label>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.package")}</span>
            <select className="field" value={packageId} onChange={(e) => setPackageId(e.target.value)} required>
              <option value="">{t("companyForm.choose")}</option>
              {(packages.data?.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name ?? `#${p.id}`}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.maxDireksi")}</span>
            <input className="field" readOnly value={selectedPackage?.max_ap ?? ""} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.maxUser")}</span>
            <input className="field" readOnly value={selectedPackage?.max_auditor ?? ""} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.maxStorage")}</span>
            <input className="field" readOnly value={selectedPackage?.max_storage ?? ""} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.direksiName")}</span>
            <input className="field" value={direksiName} onChange={(e) => setDireksiName(e.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.username")}</span>
            <div className="flex gap-2">
              <input className="field" value={username} onChange={(e) => setUsername(e.target.value)} required />
              <button
                type="button"
                className="pill btn-ghost shrink-0"
                onClick={() => setUsername(generate(USERNAME_CHARS))}
                title={t("companyForm.regenerate")}
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.password")}</span>
            <div className="flex gap-2">
              <input className="field" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button
                type="button"
                className="pill btn-ghost shrink-0"
                onClick={() => setPassword(generate(PASSWORD_CHARS))}
                title={t("companyForm.regenerate")}
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("companyForm.database")}</span>
            <input
              className="field font-mono"
              value={database}
              onChange={(e) => setDatabase(e.target.value)}
              pattern="[A-Za-z0-9_]+"
              title={t("companyForm.databaseHint")}
              required
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                <th className="py-2 font-medium">{t("companyForm.additional")}</th>
                <th className="py-2 font-medium">{t("companyForm.qty")}</th>
                <th className="py-2 font-medium text-right">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2 pr-3">
                    <select
                      className="field"
                      value={row.id_additional}
                      onChange={(e) => updateRow(row.key, { id_additional: Number(e.target.value) })}
                    >
                      <option value={0}>{t("companyForm.selectOne")}</option>
                      {(additionals.data?.data ?? []).map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name ?? `#${a.id}`}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min={0}
                      className="field"
                      value={row.qty}
                      onChange={(e) => updateRow(row.key, { qty: Number(e.target.value) })}
                    />
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      className="pill btn-ghost !py-1.5"
                      disabled={rows.length === 1}
                      onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))}
                      aria-label={t("common.delete")}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th className="py-2 text-right font-semibold">{t("companyForm.totalQty")}</th>
                <th className="py-2 text-right tabular-nums">{totalQty}</th>
                <th />
              </tr>
            </tfoot>
          </table>
        </div>

        <button
          type="button"
          className="pill btn-ghost w-full justify-center"
          onClick={() => {
            setRows((rs) => [...rs, { key: nextKey, id_additional: 0, qty: 0 }]);
            setNextKey((k) => k + 1);
          }}
        >
          <Plus size={14} /> {t("companyForm.insertRow")}
        </button>

        <div className="flex justify-end gap-2 border-t pt-4" style={{ borderColor: "var(--border)" }}>
          <Link to="/admin/companies" className="pill btn-ghost">
            {t("common.cancel")}
          </Link>
          <button type="submit" className="pill btn-primary" disabled={create.isPending}>
            {create.isPending ? t("companyForm.submitting") : t("companyForm.submit")}
          </button>
        </div>
      </form>

      {(packages.isLoading || additionals.isLoading) && <Spinner />}
    </section>
  );
}
