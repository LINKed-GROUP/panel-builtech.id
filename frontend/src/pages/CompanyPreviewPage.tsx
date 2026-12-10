import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronRight, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { get } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { ErrorState } from "@/components/Feedback";
import { SkeletonBlock } from "@/components/Skeleton";
import { AuditTrailModal } from "@/components/company-preview/AuditTrailModal";
import { BillingHistory } from "@/components/company-preview/BillingHistory";
import { CompanyBanner } from "@/components/company-preview/CompanyBanner";
import { ProjectsSummaryPanel } from "@/components/company-preview/ProjectsSummaryPanel";
import { ProjectsTable } from "@/components/company-preview/ProjectsTable";
import { QuotaKpis } from "@/components/company-preview/QuotaKpis";
import { TenantUsersTable } from "@/components/company-preview/TenantUsersTable";
import type { PreviewData } from "@/components/company-preview/types";

export function CompanyPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const [auditOpen, setAuditOpen] = useState(false);

  const q = useQuery({
    queryKey: ["company-preview", id],
    queryFn: () => get<PreviewData>(`/admin/companies/${id}/preview`),
    enabled: Boolean(id),
  });

  const data = q.data?.data;
  const loading = q.isLoading;
  const profile = data?.company_profile;

  return (
    <section className="space-y-4">
      {/* Breadcrumb + back */}
      <nav className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-sm" aria-label="Breadcrumb">
        <ol className="flex min-w-0 flex-wrap items-center gap-1 text-muted">
          <li>
            <Link to="/admin/companies" className="hover:underline">
              {t("nav.companies")}
            </Link>
          </li>
          <li aria-hidden>
            <ChevronRight size={12} />
          </li>
          <li className="max-w-[160px] truncate text-fg sm:max-w-[240px]">{profile?.company_name ?? `#${id}`}</li>
          <li aria-hidden>
            <ChevronRight size={12} />
          </li>
          <li className="truncate text-fg">{t("preview.crumb")}</li>
        </ol>
        <div className="flex flex-wrap items-center gap-2">
          <button className="pill btn-ghost !py-1.5" onClick={() => void q.refetch()} disabled={q.isFetching} aria-label={t("preview.refresh")}>
            <RefreshCw size={14} className={q.isFetching ? "animate-spin" : ""} aria-hidden />
            {t("preview.refresh")}
          </button>
          <Link to="/admin/companies" className="pill btn-ghost !py-1.5">
            <ArrowLeft size={14} aria-hidden /> {t("preview.back")}
          </Link>
        </div>
      </nav>

      {q.error && <ErrorState message={(q.error as Error).message} />}

      {loading && (
        <div className="card space-y-3" aria-hidden>
          <SkeletonBlock className="h-16 w-16 !rounded-[16px]" />
          <SkeletonBlock className="h-5 w-1/3" />
          <SkeletonBlock className="h-3 w-2/3" />
        </div>
      )}

      {data && profile && (
        <>
          <CompanyBanner
            profile={profile}
            onExtend={() => setAuditOpen(true)}
            onQuota={() => setAuditOpen(true)}
            onAudit={() => setAuditOpen(true)}
          />

          <QuotaKpis m={data.metrics} />

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <ProjectsTable projects={data.projects} loading={loading} />
            </div>
            <div className="min-w-0 lg:col-span-4">
              <ProjectsSummaryPanel projects={data.projects} metrics={data.metrics} />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <TenantUsersTable users={data.users} loading={loading} />
            </div>
            <div className="min-w-0 lg:col-span-6">
              <BillingHistory billing={data.billing_history} addons={profile.addons} loading={loading} />
            </div>
          </div>

          <AuditTrailModal open={auditOpen} onClose={() => setAuditOpen(false)} rows={data.audit_trail} />
        </>
      )}
    </section>
  );
}