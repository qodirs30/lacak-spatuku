"use client";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";

import { useState } from "react";
import Link from "next/link";
import {
  WhatsappLogo,
  Camera,
  Receipt,
  Check,
  CaretDown,
  ArrowUpRight,
  Clock,
  CheckCircle,
  XCircle,
  Record as RecordIcon,
  Sliders,
} from "@phosphor-icons/react";

const SIM_STAGES = [
  {
    key: "received",
    label: "Diterima",
    badgeBg: "#F1F5F9",
    badgeInk: "#334155",
    time: "Sel, 10:15",
    desc: "Sepatu masuk rak counter & foto kondisi awal tersimpan.",
  },
  {
    key: "cleaning",
    label: "Dikerjakan",
    badgeBg: "#EFF6FF",
    badgeInk: "#1D4ED8",
    time: "Sel, 14:30",
    desc: "Teknisi sedang mengerjakan Deep Clean upper & midsole.",
  },
  {
    key: "drying",
    label: "Pengeringan",
    badgeBg: "#FEF3C7",
    badgeInk: "#92400E",
    time: "Rab, 09:00",
    desc: "Proses pengeringan suhu ruangan & anti-bakteri.",
  },
  {
    key: "ready",
    label: "Siap Diambil",
    badgeBg: "#DCFCE7",
    badgeInk: "#166534",
    time: "Kam, 13:20",
    desc: "Sepatu bersih, wangi, dan siap diambil di counter.",
  },
];

const FAQS = [
  {
    q: "Apakah outlet wajib punya printer termal untuk memakai Re-Kick?",
    a: "Tidak wajib. Nota digital langsung dikirim ke WhatsApp pelanggan berupa ringkasan order dan link tracking. Jika outlet tetap ingin mencetak struk kertas 58mm, tombol cetak tersedia di halaman detail order.",
  },
  {
    q: "Apakah pelanggan harus install aplikasi atau bikin akun untuk cek status sepatu?",
    a: "Tidak perlu. Pelanggan cukup klik link tracking (misal rekick.id/t/RK-2612-001) dari chat WhatsApp dan status pengerjaan langsung terbuka di browser HP.",
  },
  {
    q: "Bagaimana jika pelanggan komplain sepatunya rusak atau berubah warna setelah dicuci?",
    a: "Saat input order di counter, admin bisa langsung memotret kondisi awal sepatu (noda, sol renggang, atau lecet). Foto tersebut terikat pada nota digital dan bisa dilihat pelanggan di link tracking.",
  },
  {
    q: "Apakah data order aman jika staf kasir berganti HP?",
    a: "Pada versi cloud (Starter & Pro), seluruh data order, foto, dan rekap kas tersimpan di server terpisah per outlet. Pemilik tetap memegang kontrol penuh atas akses staf.",
  },
];

export default function LandingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [simIndex, setSimIndex] = useState<number>(2);
  const [dailyPairs, setDailyPairs] = useState<number>(12);
  const [pricePerPair, setPricePerPair] = useState<number>(50000);

  const starterPrice = billing === "monthly" ? "Rp59.000" : "Rp49.000";
  const proPrice = billing === "monthly" ? "Rp129.000" : "Rp107.500";
  const currentStage = SIM_STAGES[simIndex];
  const simProgressPct = Math.round(((simIndex + 1) / SIM_STAGES.length) * 100);

  const monthlyPairs = dailyPairs * 26;
  const safePricePerPair = Math.max(0, Number(pricePerPair) || 0);
  const estMonthlyRevenue = monthlyPairs * safePricePerPair;
  const costRatioPct =
    estMonthlyRevenue > 0
      ? ((59000 / estMonthlyRevenue) * 100).toFixed(2)
      : "0.00";

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Sticky Glass Navbar (Single glass element per anti-slop R-10) */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-default)] bg-white/85 md:backdrop-blur-md">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between px-4 py-3.5 md:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.png?v=2"
              alt="Logo Re-Kick"
              width={36}
              height={36}
              className="h-9 w-9 object-contain shrink-0"
            />
            <span className="text-base font-extrabold tracking-tight">Re-Kick</span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-secondary)]"
          >
            <a href="#perbandingan" className="hover:text-[var(--brand-primary)] transition-colors">
              Kenapa Re-Kick
            </a>
            <a href="#fitur" className="hover:text-[var(--brand-primary)] transition-colors">
              Fitur Inti
            </a>
            <a href="#kalkulator" className="hover:text-[var(--brand-primary)] transition-colors">
              Simulasi Outlet
            </a>
            <a href="#harga" className="hover:text-[var(--brand-primary)] transition-colors">
              Harga
            </a>
            <a href="#faq" className="hover:text-[var(--brand-primary)] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/t/RK-DEMO-01"
              className="hidden sm:inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              Contoh Tracking
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-4 text-sm font-semibold text-white shadow-sm transition-colors"
            >
              Masuk / Daftar
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Asymmetric Hero + Live Interactive Tracking Simulator */}
        <section className="mx-auto max-w-[1160px] px-4 pt-12 pb-16 md:px-6 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
              <h1 className="text-[34px] leading-[1.1] font-extrabold tracking-[-0.03em] md:text-[50px] text-[var(--ink-primary)]">
                Nota WA, link tracking sepatu, dan rekap kas otomatis dalam satu alat ringan.
              </h1>
              <p className="mt-5 max-w-[540px] text-[16px] leading-[1.65] text-[var(--ink-secondary)]">
                Dibuat khusus untuk alur kerja usaha cuci sepatu. Pelanggan pantau progres cucian lewat link WhatsApp tanpa chat berulang, sementara uang tunai, QRIS, DP, dan piutang langsung terekap rapi tanpa Google Sheets manual.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/app"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-6 text-sm font-bold text-white shadow-sm transition-colors"
                >
                  Coba Gratis 14 Hari di Browser
                </Link>
                <Link
                  href="/t/RK-DEMO-01"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] border border-[var(--brand-primary)] bg-white hover:bg-[var(--brand-primary-soft)] px-5 text-sm font-semibold text-[var(--brand-primary)] transition-colors"
                >
                  Buka Contoh Tracking
                  <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} weight="bold" className="text-[var(--brand-primary)]" aria-hidden="true" />
                  Tanpa kartu kredit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} weight="bold" className="text-[var(--brand-primary)]" aria-hidden="true" />
                  Jalan di HP Android & laptop toko
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} weight="bold" className="text-[var(--brand-primary)]" aria-hidden="true" />
                  Langganan mulai Rp59rb/bln
                </span>
              </div>
            </div>

            {/* Interactive Live Simulator Card */}
            <div className="lg:col-span-6">
              <div className="rounded-[18px] border border-[var(--border-default)] bg-white p-4 sm:p-5 shadow-[var(--shadow-elevated)]">
                {/* Simulator Controls (Workshop Side) */}
                <div className="rounded-[12px] bg-[#0F172A] p-3.5 text-white">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-300">
                    <span>Simulasi Klik Teknisi (Coba klik tahapnya)</span>
                    <span className="font-ticket-mono text-[#86EFAC]">{simProgressPct}%</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {SIM_STAGES.map((stage, idx) => {
                      const active = idx === simIndex;
                      return (
                        <button
                          key={stage.key}
                          type="button"
                          onClick={() => setSimIndex(idx)}
                          className={`min-h-[38px] rounded-[8px] px-2 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-[#22C55E] text-[#052E16]"
                              : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                          }`}
                        >
                          {stage.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Customer Ticket Preview */}
                <div className="mt-4 rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-canvas)] overflow-hidden">
                  <div className="flex items-center justify-between gap-2 bg-white px-4 py-3.5">
                    <div>
                      <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                        Tampilan HP Pelanggan (rekick.id/t/RK-DEMO-01)
                      </div>
                      <div className="mt-0.5 font-ticket-mono text-base font-bold">
                        RK-DEMO-01
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: currentStage.badgeBg,
                        color: currentStage.badgeInk,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: currentStage.badgeInk }}
                      />
                      {currentStage.label}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="px-4 py-3 bg-white border-t border-[var(--border-default)]">
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-300"
                        style={{ width: `${simProgressPct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                      {currentStage.desc}
                    </p>
                  </div>

                  {/* Items */}
                  <div className="ticket-divider px-4 py-3 space-y-2 text-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        Nike Air Force 1 Putih <span className="font-normal text-[var(--ink-muted)]">(Deep Clean)</span>
                      </span>
                      <span className="font-ticket-mono font-semibold shrink-0">Rp 50.000</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        New Balance 550 Abu <span className="font-normal text-[var(--ink-muted)]">(Fast Clean)</span>
                      </span>
                      <span className="font-ticket-mono font-semibold shrink-0">Rp 30.000</span>
                    </div>
                  </div>

                  {/* Steps */}
                  <div className="ticket-divider px-4 py-3 bg-white">
                    <ol className="space-y-2">
                      {SIM_STAGES.map((stage, idx) => {
                        const completed = idx < simIndex;
                        const active = idx === simIndex;
                        return (
                          <li key={stage.key} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              {completed ? (
                                <CheckCircle size={16} weight="fill" className="text-[#16A34A]" aria-hidden="true" />
                              ) : active ? (
                                <RecordIcon size={16} weight="fill" className="text-[var(--accent-primary)]" aria-hidden="true" />
                              ) : (
                                <Clock size={16} className="text-slate-400" aria-hidden="true" />
                              )}
                              <span
                                className={
                                  active
                                    ? "font-bold text-[var(--ink-primary)]"
                                    : completed
                                      ? "font-medium text-[var(--ink-secondary)]"
                                      : "text-[var(--ink-muted)]"
                                }
                              >
                                {stage.label}
                              </span>
                            </div>
                            <span className="font-ticket-mono text-[11px] text-[var(--ink-muted)]">
                              {idx <= simIndex ? stage.time : "Menunggu"}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  <div className="ticket-divider px-4 py-3 flex items-center justify-between text-xs bg-[var(--bg-canvas)]">
                    <span className="text-[var(--ink-muted)]">
                      DP <span className="font-ticket-mono font-semibold text-[var(--ink-secondary)]">Rp 30.000</span>
                    </span>
                    <span className="text-[var(--ink-secondary)] font-semibold">
                      Sisa Bayar:{" "}
                      <span className="font-ticket-mono font-bold text-[var(--ink-primary)]">
                        Rp 50.000
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Before vs After Comparison */}
        <section id="perbandingan" className="border-y border-[var(--border-default)] bg-white py-16 md:py-22">
          <div className="mx-auto max-w-[1160px] px-4 md:px-6">
            <div className="max-w-[640px]">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Kenapa pemilik shoe care pindah dari nota kertas & Google Sheets?
              </h2>
              <p className="mt-2.5 text-sm md:text-base text-[var(--ink-secondary)]">
                Bandingkan rutinitas counter setiap hari sebelum dan sesudah memakai Re-Kick.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manual */}
              <div className="rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-canvas)] p-6">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--status-alert-ink)]">
                  Cara Manual (Nota Kertas + Sheets)
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[var(--ink-secondary)]">
                  {[
                    "Admin sibuk balas chat WA pelanggan yang menanyakan status sepatu satu per satu.",
                    "Foto kondisi awal sepatu tenggelam di galeri HP staf saat terjadi komplain.",
                    "Rekap DP, pelunasan QRIS, dan tunai sering selisih saat tutup kasir malam.",
                    "Sepatu sudah bersih 2 minggu tidak diambil karena lupa menghubungi pelanggan.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <XCircle size={18} weight="fill" className="text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Re-Kick */}
              <div className="rounded-[14px] border-2 border-[var(--brand-primary)] bg-white p-6 shadow-sm">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                  Dengan Re-Kick
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[var(--ink-primary)]">
                  {[
                    "Satu klik kirim nota WA lengkap dengan link tracking yang bisa dicek pelanggan kapan saja.",
                    "Foto sebelum & sesudah otomatis dikompresi dan menempel langsung di kode order.",
                    "Rekap kas harian otomatis memisahkan Tunai, QRIS, Transfer, pengeluaran, dan sisa piutang.",
                    "Alert otomatis untuk sepatu melewati deadline dan sepatu siap ambil >7 hari dengan tombol pengingat WA.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle size={18} weight="fill" className="text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Hierarchical 3-Feature Showcase */}
        <section id="fitur" className="mx-auto max-w-[1160px] px-4 py-16 md:px-6 md:py-24">
          <div className="max-w-[620px]">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Tiga fitur inti yang memang dipakai setiap hari di meja counter.
            </h2>
          </div>

          <div className="mt-10 rounded-[16px] border border-[var(--border-default)] bg-white p-6 md:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#16A34A]">
                <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                Nota Digital & Link Tracking Publik
              </div>
              <h3 className="mt-2 text-xl md:text-2xl font-bold">
                Kurangi chat "sepatu saya sudah jadi belum min?" sampai tuntas.
              </h3>
              <p className="mt-3 text-sm md:text-base leading-relaxed text-[var(--ink-secondary)]">
                Setiap order menghasilkan link tracking ringan tanpa login. Pelanggan melihat status terkini, jam update teknisi, foto kondisi, estimasi selesai, dan sisa pembayaran DP langsung dari browser WhatsApp.
              </p>
            </div>
            <div className="lg:col-span-5 rounded-[12px] border border-[var(--border-default)] bg-[#0F172A] p-4 font-ticket-mono text-xs leading-relaxed text-slate-200">
              <div className="text-slate-400 mb-2">Format nota WA siap kirim:</div>
              <p>Halo Kak Raka, terima kasih sudah titip sepatu di Re-Kick Workshop.</p>
              <p className="mt-2 text-white font-semibold">Kode Order: RK-2612-001</p>
              <p>1. Nike AF1 Putih (Deep Clean) - Rp50.000</p>
              <p>Status Bayar: DP Rp20.000 (Sisa Rp30.000)</p>
              <p className="mt-2 text-[#86EFAC] underline">
                rekick.id/t/RK-2612-001
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="ticket-card p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                <Camera size={22} weight="bold" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold">
                Foto Kondisi Sebelum & Sesudah Terkompresi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Foto otomatis diperkecil ke WebP langsung di HP sebelum disimpan agar hemat ruang dan cepat dibuka. Menjadi bukti objektif jika ada pertanyaan soal noda atau sol bawaan.
              </p>
            </div>

            <div className="ticket-card p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                <Receipt size={22} weight="bold" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold">
                Mode Gelap OLED untuk Ruang Workshop + Rekap Kas
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Dashboard operasional tersedia dalam Mode Gelap OLED yang nyaman dipantau seharian dan Mode Terang untuk meja kasir. Dilengkapi buku kas Tunai/QRIS/Transfer dan cetak struk 58mm.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Outlet ROI / Cost Ratio Calculator */}
        <section id="kalkulator" className="border-y border-[var(--border-default)] bg-[#0F172A] text-white py-14 md:py-20">
          <div className="mx-auto max-w-[960px] px-4 md:px-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-6">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#86EFAC]">
                  <Sliders size={16} weight="bold" aria-hidden="true" />
                  Simulasi Biaya Operasional
                </div>
                <h2 className="mt-2 text-2xl md:text-3xl font-extrabold tracking-tight">
                  Cek seberapa kecil biaya langganan dibanding omzet outlet.
                </h2>
                <div className="mt-6">
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="pairs-slider" className="font-medium text-slate-300">
                      Rata-rata sepatu masuk per hari
                    </label>
                    <span className="font-ticket-mono text-lg font-bold text-[#86EFAC]">
                      {dailyPairs} pasang/hari
                    </span>
                  </div>
                  <input
                    id="pairs-slider"
                    type="range"
                    min={3}
                    max={50}
                    value={dailyPairs}
                    onChange={(e) => setDailyPairs(Number(e.target.value))}
                    className="mt-3 w-full accent-[#22C55E]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] font-ticket-mono text-slate-400">
                    <span>3 pasang</span>
                    <span>25 pasang</span>
                    <span>50 pasang</span>
                  </div>
                </div>

                {/* Editable Average Price per Pair */}
                <div className="mt-6">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <label htmlFor="price-per-pair" className="font-medium text-slate-300">
                      Rata-rata harga per pasang (Rp)
                    </label>
                    <span className="font-ticket-mono text-xs text-slate-400">
                      Bisa diubah
                    </span>
                  </div>
                  <input
                    id="price-per-pair"
                    type="number"
                    min={5000}
                    step={5000}
                    value={pricePerPair}
                    onChange={(e) => setPricePerPair(Number(e.target.value))}
                    className="mt-2 w-full min-h-[44px] rounded-[10px] border border-slate-700 bg-slate-900 px-3.5 text-sm font-ticket-mono font-semibold text-white"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[30000, 50000, 75000, 100000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPricePerPair(preset)}
                        className={`min-h-[34px] rounded-[8px] px-2.5 text-xs font-ticket-mono font-semibold transition-colors ${
                          pricePerPair === preset
                            ? "bg-[#22C55E] text-[#052E16]"
                            : "border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700"
                        }`}
                      >
                        Rp {(preset / 1000).toLocaleString("id-ID")}rb
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-6 rounded-[14px] border border-slate-700 bg-slate-900 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs text-slate-400">Estimasi volume (26 hari kerja)</span>
                  <span className="font-ticket-mono text-base font-bold">
                    {monthlyPairs} pasang/bulan
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs text-slate-400">
                    Asumsi omzet (Rp {safePricePerPair.toLocaleString("id-ID")}/pasang)
                  </span>
                  <span className="font-ticket-mono text-base font-bold text-[#86EFAC]">
                    Rp {estMonthlyRevenue.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Biaya Re-Kick Starter (Rp59.000)</span>
                  <span className="font-ticket-mono text-base font-bold text-white">
                    Hanya {costRatioPct}% omzet
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Cukup setara 1 sampai 2 pasang Deep Clean per bulan untuk merapikan seluruh nota, tracking, dan rekap kas outlet.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Transparent 2-Tier Pricing */}
        <section id="harga" className="bg-white py-16 md:py-24">
          <div className="mx-auto max-w-[960px] px-4 md:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  Harga langganan per outlet, jelas dari awal.
                </h2>
                <p className="mt-2 text-sm md:text-base text-[var(--ink-secondary)]">
                  Dua paket sesuai skala tim toko. Gratis coba 14 hari tanpa kartu kredit.
                </p>
              </div>

              <div
                role="group"
                aria-label="Pilih siklus tagihan"
                className="inline-flex rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-1 self-start"
              >
                <button
                  type="button"
                  onClick={() => setBilling("monthly")}
                  className={`min-h-[40px] rounded-[8px] px-3.5 text-xs font-semibold transition-colors ${
                    billing === "monthly"
                      ? "bg-[var(--ink-primary)] text-white"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  Bulanan
                </button>
                <button
                  type="button"
                  onClick={() => setBilling("yearly")}
                  className={`min-h-[40px] rounded-[8px] px-3.5 text-xs font-semibold transition-colors ${
                    billing === "yearly"
                      ? "bg-[var(--ink-primary)] text-white"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  Tahunan (Hemat 2 Bulan)
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Starter */}
              <div className="rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-canvas)] p-6 md:p-7 flex flex-col">
                <div className="text-sm font-bold text-[var(--ink-secondary)]">Starter</div>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-ticket-mono text-3xl font-bold">{starterPrice}</span>
                  <span className="text-xs text-[var(--ink-muted)]">/ bulan / outlet</span>
                </div>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  Untuk usaha cuci sepatu rumahan atau 1 outlet dengan 1 sampai 2 orang.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[var(--ink-primary)] flex-1">
                  {[
                    "Order & nota digital tanpa batas",
                    "Kirim nota & link tracking via WhatsApp (1 klik)",
                    "Halaman tracking publik tanpa login",
                    "Foto kondisi sepatu (simpan 60 hari)",
                    "Rekap kas harian/bulanan & catat pengeluaran",
                    "Maksimal 2 akun (Owner + 1 Staf)",
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check size={18} weight="bold" className="text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/app"
                  className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center rounded-[10px] border border-[var(--border-strong)] bg-white hover:bg-[var(--bg-subtle)] text-sm font-semibold text-[var(--ink-primary)] transition-colors"
                >
                  Mulai Trial Paket Starter
                </Link>
              </div>

              {/* Pro */}
              <div className="rounded-[14px] border-2 border-[var(--brand-primary)] bg-white p-6 md:p-7 flex flex-col shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--brand-primary)]">Pro</span>
                  <span className="rounded-[6px] bg-[var(--brand-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                    Untuk Outlet Ramai
                  </span>
                </div>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-ticket-mono text-3xl font-bold">{proPrice}</span>
                  <span className="text-xs text-[var(--ink-muted)]">/ bulan / outlet</span>
                </div>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  Untuk outlet dengan tim teknisi dan ingin notifikasi WA berjalan otomatis.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[var(--ink-primary)] flex-1">
                  {[
                    "Semua fitur paket Starter",
                    "Notifikasi WA otomatis saat status sepatu berubah",
                    "Custom logo & nama outlet di halaman tracking",
                    "Foto kondisi sepatu tersimpan 180 hari",
                    "Reminder otomatis sepatu mengendap >7 hari",
                    "Export rekap kas Excel/CSV & hingga 6 akun staf",
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check size={18} weight="bold" className="text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/app"
                  className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-sm font-bold text-white transition-colors"
                >
                  Mulai Trial Paket Pro
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Product-specific FAQ */}
        <section id="faq" className="mx-auto max-w-[760px] px-4 py-16 md:px-6 md:py-24">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Pertanyaan yang sering ditanyakan pemilik usaha cuci sepatu
          </h2>

          <div className="mt-8 divide-y divide-[var(--border-default)] border-y border-[var(--border-default)]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full min-h-[44px] items-center justify-between gap-4 text-left text-sm md:text-base font-semibold text-[var(--ink-primary)]"
                  >
                    <span>{item.q}</span>
                    <CaretDown
                      size={18}
                      weight="bold"
                      className={`shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 pb-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Compact Honest Footer */}
      <footer className="border-t border-[var(--border-default)] bg-white py-8">
        <div className="mx-auto flex max-w-[1160px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 md:px-6 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png?v=2"
              alt="Logo Re-Kick"
              width={24}
              height={24}
              className="h-6 w-6 object-contain shrink-0"
            />
            <span className="font-bold text-[var(--ink-primary)]">Re-Kick</span>
            <span>Operasional & Tracking Cuci Sepatu</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#harga" className="hover:text-[var(--ink-primary)]">
              Harga
            </a>
            <Link href="/t/RK-DEMO-01" className="hover:text-[var(--ink-primary)]">
              Demo Tracking
            </Link>
            <Link href="/app" className="hover:text-[var(--ink-primary)]">
              Buka Aplikasi
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
