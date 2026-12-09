import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="font-mono text-6xl font-bold text-brand-amber">404</p>
      <h1 className="text-xl font-bold">Halaman tidak ditemukan</h1>
      <p className="max-w-sm text-sm text-muted">Tautan mungkin salah atau halaman sudah dipindahkan.</p>
      <Link to="/login" className="pill btn-primary mt-2">
        Kembali ke halaman masuk
      </Link>
    </div>
  );
}
