import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { ErrorState } from "@/components/Feedback";

/*
  Mirrors the legacy login (panel_builtech/index.php + assets/css/style-login.css):
  split screen, centred form on a light panel (max 400px), full-bleed image on
  the right, "Welcome Back" heading under the logo, navy #0c1e62 primary button.
  The panel keeps its light surface in both themes, as in the original.
*/
export function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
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
    <main className="login-split min-h-screen">
      <section className="login-form-column">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 text-center">
            <img src="/img/Logo.png" alt="Builtech" className="mx-auto mb-6 h-[60px] w-auto" />
            <h1 className="text-2xl font-bold text-[#373737]">{t("login.title")}</h1>
          </div>

          <form onSubmit={onSubmit} role="form">
            {error && (
              <div className="mb-5">
                <ErrorState message={error} />
              </div>
            )}

            <div className="login-group">
              <label htmlFor="username">{t("login.username")}</label>
              <input
                id="username"
                className="login-input"
                placeholder={t("login.username")}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="login-group">
              <label htmlFor="password">{t("login.password")}</label>
              <input
                id="password"
                type="password"
                className="login-input"
                placeholder={t("login.password")}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="login-btn" disabled={busy}>
              {busy ? t("login.busy") : t("login.submit")}
            </button>
          </form>
        </div>
      </section>

      <aside className="login-image-column" aria-hidden>
        <img src="/img/bg-index.jpg" alt="" />
      </aside>
    </main>
  );
}
