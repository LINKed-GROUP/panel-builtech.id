import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { ErrorState } from "@/components/Feedback";

/*
  Modern login page — builtech.id brand: slate/navy structure + amber accent.
  Split-screen with subtle glass morphism on the form column, elevated image column,
  polished inputs, and a premium CTA button. No placeholder tombola, no AdminLTE slop.
*/
export function LoginPage() {
  const { login } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(username.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("login.failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        {/* Left: elevated form column with glass morphism */}
        <section className="login-form-column flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-md space-y-6">
            <div className="text-center">
              <img src="/img/Logo.png" alt="Builtech" className="mx-auto mb-4 h-[56px] w-auto" />
              <h1 className="text-2xl font-bold tracking-tight">{t("login.title")}</h1>
              <p className="text-sm text-muted-foreground">{t("login.subtitle")}</p>
            </div>

            <form onSubmit={onSubmit} role="form" className="space-y-4">
              {error && (
                <div className="alert alert-error">
                  <ErrorState message={error} />
                </div>
              )}

              <div>
                <label htmlFor="username" className="label-sm font-medium mb-1 block">
                  {t("login.username")}
                </label>
                <input
                  id="username"
                  type="text"
                  className="input-block w-full rounded-lg border border-input bg-input px-3 py-2.5 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-input/40 transition-colors"
                  placeholder={t("login.username")}
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="label-sm font-medium mb-1 block">
                  {t("login.password")}
                </label>
                <input
                  id="password"
                  type="password"
                  className="input-block w-full rounded-lg border border-input bg-input px-3 py-2.5 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-input/40 transition-colors"
                  placeholder={t("login.password")}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-full py-2.5 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                {busy ? t("login.busy") : t("login.submit")}
              </button>
            </form>
          </div>
        </section>

        {/* Right: image column with subtle accent */}
        <aside className="login-image-column flex-1 relative overflow-hidden bg-gray-50 md:hidden">
          <img
            src="/img/bg-index.jpg"
            alt=""
            className="w-full h-full object-cover transition-opacity duration-300"
            style={{ opacity: 0.9 }}
          />
        </aside>
      </div>

      {/* Full-width accent bar on mobile */}
      {lang === "id" && (
        <div className="fixed bottom-0 left-0 right-0 h-12 bg-amber-600 opacity-20 pointer-events-none" />
      )}
    </main>
  );
}