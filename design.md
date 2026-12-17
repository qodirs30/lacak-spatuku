# DESIGN.md: Arah Desain & Identitas Visual Re-Kick

## 1. Design Read & Tujuan Halaman
> **Reading this as:** B2B SaaS operasional & halaman tracking pelanggan untuk pemilik dan staf usaha cuci sepatu (*shoe care*) di Indonesia, dengan bahasa visual **Modern Sneaker Workshop & Hangtag Ticket**, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

### Tujuan per Permukaan (Surface)
Re-Kick memiliki tiga permukaan utama dengan pekerjaan yang berbeda. Desain tidak boleh menyamakan ketiganya:
1. **Aplikasi Operasional (Counter & Workshop):** Dipakai staf sambil berdiri di meja kasir atau di ruang cuci yang terang, sering pakai HP Android. Fokus utamanya adalah **kecepatan input (<25 detik), keterbacaan angka dan status dari jarak lengan, serta tombol sentuh besar (>=44px)**.
2. **Halaman Tracking Publik (`/t/[kode]`):** Dibuka pelanggan dari link WhatsApp. Fokus utamanya adalah **rasa tenang dan profesional**, seperti memegang tiket hangtag sepatu yang rapi, langsung menunjukkan status terkini di layar pertama tanpa perlu scroll jauh.
3. **Landing Page SaaS (`rekick.id`):** Dibuka owner cuci sepatu dari HP/laptop. Fokus utamanya adalah **menunjukkan produk nyata (bukan klaim kosong)**, menjelaskan manfaat operasional dalam bahasa sehari-hari, dan mendorong mulai trial 14 hari.

---

## 2. Three Dials (Skala Energi, Ritme, Gerak)

- **ENERGY: 2 (Balanced)**
  - *Alasan:* Tegas, rapi, dan punya karakter bengkel sneaker modern. Tidak kaku/kering seperti software akuntansi korporat (Energy 1), tapi juga tidak penuh efek mencolok seperti portofolio agensi (Energy 3) yang justru mengganggu staf saat kerja.
- **RHYTHM: 2 (Consistent with deliberate breaks)**
  - *Alasan:* Di dalam aplikasi operasional, ritme harus konsisten agar memori otot staf terbentuk. Di landing page dan halaman tracking, komposisi bervariasi dengan sengaja (hero asimetris dengan pratinjau tiket nyata, daftar fitur berhierarki, tabel perbandingan paket yang jujur).
- **MOTION: 1 (Functional feedback only)**
  - *Alasan:* Staf cuci sepatu butuh kecepatan, bukan pertunjukan animasi. Motion hanya dipakai untuk umpan balik status yang nyata (transisi hover/active 150ms, perpindahan status order, buka/tutup drawer). Dilarang memakai animasi loop, pulse tanpa makna, atau efek fade-up berantai di setiap elemen.

---

## 3. Identity Motif (Ciri Khas Produk)
> Uji keunikan: *Jika logo "Re-Kick" dihapus, apakah desain ini tetap langsung terasa seperti aplikasi cuci sepatu?*

**Motif Utama: Workshop Hangtag & Care Ticket (Tiket Gantung Sepatu)**
Setiap usaha cuci sepatu menempelkan atau menggantungkan tag kertas pada tali sepatu agar tidak tertukar. Re-Kick menerjemahkan objek fisik tersebut ke antarmuka digital:
- **Garis Perforasi / Ticket Divider:** Garis putus-putus tipis (`1px dashed`) yang memisahkan header kode order dari daftar sepatu dan ringkasan pembayaran di nota digital maupun kartu order.
- **Stamp Kode Order Tabular:** Kode seperti `RK-2412-018` selalu ditampilkan dengan gaya stempel monospace yang tegas dan lurus sejajar (`tabular-nums`), menjadi jangkar visual utama setiap tiket.
- **Permukaan Kertas Kanvas Hangat:** Menggunakan latar *off-white* hangat (`#F6F4EF`) layaknya kanvas sepatu bersih dan kotak sepatu, bukan putih klinis `#FFFFFF` polos atau mode gelap generik.

---

## 4. Sistem Warna (Dengan Alasan Setiap Token)

**Tema Utama: Light-First (Terang).**
*Alasan:* Toko cuci sepatu memiliki pencahayaan terang atau semi-outdoor; staf sering melihat layar HP sambil memegang sepatu. Tema terang dengan tinta gelap pekat jauh lebih terbaca di bawah cahaya lampu toko dibanding tema gelap.

### Core Palette (2 Core + 1 Accent + Netral)
- **Canvas / Paper (`#F6F4EF`)**: Latar utama aplikasi dan halaman tracking. Memberi nuansa kanvas/kertas tag yang hangat dan mengurangi silau layar di meja kasir.
- **Surface / Card (`#FFFFFF`)**: Permukaan tiket order, form input, dan kartu nota. Memberi pemisahan fisik yang jelas dari latar kanvas tanpa perlu bayangan tebal.
- **Ink Primary (`#141413`)**: Teks utama, judul, dan nominal uang. Warna karet vulkanisir (bukan hitam murni `#000000`), memberi kontras >16:1 di atas putih.
- **Ink Muted (`#57534E`)**: Label sekunder, tanggal, catatan kecil. Kontras >6.5:1 di atas `#F6F4EF` (lolos WCAG AA).
- **Border Structural (`#E5E0D8`)**: Garis batas kartu dan pemisah tabel yang menyatu dengan warna kanvas hangat.
- **Deliberate Accent (`#D94F2B` - Outsole Clay/Infrared)**: **Satu-satunya aksen brand.** Terinspirasi warna aksen sneakers klasik. Dipakai HANYA pada momen kunci: tombol CTA utama ("Buat Order Baru", "Mulai Trial 14 Hari"), indikator langkah aktif saat ini, dan penanda aksi primer. Tidak boleh disebar ke semua ikon, border, atau latar belakang.

### Warna Semantik Status Pengerjaan (Fungsional Saja)
Setiap status punya pasangan warna teks gelap + latar lembut agar teks selalu lolos kontras >=4.5:1:
- **Diterima (`received`)**: Teks `#334155` / Latar `#F1F5F9` (Netral, baru masuk rak).
- **Dikerjakan (`cleaning`)**: Teks `#1D4ED8` / Latar `#EFF6FF` (Aktif dicuci/treatment).
- **Pengeringan & QC (`drying` / `qc`)**: Teks `#B45309` / Latar `#FFFBEB` (Menunggu kering/cek akhir).
- **Siap Diambil (`ready`)**: Teks `#15803D` / Latar `#F0FDF4` (Hijau bersih, siap diserahkan).
- **Telat / Belum Lunas (`overdue` / `unpaid`)**: Teks `#B91C1C` / Latar `#FEF2F2` (Peringatan yang butuh tindakan segera).

---

## 5. Tipografi (Dengan Alasan)

- **UI & Display: `Plus Jakarta Sans`**
  - *Alasan:* Dirancang oleh desainer Indonesia (Tokotype), memiliki karakter geometris modern yang sangat pas untuk budaya streetwear/sneaker lokal, sekaligus sangat nyaman dibaca pada ukuran kecil di layar HP Android.
  - Bobot yang dipakai: `400` (body), `500` (label/nav), `600` (subjudul/tombol), `700` (judul utama & nominal besar).
- **Kode Tiket & Angka Kas: `JetBrains Mono` (atau fallback `ui-monospace`)**
  - *Alasan:* HANYA dipakai untuk kode order (`RK-2412-018`), jam/tanggal timestamp, dan kolom angka Rupiah pada tabel kas dengan `font-variant-numeric: tabular-nums` agar digit lurus sejajar saat owner mengecek rekap. **Dilarang** dipakai untuk heading besar bergaya terminal.

---

## 6. Aturan Layout & Arsitektur Layar

### A. Layar Aplikasi Operasional (Anti-Template Dashboard)
Jangan memakai template generik "sidebar kiri + 4 kartu statistik + grafik garis + tabel umum". Bangun setiap layar berdasarkan **satu keputusan utama** yang dibuat staf di layar itu:

1. **Layar Utama: Papan Antrean Order (`/orders`)**
   - *Keputusan utama staf:* "Sepatu mana yang harus dikerjakan sekarang, mana yang telat, dan bagaimana input order baru secepat mungkin?"
   - *Komposisi:* Baris atas berisi tombol primer **"Buat Order Baru"** dan kotak cari cepat (kode/nama/WA). Di bawahnya tab filter status dengan jumlah riil (`Semua`, `Diterima`, `Dikerjakan`, `Pengeringan`, `Siap Diambil`). Konten utama adalah daftar tiket order berbentuk baris/kartu tiket dengan info penentu di depan: Kode Order, Nama Pelanggan, Merek Sepatu + Treatment, Deadline, Status Bayar, dan 1 tombol aksi cepat ("Lanjut Status" / "Kirim WA").
   - *Mobile:* Navigasi utama memakai **Bottom Navigation Bar** (maksimal 4 tab: Order, Kas, Pelanggan, Pengaturan) + tombol mengambang/menonjol untuk "Order Baru" agar mudah dijangkau ibu jari.
   - *Desktop:* Rail navigasi kiri ringkas (220px) dengan penanda halaman aktif berupa bentuk + bobot teks + aksen, bukan sekadar warna latar tipis.

2. **Layar Input Order Baru (`/orders/new`)**
   - *Keputusan utama:* Catat sepatu masuk + foto + kirim WA dalam <25 detik.
   - *Komposisi:* Form satu kolom terstruktur (di desktop: 2 kolom, form kiri dan pratinjau ringkasan tiket kanan yang sticky). Field disusun sesuai urutan percakapan di meja kasir: (1) Nomor WA & Nama Pelanggan, (2) Sepatu & Layanan + Foto Kamera, (3) Estimasi Selesai & Pembayaran, (4) Tombol "Simpan & Kirim Nota WA".

3. **Layar Rekap Kas (`/cashflow`)**
   - *Keputusan utama owner:* "Berapa uang nyata yang masuk hari/bulan ini, lewat mana saja, dan berapa yang masih piutang?"
   - *Komposisi:* Pemilih rentang waktu di atas (`Hari Ini`, `Minggu Ini`, `Bulan Ini`). Blok ringkasan kas nyata (Kas Masuk, Pengeluaran, Kas Bersih, dan Piutang Belum Lunas) dengan pecahan Tunai / QRIS / Transfer yang jelas. Di bawahnya buku kas (ledger) kronologis uang masuk dan keluar. Tidak ada grafik donat/garis hiasan kecuali menjawab pertanyaan operasional yang konkret.

4. **Halaman Tracking Publik (`/t/[kode]`)**
   - *Keputusan utama pelanggan:* "Sepatu saya sudah sampai tahap mana, kapan bisa diambil, dan sisa bayarnya berapa?"
   - *Komposisi:* Maksimal lebar `480px` terpusat seperti struk/hangtag digital. Bagian atas: Nama Outlet + Kode Order besar + Status Terkini yang paling menonjol (1 focal point). Bagian tengah: Timeline progres vertikal nyata dengan jam update. Bagian bawah: Detail sepatu + foto sebelum/sesudah + ringkasan bayar + tombol "Chat Outlet via WhatsApp".

### B. Halaman Landing SaaS (`rekick.id`)
- **Dilarang:** Pill badge di atas H1 yang mengulang headline, logo bar "Trusted By" palsu, 3 kolom pricing identik dengan badge "Most Popular", angka statistik karangan ("10.000+ Outlet"), atau testimoni fiktif.
- **Urutan Narasi Konten:**
  1. **Hero Asimetris (2 kolom di desktop):** Kiri berisi headline tajam tentang masalah nyata, subheadline singkat, dan 1 CTA spesifik ("Coba Gratis 14 Hari"). Kanan menampilkan **pratinjau nyata** (screenshot/simulasi interaktif tiket tracking Re-Kick, bukan kotak abu-abu atau jendela terminal palsu).
  2. **Alur Kerja Nyata (4 langkah konkret sesuai operasional toko):** Terima & Foto -> Kirim Nota WA -> Update Status di Rak -> Rekap Kas Otomatis.
  3. **Sorotan Fitur Berhierarki (bukan grid 6 kartu seragam):** Fokus besar pada 3 fitur inti (Nota WA + Foto Bukti, Link Tracking Publik, Rekap Kas & Piutang) dengan komposisi berbeda di tiap blok.
  4. **Harga Transparan (2 Paket):** Starter (Rp59rb/bln) dan Pro (Rp129rb/bln) berdampingan dengan perbedaan fitur yang langsung terbaca, tanpa kolom ketiga pengisi ruang.
  5. **FAQ Khusus Pemilik Cuci Sepatu:** Hanya menjawab keraguan nyata (misal: "Apakah harus pakai printer termal?", "Apakah pelanggan harus install aplikasi?", "Bagaimana kalau nomor WA toko ganti?").
  6. **Footer Ringkas:** Hanya berisi tautan yang benar-benar ada (Harga, Demo Tracking, Syarat & Ketentuan, Kebijakan Privasi, Kontak WA).

---

## 7. Aturan Anti-Slop & Kualitas (Wajib Dipatuhi Saat Implementasi)
- **Tanpa Emoji Dekoratif** di judul, tombol, bullet fitur, atau navigasi. Gunakan ikon fungsional yang konsisten (misal Phosphor Icons bobot regular/bold) atau teks bersih.
- **Tanpa Em Dash (`—`)** di seluruh copywriting antarmuka. Gunakan titik, koma, titik dua, atau tanda kurung.
- **Semua State Lengkap:** Setiap daftar (order, kas, pelanggan) wajib punya *Empty State* yang menjelaskan sebab dan tombol aksi berikutnya, *Loading State* (skeleton sesuai bentuk baris nyata), dan *Error State* dengan tombol coba lagi.
- **Data Jujur:** Tidak boleh ada angka, grafik, atau testimoni karangan. Jika belum ada data, tampilkan state kosong yang jujur.
- **Aksesibilitas Dasar:** Semua elemen interaktif pakai tag native (`<button>`, `<a href>`), punya `cursor: pointer`, target sentuh minimal `44x44px` di mobile, dan fokus keyboard terlihat jelas (`focus-visible:ring-2`).
