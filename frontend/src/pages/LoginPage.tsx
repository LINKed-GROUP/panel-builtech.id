import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { ErrorState } from "@/components/Feedback";

export function LoginPage() {
  const { login } = useAuth();
  const { theme, toggle } = useTheme();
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
      setError(err instanceof Error ? err.message : "Gagal masuk.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(600px 300px at 20% 10%, rgba(16,113,165,.35), transparent), radial-gradient(500px 260px at 85% 80%, rgba(255,223,0,.12), transparent)",
        }}
        aria-hidden
      />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-brand-navy">
            <ShieldCheck className="text-brand-amber" size={28} />
          </span>
        </div>
        <form className="card animate-rise" onSubmit={onSubmit}>
          <h1 className="text-2xl font-bold tracking-tight">Masuk ke Panel</h1>
          <p className="mb-6 mt-1 text-sm text-muted">
            Konsol administrasi tenant, langganan, dan dukungan Builtech.
          </p>

          {error && (
            <div className="mb-4">
              <ErrorState message={error} />
            </div>
          )}

          <label className="mb-1 block text-xs font-medium text-muted" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className="field mb-4"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label className="mb-1 block text-xs font-medium text-muted" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="field mb-6"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="pill btn-primary w-full justify-center" disabled={busy}>
            {busy ? "Memproses…" : "Masuk"}
          </button>

          <div className="mt-4 text-center">
            <button type="button" className="text-xs text-muted underline-offset-4 hover:underline" onClick={toggle}>
              {theme === "dark" ? "Gunakan tema terang" : "Gunakan tema gelap"}
            </button>
          </div>
        </form>
        <p className="mt-6 text-center text-[11px] text-muted">
          © {new Date().getFullYear()} PT. Lentera Inovasi Niaga Karya
        </p>
      </div>
    </div>
  );
}
