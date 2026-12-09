import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, Check, Moon, ShieldCheck, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { get } from "@/lib/api";
import { useTheme } from "@/lib/theme";

interface PublicPackage {
  id: number;
  name: string;
  max_ap: number | null;
  max_auditor: number | null;
  max_storage: number | null;
  price: number;
}

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function LandingPage() {
  const { theme, toggle } = useTheme();
  const packages = useQuery({ queryKey: ["public-packages"], queryFn: () => get<PublicPackage[]>("/packages") });
  const rows = packages.data?.data ?? [];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b backdrop-blur-md" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 80%, transparent)" }}>
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-3 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck className="text-brand-amber" size={22} />
            <span className="font-bold tracking-tight">Builtech</span>
          </Link>
          <nav className="flex items-center gap-2">
            <a href="#paket" className="pill btn-ghost hidden sm:inline-flex">
              Paket
            </a>
            <button className="pill btn-ghost !p-2.5" onClick={toggle} aria-label="Ubah tema">
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link to="/login" className="pill btn-primary">
              Masuk <ArrowRight size={16} />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-[1280px] px-4 py-16 md:px-8 md:py-24">
          <p className="mb-4 inline-flex items-center gap-2 rounded-pill border px-4 py-1 text-xs text-muted" style={{ borderColor: "var(--border)" }}>
            <span className="h-1.5 w-1.5 rounded-full bg-brand-amber" aria-hidden /> Konsol administrasi konstruksi
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Kelola tenant, langganan, dan dukungan pelanggan dalam satu panel.
          </h1>
          <p className="mt-5 max-w-2xl text-base text-muted md:text-lg">
            Builtech menyatukan pengelolaan perusahaan konstruksi, verifikasi pembayaran, kuota pengguna,
            dan tiket dukungan. Dirancang untuk tim operasional yang butuh kejelasan, bukan menu berlapis.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login" className="pill btn-primary">
              Buka panel <ArrowRight size={16} />
            </Link>
            <a href="#paket" className="pill btn-ghost">
              Lihat paket
            </a>
          </div>
        </section>

        <section id="paket" className="mx-auto max-w-[1280px] px-4 pb-20 md:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Paket langganan</h2>
              <p className="mt-1 text-sm text-muted">Kuota mengikuti kebutuhan proyek dan tim audit Anda.</p>
            </div>
          </div>

          {packages.isLoading && <p className="text-sm text-muted">Memuat paket…</p>}
          {packages.error && <p className="text-sm text-red-400">Paket tidak dapat dimuat saat ini.</p>}

          <div className="grid gap-4 md:grid-cols-3">
            {rows.map((p, i) => (
              <article
                key={p.id}
                className={`card animate-rise flex flex-col ${i === 1 ? "ring-2 ring-brand-amber" : ""}`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  {i === 1 && <span className="badge bg-brand-amber/15 text-brand-amber">Populer</span>}
                </div>
                <p className="text-3xl font-bold tabular-nums">
                  {rupiah.format(p.price)}
                  <span className="text-sm font-normal text-muted"> /bulan</span>
                </p>
                <ul className="my-6 space-y-2 text-sm text-muted">
                  {[
                    `${p.max_ap || "Tak terbatas"} aplikasi proyek (AP)`,
                    `${p.max_auditor || "Tak terbatas"} akun auditor`,
                    `${p.max_storage || "Tak terbatas"} GB penyimpanan`,
                    "Dukungan tiket prioritas",
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <Check size={14} className="shrink-0 text-brand-amber" aria-hidden /> {line}
                    </li>
                  ))}
                </ul>
                <Link to="/login" className="pill btn-ghost mt-auto justify-center">
                  Kelola di panel
                </Link>
              </article>
            ))}
          </div>
          {!packages.isLoading && rows.length === 0 && (
            <div className="card flex items-center gap-3 text-sm text-muted">
              <Building2 size={18} /> Belum ada paket aktif.
            </div>
          )}
        </section>
      </main>

      <footer className="border-t py-8 text-center text-xs text-muted" style={{ borderColor: "var(--border)" }}>
        © {new Date().getFullYear()} PT. Lentera Inovasi Niaga Karya · Builtech
      </footer>
    </div>
  );
}
