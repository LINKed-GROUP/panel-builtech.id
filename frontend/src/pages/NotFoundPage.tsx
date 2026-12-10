import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n";

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="font-mono text-6xl font-bold text-brand-amber">404</p>
      <h1 className="text-xl font-bold">{t("404.title")}</h1>
      <p className="max-w-sm text-sm text-muted">{t("404.hint")}</p>
      <Link to="/login" className="pill btn-primary mt-2">
        {t("404.back")}
      </Link>
    </div>
  );
}
