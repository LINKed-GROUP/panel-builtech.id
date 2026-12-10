import { Database, Globe, Mail, Phone, ShieldCheck, ShieldAlert, ShieldX, ShieldQuestion, CalendarClock, MapPin } from "lucide-react";
import { Badge } from "@/components/Feedback";
import { useI18n } from "@/lib/i18n";
import { dateID, initials, rupiah, type PreviewProfile } from "./types";

const SUB_TONE = {
  active: "ok",
  expiring: "warn",
  expired: "bad",
  suspended: "bad",
  unrecorded: "info",
} as const;

const SUB_ICON = {
  active: ShieldCheck,
  expiring: ShieldAlert,
  expired: ShieldX,
  suspended: ShieldX,
  unrecorded: ShieldQuestion,
} as const;

export function CompanyBanner({
  profile,
  onExtend,
  onQuota,
  onAudit,
}: {
  profile: PreviewProfile;
  onExtend: () => void;
  onQuota: () => void;
  onAudit: () => void;
}) {
  const { t } = useI18n();
  const SubIcon = SUB_ICON[profile.subscription_status];
  const subLabel = t(`preview.sub.${profile.subscription_status}`);
  return (
    <section className="card">
      <div className="flex flex-wrap items-start gap-5">
        <span
          className="grid h-16 w-16 shrink-0 place-items-center rounded-[16px] bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-xl font-bold text-[var(--accent)]"
          aria-hidden
        >
          {initials(profile.company_name) || "?"}
        </span>

        <div className="min-w-0 flex-1 basis-[260px]">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight">{profile.company_name}</h2>
            <Badge tone={SUB_TONE[profile.subscription_status]}>
              <span className="inline-flex items-center gap-1">
                <SubIcon size={12} aria-hidden /> {subLabel}
              </span>
            </Badge>
            {profile.package_name && <Badge tone="info">{profile.package_name}</Badge>}
            {profile.addons.map((a) => (
              <Badge key={a.id} tone="warn">
                +{a.qty} {a.name}
              </Badge>
            ))}
          </div>

          <dl className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]">
            <div className="flex min-w-0 items-center gap-2">
              <dt className="shrink-0 text-xs text-muted">{t("preview.tenantCode")}</dt>
              <dd className="min-w-0 flex-1 truncate font-medium" title={profile.tenant_code || "—"}>
                <Database size={12} className="mr-1 inline text-muted" aria-hidden /> {profile.tenant_code || "—"}
              </dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <dt className="text-xs text-muted">{t("preview.pic")}</dt>
              <dd className="font-medium">{profile.pic.name ?? "—"}</dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <dt className="text-xs text-muted">{t("preview.position")}</dt>
              <dd className="font-medium">{profile.pic.position ?? "—"}</dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <dt className="sr-only">{t("preview.email")}</dt>
              <dd className="inline-flex min-w-0 items-center gap-1 truncate text-muted">
                <Mail size={12} aria-hidden /> {profile.pic.email ?? profile.company_email ?? "—"}
              </dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <dt className="sr-only">{t("preview.phone")}</dt>
              <dd className="inline-flex min-w-0 items-center gap-1 truncate text-muted">
                <Phone size={12} aria-hidden /> {profile.pic.phone ?? profile.company_phone ?? "—"}
              </dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <dt className="sr-only">{t("preview.domain")}</dt>
              <dd className="inline-flex min-w-0 items-center gap-1 truncate text-muted">
                <Globe size={12} aria-hidden /> {profile.domain || "—"}
              </dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <dt className="text-xs text-muted">{t("preview.activeUntil")}</dt>
              <dd className="inline-flex min-w-0 items-center gap-1 font-medium tabular-nums">
                <CalendarClock size={12} className="text-muted" aria-hidden /> {dateID(profile.expires_at)}
              </dd>
            </div>
            <div className="flex min-w-0 items-center gap-2 sm:col-span-2">
              <dt className="sr-only">{t("preview.address")}</dt>
              <dd className="inline-flex min-w-0 items-center gap-1 truncate text-muted">
                <MapPin size={12} aria-hidden /> {profile.company_address || "—"}
              </dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <dt className="text-xs text-muted">{t("preview.planValue")}</dt>
              <dd className="font-medium tabular-nums">{rupiah(profile.package_price)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-col">
          <button className="pill btn-primary justify-center" onClick={onExtend}>
            {t("preview.extend")}
          </button>
          <button className="pill btn-ghost justify-center" onClick={onQuota}>
            {t("preview.adjustQuota")}
          </button>
          <button className="pill btn-ghost justify-center" onClick={onAudit}>
            {t("preview.auditLog")}
          </button>
        </div>
      </div>
    </section>
  );
}