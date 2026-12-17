# PRD: Re-Kick (Sistem Operasional & Tracking Khusus Usaha Cuci Sepatu)

## 1. Ringkasan Produk
**Re-Kick** adalah B2B SaaS operasional ringan yang dirancang khusus untuk bisnis *shoe care* dan laundry sepatu di Indonesia.

Berbeda dari aplikasi kasir retail (POS) yang berat dengan fitur stok barcode ribuan SKU, Re-Kick fokus menyelesaikan tiga masalah harian yang paling bikin pusing owner dan admin cuci sepatu:
1. **Input order dan nota kertas yang lambat serta rawan sengketa kondisi sepatu.**
2. **Spam chat WhatsApp dari pelanggan** ("Min, sepatu saya udah jadi belum?") karena tidak ada transparansi progres pengerjaan.
3. **Rekap kas dan order berantakan di Google Sheets / buku tulis**, sehingga uang DP, pelunasan, dan sepatu yang belum diambil sering selisih.

**Tujuan Bisnis:** Membangun produk SaaS niche dengan retensi tinggi dan biaya infrastruktur tipis, berfokus pada model langganan **Rp59.000 sampai Rp129.000/bulan per outlet**.

---

## 2. Target Pengguna & Persona

### Persona A: Owner Shoe Care (Pengambil Keputusan & Pembayar Langganan)
- **Profil:** Pemilik 1 sampai 3 outlet cuci sepatu (omzet Rp10 juta sampai Rp80 juta/bulan, 1 sampai 6 teknisi/staf).
- **Kebiasaan saat ini:** Catat order di nota rangkap kertas atau Google Sheets, foto sepatu numpuk di galeri HP admin, rekap omzet manual tiap malam.
- **Pain points:**
  - Sering ada komplain pelanggan ("Tadinya sepatu saya gak robek/menguning") tapi foto sebelum cuci hilang di HP staf.
  - Uang kas sering tidak cocok antara transfer, QRIS, DP tunai, dan pelunasan.
  - Susah memantau berapa pasang sepatu yang sedang antre, telat deadline, atau sudah jadi tapi belum diambil berminggu-minggu.
- **Motivasi bayar SaaS:** Menghemat waktu rekap 1 sampai 2 jam per hari, terlihat profesional di mata pelanggan, dan mencegah kebocoran kas.

### Persona B: Admin / Kasir Counter (Pengguna Harian)
- **Profil:** Staf jaga toko yang pakai HP Android kelas menengah atau tablet/laptop sederhana.
- **Kebutuhan:** Input order baru dalam waktu kurang dari 25 detik, langsung foto sepatu dari kamera HP, dan kirim nota + link tracking ke WhatsApp pelanggan dalam 1 klik.

### Persona C: Teknisi / Cleaner (Pengguna Operasional)
- **Profil:** Staf yang mencuci, repaint, unyellowing, atau reglue sepatu di ruang belakang.
- **Kebutuhan:** Melihat daftar sepatu yang harus dikerjakan hari ini sesuai deadline, scan/klik kode order, lalu geser status dari "Antre" ke "Cuci", "Pengeringan", dan "Siap Diambil".

### Persona D: Pelanggan Cuci Sepatu (Pengguna Halaman Publik)
- **Profil:** Pemilik sepatu (sneakers, kulit, suede) yang menitipkan 1 sampai 5 pasang sepatu.
- **Kebutuhan:** Bukti titip yang jelas (nota digital + foto kondisi awal) dan link tracking di browser tanpa perlu install aplikasi atau login.

---

## 3. Core Value Proposition & Alur Utama (End-to-End Flow)

1. **Terima Sepatu (Counter):** Admin input nama/nomor WA pelanggan, pilih layanan (Fast Clean, Deep Clean, Unyellowing, Repaint, Reglue, dll), isi merek/warna/catatan cacat awal, jepret 1 sampai 3 foto kondisi awal, pilih status bayar (Lunas / DP / Bayar Nanti).
2. **Nota Digital & Link Tracking (1 Klik WA):** Sistem menghasilkan nomor order unik (contoh: `RK-2412-018`) dan link publik `rekick.id/t/RK-2412-018`. Admin klik "Kirim Nota via WA" (membuka `wa.me` dengan pesan rapi otomatis pada paket Starter, atau terkirim otomatis via WA Gateway pada paket Pro).
3. **Update Progres (Workshop):** Teknisi memindahkan status sepatu di papan kerja:
   - `Diterima` -> `Dicuci / Dikerjakan` -> `Pengeringan` -> `Quality Control` -> `Siap Diambil` -> `Selesai (Diambil)`.
4. **Cek Status Mandiri (Pelanggan):** Pelanggan membuka link tracking kapan saja untuk melihat status terbaru, estimasi selesai, foto sebelum/sesudah, dan sisa tagihan (jika baru DP).
5. **Pengambilan & Pelunasan:** Saat pelanggan datang mengambil sepatu, admin lunasi sisa pembayaran (Tunai / QRIS / Transfer), tandai `Selesai`, dan kas otomatis tercatat.
6. **Rekap Kas Otomatis (Owner):** Owner membuka tab Kas & Laporan untuk melihat total uang masuk hari ini/bulan ini (dipisah per metode bayar), total piutang (order belum lunas), jumlah sepatu aktif di rak, dan sepatu mengendap (>7 hari siap ambil belum diambil).

---

## 4. Lingkup Fitur (Scope MVP vs Fase 2)

### Fase 1: MVP (Target Launch 3 sampai 4 Minggu, Fokus Siap Jual)

#### A. Manajemen Order & Tiket Sepatu
- Form input order cepat (maksimal 1 layar, optimasi mobile-first):
  - Data pelanggan (autocomplete dari pelanggan lama berdasarkan nomor WA).
  - Multi-pasang dalam 1 nota (misal 1 pelanggan titip 3 pasang sepatu dengan treatment berbeda).
  - Detail per pasang: Nama/Merek sepatu, warna, layanan, harga (otomatis dari katalog layanan, bisa override diskon), catatan kondisi awal (contoh: "sol mulai mangap", "noda tinta di toebox").
  - Upload/capture foto kondisi awal (kompresi otomatis di client ke WebP <200KB agar hemat storage dan cepat di sinyal toko).
  - Estimasi tanggal & jam selesai.
  - Status pembayaran: Lunas, DP (input nominal DP), atau Bayar saat Ambil; Metode bayar: Tunai, QRIS, Transfer.
- Pencarian & filter cepat di daftar order: berdasarkan kode order, nama/WA pelanggan, status pengerjaan, atau status lunas/belum lunas.
- Cetak/simpan nota (opsi share link WA + opsi print thermal 58mm untuk toko yang masih pakai printer bluetooth).

#### B. Papan Kerja & Update Status (Workshop Board)
- Tampilan antrean berbasis status (`Diterima`, `Dikerjakan`, `Pengeringan`, `Siap Diambil`) dengan indikator warna jelas untuk order yang mendekati atau melewati estimasi selesai.
- 1 klik tombol "Lanjut ke tahap berikutnya" agar teknisi tidak perlu membuka banyak dropdown.
- Upload foto hasil akhir (opsional saat masuk tahap `Quality Control` atau `Siap Diambil`) sebagai bukti hasil bersih.

#### C. Halaman Tracking Publik Pelanggan (`/t/[kode]`)
- Tanpa login, ringan (<100KB initial load), rapi dibuka dari in-app browser WhatsApp.
- Menampilkan:
  - Identitas outlet (nama toko, alamat, tombol chat WA toko).
  - Nomor order, daftar sepatu, dan timeline status pengerjaan dengan timestamp nyata.
  - Estimasi tanggal selesai.
  - Foto kondisi sebelum dan sesudah (jika sudah diunggah).
  - Ringkasan pembayaran (Total, Sudah dibayar, Sisa yang harus dibayar saat ambil).

#### D. Rekap Kas & Laporan Otomatis
- **Ringkasan Harian & Bulanan:**
  - Total Kas Masuk (cashflow aktual berdasarkan tanggal pembayaran, bukan sekadar tanggal order).
  - Pecahan per metode pembayaran (Tunai, QRIS, Transfer).
  - Total Piutang / Sisa Tagihan (order yang belum lunas).
  - Total Pengeluaran Operasional sederhana (sabun, sikat, listrik, gaji harian) agar owner langsung lihat **Kas Bersih**.
- **Alert Operasional:**
  - Daftar sepatu telat deadline.
  - Daftar sepatu "Siap Diambil" lebih dari 7 hari belum diambil (lengkap dengan tombol "Ingatkan via WA").

#### E. Katalog Layanan & Pengaturan Outlet
- CRUD daftar layanan (nama treatment, harga default, estimasi durasi hari).
- Profil outlet (nama, nomor WA, alamat, catatan syarat & ketentuan nota seperti batas simpan maksimal 30 hari).
- Manajemen staf (Owner dan Staf/Admin; staf bisa input order & update status, tapi tidak bisa hapus riwayat kas atau melihat total profit bulanan jika dikunci owner).

### Fase 2: Retensi & Upsell (Setelah 20+ Outlet Berbayar)
- Integrasi WA Gateway (Fonnte / Wablas / Official Cloud API) untuk kirim nota dan notifikasi "Sepatu Anda sudah siap diambil" secara otomatis tanpa klik manual.
- Laporan komisi teknisi per pasang sepatu.
- Custom subdomain / branding penuh di halaman tracking.
- Multi-outlet dashboard dalam 1 akun owner.
- Program loyalty / stempel digital pelanggan ("Cuci 5x gratis 1x Fast Clean") terikat ke nomor WA.

### Yang Sengaja TIDAK Dibuat (Anti-Bloat)
- Manajemen stok bahan kimia detail (BOM / resep per mililiter sabun).
- Akuntansi double-entry / neraca / jurnal umum.
- Integrasi marketplace (Shopee/Tokopedia) atau pengiriman ekspedisi kompleks di MVP.

---

## 5. Model Monetisasi & Unit Economics (Fokus Cuan)

### Struktur Harga (2 Paket Jelas, Tanpa Jebakan 3 Kolom)
1. **Paket Starter: Rp59.000 / bulan per outlet** (atau Rp590.000/tahun, hemat 2 bulan)
   - Target: Usaha rumahan atau 1 outlet baru berkembang.
   - Fitur: Order unlimited, nota digital & kirim link via `wa.me` (1 klik), halaman tracking publik, foto kondisi sepatu (disimpan 60 hari), rekap kas & pengeluaran harian/bulanan, maksimal 2 akun (1 Owner + 1 Staf).
2. **Paket Pro: Rp129.000 / bulan per outlet** (atau Rp1.290.000/tahun, hemat 2 bulan)
   - Target: Outlet ramai dengan tim teknisi atau yang ingin terlihat lebih premium.
   - Fitur: Semua fitur Starter + notifikasi WA otomatis saat status berubah (via koneksi WA Gateway outlet), custom logo & warna aksen outlet di halaman tracking, foto kondisi disimpan 180 hari, reminder otomatis sepatu belum diambil, export rekap Excel/CSV, hingga 6 akun staf + pembatasan akses laporan kas.

- **Trial:** Gratis 14 hari penuh (fitur Starter) tanpa kartu kredit. Saat trial habis, data tidak dihapus, tetapi pembuatan order baru dikunci sampai berlangganan.

### Proyeksi Cuan & Biaya (Estimasi Konservatif)
- **Asumsi Blended ARPU:** Rp85.000 / outlet / bulan.
- **Milestone 1 (Validasi):** 30 outlet aktif = **Rp2.550.000 MRR**.
- **Milestone 2 (Side-Income Kuat):** 100 outlet aktif = **Rp8.500.000 MRR**.
- **Milestone 3 (Full-Time Cuan):** 300 outlet aktif = **Rp25.500.000 MRR**.
- **Estimasi Biaya Infra (untuk 100 sampai 300 outlet):**
  - Vercel Hobby/Pro: Rp0 sampai Rp320.000/bulan.
  - Supabase Free/Pro: Rp0 sampai Rp400.000/bulan.
  - Cloudflare R2 (storage foto WebP terkompresi): <Rp50.000/bulan.
  - Domain + Payment Gateway fee (Midtrans/Mayar QRIS ~0.7%): variabel kecil.
  - **Gross Margin:** >90%.

---

## 6. Arsitektur Teknis Ringkas (Siap Eksekusi)

- **Frontend & Backend:** Next.js (App Router) + TypeScript + Tailwind CSS, deploy di Vercel.
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security untuk isolasi data antar outlet / multi-tenant).
- **Storage Foto:** Cloudflare R2 atau Supabase Storage (wajib kompresi client-side menggunakan `<canvas>` ke max width 1080px, format WebP kualitas 0.75 sebelum upload).
- **Pembayaran Langganan SaaS:** Midtrans / Mayar / Xendit (QRIS & Virtual Account otomatis update status langganan via webhook).
- **WhatsApp:**
  - MVP (Starter): Deep link `https://wa.me/628xxx?text=...` dengan template pesan yang rapi dan link tracking.
  - Pro: Webhook / API call ke provider WA lokal (Fonnte) menggunakan token milik outlet atau quota bersama.

### Skema Tabel Inti Database
1. `outlets`: `id`, `name`, `slug`, `phone`, `address`, `logo_url`, `terms_text`, `plan_tier`, `subscription_expires_at`, `created_at`.
2. `users`: `id`, `outlet_id`, `name`, `email`, `role` (`owner` | `staff`), `created_at`.
3. `services`: `id`, `outlet_id`, `name`, `price`, `estimated_days`, `is_active`.
4. `customers`: `id`, `outlet_id`, `name`, `phone`, `total_orders`, `created_at`.
5. `orders`: `id`, `outlet_id`, `customer_id`, `order_code` (unik publik), `status` (`received` | `cleaning` | `drying` | `qc` | `ready` | `picked_up` | `cancelled`), `total_amount`, `paid_amount`, `payment_status` (`unpaid` | `partial` | `paid`), `estimated_done_at`, `notes`, `created_by`, `created_at`, `updated_at`.
6. `order_items`: `id`, `order_id`, `service_id`, `service_name_snapshot`, `shoe_brand`, `shoe_color`, `condition_notes`, `price`, `before_photo_urls` (jsonb), `after_photo_urls` (jsonb).
7. `payments`: `id`, `outlet_id`, `order_id`, `amount`, `method` (`cash` | `qris` | `transfer`), `paid_at`, `recorded_by`.
8. `expenses`: `id`, `outlet_id`, `category`, `description`, `amount`, `expense_date`, `recorded_by`.
9. `order_status_logs`: `id`, `order_id`, `status`, `changed_by`, `changed_at`, `note`.

---

## 7. Metrik Keberhasilan (Success Metrics)
- **Aktivasi:** >60% outlet yang daftar berhasil membuat minimal 3 order nyata dalam 48 jam pertama.
- **Kecepatan Operasional:** Waktu rata-rata input 1 order baru (termasuk foto & klik WA) kurang dari 30 detik.
- **Konversi Berbayar:** >20% outlet aktif di masa trial mengonversi ke paket Starter atau Pro.
- **Churn Bulanan:** <8% per bulan setelah bulan kedua penggunaan.

---

## 8. Strategi Go-To-Market (Biar Cepat Dapat Pelanggan Pertama)
1. **Direct Outreach Lokal (Semarang & Sekitarnya):** Datangi atau DM Instagram/WA 30 usaha cuci sepatu lokal. Tawarkan pasang gratis 14 hari + bantu input daftar harga layanan mereka di hari pertama.
2. **Viral Loop dari Halaman Tracking:** Di footer halaman tracking pelanggan (`rekick.id/t/...`), pasang tautan halus: *"Tracking nota oleh Re-Kick. Punya usaha cuci sepatu? Coba gratis."* Pemilik usaha lain yang mencuci sepatu atau melihat story pelanggan akan langsung menemukan produk.
3. **Konten Organik TikTok / Reels:** Demo 30 detik kontras "Masih pakai nota kertas & ditanya pelanggan terus vs 1 klik nota WA + link tracking otomatis" (format raw & autentik).
