# Project Context: panel.builtech.id (Internal Admin & Tenant Management Portal)

## Execution Mode: FULL AUTONOMOUS (NO INTERMEDIATE PAUSE)

- **Tanpa Jeda Review**: Eksekusi seluruh fase secara berurutan dari inventarisasi legacy PHP, pembangunan backend Go Fiber v2, pembangunan frontend React TypeScript, hingga verifikasi staging preview tanpa berhenti meminta konfirmasi di tengah jalan.
- **Self-Healing Verification**: Jika `go vet`, `go build`, `tsc --noEmit`, `npm run build`, atau pengecekan port gagal, perbaiki mandiri sampai exit code `0` sebelum lanjut ke langkah berikutnya.
- **Pelaporan Akhir**: Laporkan ringkasan hasil akhir beserta URL preview staging hanya setelah seluruh verifikasi sukses.

## Git Workflow

- **Source / Upstream**: Jalankan `git pull origin main` di awal pengerjaan jika remote `main` tersedia.
- **Target Working & Push Branch**: Pastikan berada di branch aktif `lazu` (`git branch --show-current`) dan lakukan `git push origin lazu` setelah build & staging preview terverifikasi.
- **Strict Restriction**: DILARANG `git push` langsung ke `main` maupun `dev`.

## Legacy PHP Discovery & Database Protection (STRICT)

- **Read-Only Legacy Source**: Perlakukan seluruh codebase Native PHP eksisting (`/home/lazuardidimas/playground/panel_builtech`) sebagai **READ-ONLY** untuk referensi seluruh modul admin, query SQL, hak akses role, form aksi, dan laporan.
- **DILARANG MENGUBAH SCHEMA DATABASE EXISTING**:
  - Jangan mengubah konfigurasi koneksi database produksi, kredensial `.env` live, atau menimpa/menghapus tabel dan kolom MariaDB yang sudah berjalan (tabel tenant/perusahaan, user, paket, invoice/pembayaran, log).
  - Gunakan database clone lokal/staging selama pengembangan. Jika Go Fiber v2 membutuhkan tabel pendukung baru (misalnya untuk `admin_audit_logs` atau `refresh_tokens`), gunakan migrasi _additive-only_ (`CREATE TABLE IF NOT EXISTS`) secara terpisah.
- **100% Parity Modul Admin**: Seluruh fungsi pengelolaan tenant, verifikasi pembayaran/aktivasi paket, manajemen kuota user & proyek, pengaturan master paket/add-on, dan manajemen akun internal admin wajib berfungsi penuh.

## Backend Architecture Rules (`/backend` — Go Fiber v2)

- **Stack**: Go 1.22+, Fiber v2 (`github.com/gofiber/fiber/v2`), `sqlx` atau GORM (MariaDB driver), JWT/HTTP-Only Cookie Auth, `bcrypt` / verifikasi hash kompatibel dengan password admin legacy.
- **Security & Admin Governance**:
  - Terapkan middleware autentikasi & otorisasi berbasis role (`superadmin`, `finance`, `support`) pada seluruh route `/api/v1/admin/*`.
  - Wajib mencatat **Audit Trail** (siapa, kapan, aksi apa, payload sebelum/sesudah) untuk setiap aksi sensitif: perubahan status tenant (suspend/aktif), perpanjangan/upgrade paket, penyesuaian kuota tambahan, dan penghapusan data.
  - Terapkan rate limiting ketat pada endpoint `/api/v1/auth/login` serta security headers (`helmet`).
- **Standard JSON Envelope**: Gunakan format respons seragam (`success`, `message`, `data`, `meta` untuk pagination, `error`).

## Frontend Architecture Rules (`/frontend` — React TypeScript)

- **Stack**: React 18+, TypeScript (`"strict": true`), Vite, Tailwind CSS, Lucide React, TanStack Query, React Router v6.
- **UI/UX Direction (Modern Admin Console — Anti-AdminLTE Slop)**:
  - Tinggalkan gaya kotak-kotak kaku AdminLTE3 lama; bangun antarmuka admin modern yang bersih, padat informasi namun lega (_high-density operational UI_), dengan sidebar navigasi terstruktur, global search/filter cepat, badge status jelas, dan modal konfirmasi untuk aksi destruktif.
  - Pertahankan identitas warna merek `builtech.id` (Slate/Navy gelap untuk struktur navigasi + aksen Amber/Oranye konstruksi untuk indikator aksi utama).
  - **Zero-Placeholder Policy**: Dilarang meninggalkan `// TODO`, tombol mati, atau data dummy hardcoded pada tabel manajemen.

## Local Staging & Port Allocation Rules (WAJIB)

1. **Cari 2 Port Kosong (`30000–40000`)**:
   - Gunakan `ss -tuln` atau Python/Bash untuk mencari **2 port kosong** di rentang `30000–40000` (1 untuk Backend Go Fiber v2 preview, 1 untuk Frontend React TS preview) yang tidak bentrok dengan service lain.
2. **Isolasi Staging**:
   - Jangan mematikan atau menimpa service PHP/production yang sedang berjalan.
   - Jalankan preview backend dan frontend dengan bind `0.0.0.0` agar dapat diakses melalui `http://10.10.10.33:<PORT_FRONTEND>`.
   - Arahkan proxy/konfigurasi API frontend preview (`VITE_API_BASE_URL` / Vite proxy) ke `http://10.10.10.33:<PORT_BACKEND>`.
3. **Verifikasi Akhir**:
   - Pastikan kedua port berstatus `LISTEN` pada `0.0.0.0`, uji endpoint `/api/v1/health` dan halaman login frontend dengan `curl`, lalu lakukan `git commit` bertahap dan `git push origin lazu`.
