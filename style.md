# style.md: Design Tokens, Komponen & Panduan Gaya Re-Kick

Dokumen ini menerjemahkan arah desain di `design.md` menjadi token CSS/Tailwind, aturan komponen, dan panduan gaya bahasa (copywriting) yang siap langsung dipakai di kode.

---

## 1. CSS Custom Properties (Design Tokens)

```css
:root {
  /* Permukaan & Latar (Light-First Workshop Canvas) */
  --bg-canvas: #F6F4EF;
  --bg-surface: #FFFFFF;
  --bg-subtle: #EDE9E1;

  /* Teks & Tinta */
  --ink-primary: #141413;
  --ink-secondary: #44403C;
  --ink-muted: #57534E;
  --ink-on-accent: #FFFFFF;

  /* Garis & Pemisah */
  --border-default: #E5E0D8;
  --border-strong: #D1C9BC;
  --border-ticket: #C7BEB0; /* untuk garis putus-putus perforasi */

  /* Aksen Utama (1 Deliberate Accent) */
  --accent-primary: #D94F2B;
  --accent-hover: #BF3E1D;
  --accent-soft: #FDF1ED;

  /* Status Semantik (Wajib kontras >= 4.5:1) */
  --status-received-bg: #F1F5F9;
  --status-received-ink: #334155;

  --status-cleaning-bg: #EFF6FF;
  --status-cleaning-ink: #1D4ED8;

  --status-drying-bg: #FFFBEB;
  --status-drying-ink: #B45309;

  --status-ready-bg: #F0FDF4;
  --status-ready-ink: #15803D;

  --status-alert-bg: #FEF2F2;
  --status-alert-ink: #B91C1C;

  /* Radius Scale (Terbatas & Konsisten, Anti Pill-Everywhere) */
  --radius-sm: 6px;   /* badge status, input kecil, tag */
  --radius-md: 10px;  /* tombol, input form, baris menu */
  --radius-lg: 14px;  /* kartu tiket order, modal, panel */

  /* Elevasi (Sebagian besar flat, shadow hanya untuk yang melayang) */
  --shadow-none: none;
  --shadow-card: 0 1px 2px rgba(20, 20, 19, 0.05);
  --shadow-overlay: 0 12px 28px rgba(20, 20, 19, 0.12);

  /* Tipografi */
  --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}
```

---

## 2. Skala Tipografi & Penggunaan

| Peran | Ukuran (Mobile / Desktop) | Bobot | Line Height | Font | Catatan |
|---|---|---|---|---|---|
| Display Landing (H1) | `32px` / `48px` | `700` | `1.12` | Sans | Tracking `-0.025em`, tegas tanpa eyebrow pill |
| Page Title (App H1) | `22px` / `26px` | `700` | `1.25` | Sans | Judul halaman operasional |
| Section Heading (H2) | `18px` / `20px` | `600` | `1.3` | Sans | Judul blok form atau bagian kas |
| Body Primary | `15px` / `15px` | `400` | `1.55` | Sans | Mudah dibaca di layar HP |
| Label & Meta | `13px` / `13px` | `500` | `1.4` | Sans | Label input, info kecil |
| Order Code / Nominal | `14px` / `15px` | `600` | `1.3` | Mono | Wajib `font-variant-numeric: tabular-nums` |
| Big KPI Number | `24px` / `28px` | `700` | `1.15` | Mono | Total kas masuk / sisa tagihan |

---

## 3. Skala Spasi & Grid

- **Base unit:** `4px`.
- **Padding kartu tiket:** `16px` di mobile, `20px` di desktop.
- **Jarak antar elemen form:** `16px`.
- **Jarak antar seksi di landing page:** bervariasi sesuai hierarki (`56px` untuk seksi terkait, `96px` untuk pergantian bab cerita).
- **Container maksimal:**
  - Aplikasi operasional: `1120px` (nyaman di laptop kasir dan tablet).
  - Halaman tracking publik: `480px` (proporsi pas seperti struk/tiket di HP).
  - Landing page: `1140px`.

---

## 4. Spesifikasi Komponen Kunci

### A. Tombol (Buttons)
Semua tombol wajib punya `min-height: 44px`, `border-radius: var(--radius-md)`, `cursor: pointer`, dan transisi warna `150ms ease`.
- **Primary Button:** Latar `--accent-primary`, teks `#FFFFFF`, bobot `600`. Hanya 1 tombol primary per tampilan agar fokus jelas (contoh: "Simpan & Kirim Nota WA", "Buat Order Baru").
- **Secondary Button:** Latar `--bg-surface`, border `1px solid var(--border-strong)`, teks `--ink-primary`. Dipakai untuk aksi pendukung (contoh: "Cetak Struk", "Filter").
- **WhatsApp Action Button:** Latar `#15803D` (atau outline hijau gelap `#15803D` di atas `#F0FDF4`) khusus untuk aksi kirim/chat ke WhatsApp agar langsung dikenali staf.
- **Destructive Button:** Teks `--status-alert-ink` di atas `--status-alert-bg`, border `#FECACA`.
- **Disabled State:** Opacity `0.45`, `cursor: not-allowed`.
- **Focus State:** `outline: 2px solid var(--accent-primary); outline-offset: 2px;` (tidak boleh dihapus).

### B. Kartu Tiket Order (Identity Component)
- Latar `--bg-surface`, border `1px solid var(--border-default)`, radius `var(--radius-lg)`, shadow `var(--shadow-card)`.
- **Header Tiket:** Kode order (`RK-2412-018`) dalam font mono di kiri, badge status pengerjaan di kanan.
- **Garis Perforasi:** `border-top: 1px dashed var(--border-ticket)` memisahkan header dari detail sepatu.
- **Isi Tiket:** Nama pelanggan, merek/warna sepatu + nama treatment, estimasi selesai (berubah merah jika lewat deadline), dan status pembayaran (`Lunas` / `DP Rp25.000` / `Belum Bayar`).
- **Footer Tiket:** Aksi cepat relevan saja (misal tombol "Lanjut: Pengeringan" + tombol ikon "Kirim WA"). Tidak ada menu titik tiga yang berisi fitur kosong.

### C. Badge Status
- Bentuk persegi membulat kecil (`border-radius: var(--radius-sm)`, padding `4px 10px`), **bukan** pil penuh dengan efek glow.
- Teks `12px`, bobot `600`, tanpa huruf kapital semua yang renggang.
- Hanya boleh menampilkan 1 titik warna kecil jika menandai status aktif berjalan, tanpa animasi pulse/berkedip.

### D. Form Input & Upload Foto
- Setiap field wajib memiliki `<label>` yang selalu terlihat di atas input (bukan mengandalkan placeholder).
- Input tinggi minimal `44px`, latar `#FFFFFF`, border `1px solid var(--border-strong)`, radius `var(--radius-md)`.
- Placeholder jujur yang menunjukkan format (contoh: `081234567890`, `Nike Air Force 1 Putih`), bukan nama fiktif generik.
- Komponen upload foto menampilkan tombol kamera besar di mobile (`capture="environment"`), pratinjau thumbnail dengan rasio `1:1` (`aspect-ratio: 1/1`, dimensi eksplisit agar tidak terjadi layout shift), dan tombol hapus foto yang mudah disentuh.

### E. Navigasi Aplikasi
- **Mobile (<768px):** Bottom bar fixed dengan `padding-bottom: env(safe-area-inset-bottom)`, 4 item maksimal (`Order`, `Kas`, `Pelanggan`, `Outlet`). Item aktif ditandai ikon solid + teks tebal + indikator garis atas `2px` warna `--accent-primary`.
- **Desktop (>=768px):** Sidebar kiri tetap lebar `224px`, latar `--bg-canvas`, border kanan `1px solid var(--border-default)`. Item aktif memakai latar `--bg-surface` + border `--border-default` + teks `--ink-primary` bobot `600` (bukan sekadar latar gelap tipis).

### F. UI States Wajib
- **Empty State:** Jelaskan kondisi dengan lugas + 1 tombol aksi. Contoh di daftar order kosong: *"Belum ada sepatu yang masuk hari ini. Catat order pertama untuk membuat nota digital."* + tombol **"Buat Order Baru"**.
- **Loading State:** Skeleton berbentuk baris tiket dengan animasi shimmer halus (berhenti jika `prefers-reduced-motion: reduce`), disertai teks label yang jelas.
- **Error State:** Tampilkan pesan spesifik dan tombol muat ulang. Contoh: *"Gagal memuat daftar order. Periksa koneksi internet toko lalu coba lagi."* + tombol **"Muat Ulang"**.

---

## 5. Panduan Copywriting & Voice (Gaya Bahasa Re-Kick)

### Karakter Suara
- **Lugas, praktis, dan paham lapangan cuci sepatu.** Berbicara seperti rekan bisnis yang mengerti ribetnya mengurus cucian sepatu, bukan seperti brosur teknologi terjemahan bahasa Inggris.
- Bahasa Indonesia natural (baku santai untuk antarmuka & nota pelanggan).

### Aturan Ketat Copywriting
1. **Dilarang memakai Em Dash (`—`)** di mana pun dalam teks UI, landing page, atau template WhatsApp.
2. **Dilarang memakai kata klise AI:** *Revolusioner, Seamless, Canggih, Next-Gen, Solusi All-in-One Terbaik, Powered by AI*.
3. **CTA harus spesifik pada hasil:**
   - Salah: *"Mulai Sekarang"*, *"Pelajari Lebih Lanjut"*, *"Coba Gratis"*.
   - Benar: *"Coba Gratis 14 Hari"*, *"Simpan & Kirim Nota WA"*, *"Lihat Contoh Link Tracking"*, *"Catat Pengeluaran"*.
4. **Tanpa Emoji di UI Aplikasi:** Jangan menaruh emoji di heading, tombol, atau tab menu. (Pengecualian hanya pada isi pesan teks WhatsApp yang dikirim ke pelanggan jika owner menginginkannya, itu pun secukupnya agar tetap rapi).

### Contoh Template Pesan WhatsApp Nota Digital (Starter & Pro)
```text
Halo Kak [Nama Pelanggan], terima kasih sudah titip sepatu di [Nama Outlet].

Kode Order: RK-2412-018
Sepatu:
1. Nike AF1 Putih (Deep Clean) - Rp50.000
2. NB 550 Abu (Fast Clean) - Rp30.000

Total: Rp80.000
Status Bayar: DP Rp30.000 (Sisa Rp50.000)
Estimasi Selesai: Kamis, 19 Des 2026

Pantau progres pengerjaan & foto kondisi sepatu di sini:
https://rekick.id/t/RK-2412-018

Pesan ini otomatis dari nota digital [Nama Outlet].
```

---

## 6. Standar Performa & Aksesibilitas
- **Ikon:** Gunakan satu set ikon konsisten (rekomendasi: **Phosphor Icons** bobot `regular` untuk idle dan `fill` untuk state aktif, ukuran `20px` di navigasi dan `18px` di tombol). Hindari ikon dekoratif seperti sparkle, bintang, atau roket.
- **Gambar:** Semua `<img>` (termasuk foto sepatu pelanggan dan hero landing page) wajib memiliki atribut `width` dan `height` atau CSS `aspect-ratio`. Gambar hero landing page wajib `fetchpriority="high"` dan tidak boleh `loading="lazy"`.
- **Keyboard & Reduced Motion:** Semua modal bisa ditutup dengan tombol `Escape`. Semua transisi menghormati `@media (prefers-reduced-motion: reduce)`.
