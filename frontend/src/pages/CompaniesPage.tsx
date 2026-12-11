import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Eye, SquarePen, Power, PowerOff } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { get, post, put, qs } from "@/lib/api";
import type { PageMeta } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { SearchBar } from "@/components/SearchBar";
import { Pagination } from "@/components/Pagination";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";
import { Modal } from "@/components/Modal";
import { TableActionButton, TableActionLink, TableActions } from "@/components/TableActionButton";

interface Company {
  id: number;
  company_name: string;
  domain_name: string | null;
  ip_public: string | null;
  db_name: string | null;
  package: string | null;
  package_name: string | null;
  max_ap: number | null;
  max_auditor: number | null;
  max_storage: number | null;
  add_auditor: number | null;
  add_storage: number | null;
  add_subtantive: number | null;
  add_support: number | null;
  status: number;
  created_at: string;
}

interface CompanyDetailRow {
  id: number;
  id_additional: number;
  name: string | null;
  qty: string | number;
  price: number | null;
}

export function CompaniesPage() {
  const qc = useQueryClient();
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Company | null>(null);
  const [edit, setEdit] = useState<Company | null>(null);
  const [statusTarget, setStatusTarget] = useState<Company | null>(null);
  const [form, setForm] = useState({ company_name: "", domain_name: "", ip_public: "" });

  const list = useQuery({
    queryKey: ["companies", page, search],
    queryFn: () => get<Company[]>(`/admin/companies${qs({ page, per_page: 10, search })}`),
  });

  const detail = useQuery({
    queryKey: ["company", selected?.id],
    queryFn: () => get<{ company: Company; details: CompanyDetailRow[] }>(`/admin/companies/${selected?.id}`),
    enabled: selected !== null,
  });

  const statusMut = useMutation({
    mutationFn: (v: { id: number; status: number }) => post(`/admin/companies/${v.id}/status`, { status: v.status }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["companies"] });
      void qc.invalidateQueries({ queryKey: ["company"] });
    },
  });

  const editMut = useMutation({
    mutationFn: (v: { id: number; body: Record<string, string> }) => put(`/admin/companies/${v.id}`, v.body),
    onSuccess: () => {
      setEdit(null);
      void qc.invalidateQueries({ queryKey: ["companies"] });
      void qc.invalidateQueries({ queryKey: ["company"] });
    },
  });

  const rows = list.data?.data ?? [];
  const meta: PageMeta | undefined = list.data?.meta;

  function openEdit(c: Company) {
    setEdit(c);
    setForm({ company_name: c.company_name, domain_name: c.domain_name ?? "", ip_public: c.ip_public ?? "" });
  }

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("companies.title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("companies.subtitle")}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="min-w-[200px] flex-1">
            <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder={t("companies.search")} />
          </div>
          <Link to="/admin/companies/new" className="pill btn-primary shrink-0">
            <Plus size={16} /> {t("companies.add")}
          </Link>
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
                  <th className="px-5 py-3 font-medium">{t("companies.name")}</th>
                  <th className="px-5 py-3 font-medium">{t("companies.package")}</th>
                  <th className="px-5 py-3 font-medium">{t("companies.domain")}</th>
                  <th className="px-5 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-5 py-3 font-medium text-right">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                    <td className="px-5 py-3">
                      <button className="text-left font-medium hover:underline" onClick={() => setSelected(c)}>
                        {c.company_name}
                      </button>
                      <p className="text-xs text-muted">{c.db_name ?? t("companies.noDb")}</p>
                    </td>
                    <td className="px-5 py-3">{c.package_name ?? <span className="text-muted">—</span>}</td>
                    <td className="px-5 py-3 text-muted">{c.domain_name ?? "—"}</td>
                    <td className="px-5 py-3">
                      {c.status === 1 ? <Badge tone="ok">{t("common.active")}</Badge> : <Badge tone="bad">{t("common.inactive")}</Badge>}
                    </td>
                    <td className="px-5 py-3">
                      <TableActions>
                        <TableActionLink icon={Eye} tone="preview" to={`/admin/companies/${c.id}/preview`} label={t("preview.action")} />
                        <TableActionButton icon={SquarePen} tone="edit" onClick={() => openEdit(c)} label={t("common.edit")} />
                        <TableActionButton
                          icon={c.status === 1 ? PowerOff : Power}
                          tone={c.status === 1 ? "danger" : "approve"}
                          onClick={() => setStatusTarget(c)}
                          label={c.status === 1 ? t("companies.deactivate") : t("companies.activate")}
                        />
                      </TableActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState title="Belum ada perusahaan" hint="Data muncul setelah tenant terdaftar." />}
          <div className="px-5 pb-4">
            <Pagination meta={meta} onPage={setPage} />
          </div>
        </div>
      )}

      {/* Detail drawer */}
      <Modal open={selected !== null} title={selected?.company_name ?? ""} onClose={() => setSelected(null)} width="max-w-2xl">
        {detail.isLoading && <Spinner />}
        {detail.data && (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-muted">{t("companies.detail")}</dt><dd className="font-medium">{detail.data.data.company.package_name ?? "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t("companies.maxAp")}</dt><dd className="font-medium">{detail.data.data.company.max_ap ?? "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t("companies.domain")}</dt><dd className="font-medium">{detail.data.data.company.domain_name ?? "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t("companies.ipPublic")}</dt><dd className="font-medium">{detail.data.data.company.ip_public ?? "—"}</dd></div>
            </dl>
            <div>
              <h3 className="mb-2 text-sm font-semibold">{t("companies.addons")}</h3>
              {detail.data.data.details.length === 0 ? (
                <p className="text-sm text-muted">{t("companies.noAddons")}</p>
              ) : (
                <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {detail.data.data.details.map((row) => (
                    <li key={row.id} className="flex items-center justify-between py-2 text-sm">
                      <span>{row.name ?? `Add-on #${row.id_additional}`}</span>
                      <span className="tabular-nums text-muted">×{row.qty}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Status change confirmation (activate / deactivate) */}
      <Modal
        open={statusTarget !== null}
        title={statusTarget?.status === 1 ? t("companies.deactivate") : t("companies.activate")}
        onClose={() => setStatusTarget(null)}
        footer={
          <>
            <button className="pill btn-ghost" onClick={() => setStatusTarget(null)}>
              {t("common.cancel")}
            </button>
            <button
              className={`pill ${statusTarget?.status === 1 ? "btn-danger" : "btn-primary"}`}
              disabled={statusMut.isPending}
              onClick={() => {
                if (!statusTarget) return;
                statusMut.mutate(
                  { id: statusTarget.id, status: statusTarget.status === 1 ? 0 : 1 },
                  { onSuccess: () => setStatusTarget(null) },
                );
              }}
            >
              {statusMut.isPending ? t("common.saving") : t("common.save")}
            </button>
          </>
        }
      >
        <p className="text-sm">
          {statusTarget?.status === 1
            ? `${statusTarget.company_name} ${t("common.inactive")}?`
            : `${statusTarget?.company_name ?? ""} ${t("common.active")}?`}
        </p>
        {statusMut.error && <ErrorState message={(statusMut.error as Error).message} />}
      </Modal>

      {/* Edit modal */}
      <Modal
        open={edit !== null}
        title={t("companies.editTitle")}
        onClose={() => setEdit(null)}
        footer={
          <>
            <button className="pill btn-ghost" onClick={() => setEdit(null)}>
              {t("common.cancel")}
            </button>
            <button
              className="pill btn-primary"
              disabled={editMut.isPending}
              onClick={() =>
                edit &&
                editMut.mutate({
                  id: edit.id,
                  body: {
                    company_name: form.company_name,
                    domain_name: form.domain_name,
                    ip_public: form.ip_public,
                  },
                })
              }
            >
              {editMut.isPending ? t("common.saving") : t("common.save")}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {editMut.error && <ErrorState message={(editMut.error as Error).message} />}
          {(
            [
              ["company_name", "Nama perusahaan"],
              ["domain_name", "Domain"],
              ["ip_public", "IP publik"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
              <input
                className="field"
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            </label>
          ))}
        </div>
      </Modal>
    </section>
  );
}
