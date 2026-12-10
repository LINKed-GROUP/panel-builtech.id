# Design System & Component Specification: Floating Glassmorphic Sidebar

Dokumen ini merupakan patokan desain (*design guideline*) dan spesifikasi teknis untuk komponen navigasi samping (*sidebar*) bergaya *Floating Glassmorphism* dengan tema gelap (*Dark Mode*).

---

## 1. Filosofi & Karakteristik Utama

Desain navigasi ini mengusung konsep modern, ringan, dan berlapis (*layered depth*) yang bertumpu pada tiga pilar visual utama:

1. **Mengambang (*Floating Container*):** Sidebar tidak menempel langsung pada tepi *viewport*, melainkan memiliki jarak (*margin*) di semua sisi. Hal ini menciptakan kesan ringan, terpisah dari kanvas utama, dan modern.
2. **Menu Aktif Berkaca (*Glassmorphic Active State*):** Item menu yang sedang dipilih menggunakan efek kaca buram (*frosted glass*) yang lebih terang dibandingkan latar belakang kontainer, dilengkapi dengan garis tepi (*border*) tipis untuk memberikan penegasan hierarki visual.
3. **Kartu Aksi di Bagian Bawah (*Bottom Call-to-Action Card*):** Area kosong di bagian bawah dimanfaatkan sebagai ruang promosi atau ajakan peningkatan layanan (*upgrade*) dengan warna gradasi hangat yang kontras terhadap tema gelap.

---

## 2. Anatomi & Struktur Tata Letak (*Layout*)

Kontainer navigasi dibagi menjadi tiga bagian vertikal menggunakan tata letak Flexbox (`flex-direction: column`):

* **Top Section (Brand Header):** Berisi ikon logo aplikasi dengan sudut membulat (*squircle*) dan nama merek (*brand name*).
* **Middle Section (Navigation List):** Daftar tautan navigasi utama yang tersusun secara vertikal. Bagian ini mengambil ruang fleksibel (`flex-grow: 1`).
* **Bottom Section (Promo / CTA Card):** Kartu ajakan bertindak (*Call to Action*) yang selalu menempel di bagian bawah kontainer.

---

## 3. Spesifikasi Visual & Design Tokens

### A. Dimensi & Jarak (*Spacing & Sizing*)
* **Lebar Sidebar (`width`):** `270px` (Default desktop).
* **Jarak dari Tepi Layar (`margin`):** `16px` hingga `20px` (Atas, Bawah, Kiri).
* **Tinggi Kontainer (`height`):** `calc(100vh - 32px)` atau `calc(100vh - 40px)`.
* **Padding Internal Kontainer:** `24px 16px` (Atas/Bawah `24px`, Kiri/Kanan `16px`).
* **Radius Sudut Kontainer (`border-radius`):** `24px`.
* **Radius Sudut Item Menu & Kartu CTA (`border-radius`):** `14px` – `16px`.

### B. Palet Warna (*Color Palette*)
* **Latar Belakang Kanvas Utama:** `#0D0E12` (Dark Obsidian) dengan aksen *ambient glow* oranye/cokelat lembut di sudut kiri atas (`radial-gradient`).
* **Latar Belakang Sidebar:** `rgba(255, 255, 255, 0.04)` dipadukan dengan efek buram latar belakang (`backdrop-filter: blur(20px)`).
* **Border Sidebar:** `1px solid rgba(255, 255, 255, 0.08)`.
* **Menu Aktif (Glass Surface):**
  * Background: `rgba(255, 255, 255, 0.12)`
  * Border: `1px solid rgba(255, 255, 255, 0.15)`
  * Teks & Ikon: `#FFFFFF` (Font Weight: `600` / Semi-Bold)
* **Menu Tidak Aktif (Default & Hover):**
  * Teks & Ikon Default: `#9CA3AF` (Font Weight: `400` / Regular)
  * Background Hover: `rgba(255, 255, 255, 0.05)`
  * Teks & Ikon Hover: `#E5E7EB`
* **Kartu CTA & Logo Brand (Warm Gradient):**
  * Gradient: `linear-gradient(135deg, #F6A566 0%, #E06B6B 100%)`
  * Teks Judul Kartu: `#141416` (Bold)
  * Teks Subjudul Kartu: `rgba(20, 20, 22, 0.75)` (Medium)

### C. Tipografi (*Typography*)
* **Font Family:** `Inter`, `Plus Jakarta Sans`, atau sans-serif modern serupa.
* **Brand Name:** `18px`, Bold (`700`), `#FFFFFF`.
* **Item Menu:** `14px`, Semi-Bold (`600`) untuk aktif, Regular (`400`) untuk non-aktif.
* **Judul Kartu CTA:** `14px`, Bold (`700`).
* **Deskripsi Kartu CTA:** `12px`, Regular (`400`).

---

## 4. Referensi Implementasi Kode (HTML & Tailwind CSS)

Gunakan potongan kode berikut sebagai standar implementasi komponen menggunakan Tailwind CSS:

```html
<!-- Wrapper Utama dengan Background Gelap & Ambient Glow -->
<div class="min-h-screen bg-[#0D0E12] p-4 flex relative overflow-hidden font-sans">
  
  <!-- Efek Cahaya Hangat di Latar Belakang (Ambient Glow) -->
  <div class="absolute -top-20 -left-20 w-96 h-96 bg-orange-500/20 rounded-full blur-[120px] pointer-events-none"></div>

  <!-- Floating Glassmorphic Sidebar -->
  <aside class="w-[270px] h-[calc(100vh-2rem)] rounded-[24px] bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] p-4 flex flex-col justify-between relative z-10 shadow-2xl">
    
    <!-- Bagian Atas: Brand & Navigasi -->
    <div>
      <!-- Brand Header -->
      <div class="flex items-center gap-3 px-2 pt-2 pb-8">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F6A566] to-[#E06B6B] shadow-lg shadow-orange-500/20"></div>
        <span class="text-white font-bold text-lg tracking-tight">Nova</span>
      </div>

      <!-- Daftar Menu Navigasi -->
      <nav class="space-y-1.5">
        <!-- Item Aktif (Berkaca) -->
        <a href="#" class="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-white/[0.12] border border-white/[0.15] text-white font-semibold text-sm shadow-sm transition-all">
          <!-- Ikon Home -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span>Dashboard</span>
        </a>

        <!-- Item Tidak Aktif -->
        <a href="#" class="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-gray-400 hover:text-gray-200 hover:bg-white/[0.05] font-normal text-sm transition-all">
          <!-- Ikon Analytics -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span>Analytics</span>
        </a>

        <a href="#" class="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-gray-400 hover:text-gray-200 hover:bg-white/[0.05] font-normal text-sm transition-all">
          <!-- Ikon Folder -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span>Proyek</span>
        </a>

        <a href="#" class="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-gray-400 hover:text-gray-200 hover:bg-white/[0.05] font-normal text-sm transition-all">
          <!-- Ikon Tim -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <span>Tim</span>
        </a>

        <a href="#" class="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-gray-400 hover:text-gray-200 hover:bg-white/[0.05] font-normal text-sm transition-all">
          <!-- Ikon Pesan -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <span>Pesan</span>
        </a>
      </nav>
    </div>

    <!-- Bagian Bawah: Kartu Promo / Upgrade -->
    <div class="p-4 rounded-2xl bg-gradient-to-br from-[#F6A566] to-[#E06B6B] text-[#141416] cursor-pointer hover:brightness-105 transition-all shadow-lg">
      <h4 class="font-bold text-sm mb-1">Upgrade ke Pro</h4>
      <p class="text-xs font-medium text-[#141416]/80 leading-relaxed">
        Buka semua fitur premium.
      </p>
    </div>

  </aside>

</div>
```

---

## 5. Panduan Responsivitas & Aksesibilitas

1. **Tampilan Mobile / Tablet (`< 768px`):**
   * Kontainer sidebar disembunyikan secara default (`-translate-x-full`) dan diubah menjadi *off-canvas drawer* yang muncul ketika tombol hamburger di *top bar* ditekan.
   * Tambahkan *backdrop overlay* gelap (`bg-black/60 backdrop-blur-sm`) di belakang sidebar saat terbuka pada perangkat mobile.
2. **Kontras & Keterbacaan:**
   * Pastikan efek `backdrop-filter: blur()` memiliki *fallback* warna solid semi-transparan (`rgba(24, 25, 32, 0.85)`) untuk peramban (*browser*) yang tidak mendukung efek blur secara penuh.
   * Pastikan kartu CTA memiliki kontras teks gelap (`#141416`) di atas gradasi cerah untuk memenuhi standar keterbacaan WCAG AA.