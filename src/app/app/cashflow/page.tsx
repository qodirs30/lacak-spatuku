"use client";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  WhatsappLogo,
  Warning,
  ArrowDownLeft,
  ArrowUpRight,
  DownloadSimple,
} from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { PAYMENT_METHOD_LABEL, PaymentMethod } from "@/lib/types";
import {
  buildReceiptWaLink,
  daysSinceReady,
  formatDateShort,
  formatDateTime,
  formatRupiah,
  isOrderOverdue,
} from "@/lib/format";

type RangeKey = "today" | "week" | "month" | "all";

export default function CashflowPage() {
  const { data, hydrated, addExpense } = useReKickStore();
  const [range, setRange] = useState<RangeKey>("month");
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expCategory, setExpCategory] = useState("Bahan Cuci");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expDate, setExpDate] = useState(() => new Date().toISOString().slice(0, 10));

  const inRange = (isoOrDate: string) => {
    if (range === "all") return true;
    const d = new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return false;
    const now = new Date();
    if (range === "today") {
      return d.toDateString() === now.toDateString();
    }
    if (range === "week") {
      return now.getTime() - d.getTime() <= 7 * 24 * 60 * 60 * 1000;
    }
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  const filteredPayments = useMemo(
    () => data.payments.filter((p) => inRange(p.paidAt)),
    [data.payments, range]
  );

  const filteredExpenses = useMemo(
    () => data.expenses.filter((e) => inRange(e.expenseDate)),
    [data.expenses, range]
  );

  const totalIn = filteredPayments.reduce((s, p) => s + p.amount, 0);
  const totalOut = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const netCash = totalIn - totalOut;

  const byMethod: Record<PaymentMethod, number> = {
    cash: 0,
    qris: 0,
    transfer: 0,
  };
  for (const p of filteredPayments) {
    byMethod[p.method] += p.amount;
  }

  const totalReceivables = data.orders.reduce(
    (s, o) => s + Math.max(0, o.totalAmount - o.paidAmount),
    0
  );

  const overdueOrders = data.orders.filter(isOrderOverdue);
  const staleReadyOrders = data.orders.filter((o) => daysSinceReady(o) >= 7);

  const ledger = useMemo(() => {
    const rows = [
      ...filteredPayments.map((p) => ({
        id: p.id,
        type: "in" as const,
        title: `${p.orderCode} (${p.customerName})`,
        meta: PAYMENT_METHOD_LABEL[p.method],
        amount: p.amount,
        date: p.paidAt,
        href: `/app/orders/${encodeURIComponent(p.orderCode)}`,
      })),
      ...filteredExpenses.map((e) => ({
        id: e.id,
        type: "out" as const,
        title: e.description,
        meta: e.category,
        amount: e.amount,
        date: e.createdAt,
        href: null as string | null,
      })),
    ];
    return rows.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [filteredPayments, filteredExpenses]);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(expAmount);
    if (!expDesc.trim() || amount <= 0) return;
    addExpense({
      category: expCategory,
      description: expDesc.trim(),
      amount,
      expenseDate: expDate,
    });
    setExpDesc("");
    setExpAmount("");
    setShowExpenseForm(false);
  };

  const handleExportCsv = () => {
    const header = ["Tanggal", "Tipe", "Keterangan", "Metode/Kategori", "Nominal"];
    const rows = ledger.map((r) => [
      new Date(r.date).toISOString(),
      r.type === "in" ? "Masuk" : "Keluar",
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.meta.replace(/"/g, '""')}"`,
      r.type === "in" ? String(r.amount) : String(-r.amount),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekick-kas-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!hydrated) {
    return <div className="h-48 rounded-[14px] bg-[var(--bg-subtle)]" aria-busy="true" />;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] md:text-[26px] font-bold tracking-tight">
            Rekap Kas & Operasional
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Uang masuk nyata per metode bayar, pengeluaran bahan cuci, dan piutang belum lunas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ledger.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-4 text-sm font-semibold transition-colors"
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              Export CSV
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowExpenseForm((v) => !v)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-4 text-sm font-bold text-[var(--accent-ink)] transition-colors"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            Catat Pengeluaran
          </button>
        </div>
      </div>

      {/* Range Filter */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5" role="group" aria-label="Rentang waktu rekap kas">
        {(
          [
            { key: "today", label: "Hari Ini" },
            { key: "week", label: "7 Hari Terakhir" },
            { key: "month", label: "Bulan Ini" },
            { key: "all", label: "Semua" },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setRange(item.key)}
            className={`min-h-[40px] rounded-[8px] px-3.5 text-xs font-semibold transition-colors ${
              range === item.key
                ? "bg-[var(--accent-primary)] text-[var(--accent-ink)]"
                : "border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Expense Quick Form */}
      {showExpenseForm && (
        <form onSubmit={handleAddExpense} className="mt-4 ticket-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Catat Pengeluaran Operasional</h2>
            <button
              type="button"
              onClick={() => setShowExpenseForm(false)}
              className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Batal
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="exp-cat" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Kategori
              </label>
              <select
                id="exp-cat"
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
                className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="Bahan Cuci">Bahan Cuci</option>
                <option value="Listrik & Air">Listrik & Air</option>
                <option value="Gaji / Komisi">Gaji / Komisi</option>
                <option value="Kemasan & Tag">Kemasan & Tag</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="exp-desc" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Keterangan
              </label>
              <input
                id="exp-desc"
                type="text"
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                placeholder="Contoh: Beli cleaner 1L dan sikat soft"
                required
                className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="exp-amount" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Nominal (Rp)
              </label>
              <input
                id="exp-amount"
                type="number"
                min={500}
                step={500}
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="50000"
                required
                className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-ticket-mono"
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <input
              type="date"
              aria-label="Tanggal pengeluaran"
              value={expDate}
              onChange={(e) => setExpDate(e.target.value)}
              className="min-h-[42px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-ticket-mono"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-5 text-sm font-bold text-[var(--accent-ink)]"
            >
              Simpan Pengeluaran
            </button>
          </div>
        </form>
      )}

      {/* Primary Cash Summary (Hierarchical, not 4 equal generic cards) */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 ticket-card p-5">
          <div className="text-xs font-semibold text-[var(--ink-muted)]">
            Kas Bersih (Masuk dikurangi Pengeluaran)
          </div>
          <div className="mt-1 font-ticket-mono text-2xl md:text-3xl font-bold">
            {formatRupiah(netCash)}
          </div>

          <div className="mt-4 pt-4 ticket-divider grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <div className="text-[var(--ink-muted)]">Total Kas Masuk</div>
              <div className="mt-0.5 font-ticket-mono text-sm font-bold text-[var(--status-ready-ink)]">
                {formatRupiah(totalIn)}
              </div>
            </div>
            <div>
              <div className="text-[var(--ink-muted)]">Pengeluaran</div>
              <div className="mt-0.5 font-ticket-mono text-sm font-bold text-[var(--status-alert-ink)]">
                {formatRupiah(totalOut)}
              </div>
            </div>
            <div>
              <div className="text-[var(--ink-muted)]">Piutang Belum Lunas</div>
              <div className="mt-0.5 font-ticket-mono text-sm font-bold text-[var(--status-drying-ink)]">
                {formatRupiah(totalReceivables)}
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown per Payment Method */}
        <div className="lg:col-span-5 ticket-card p-5">
          <div className="text-xs font-semibold text-[var(--ink-muted)]">
            Rincian Kas Masuk per Metode
          </div>
          <dl className="mt-3 space-y-2.5 text-sm">
            {(["cash", "qris", "transfer"] as PaymentMethod[]).map((method) => (
              <div
                key={method}
                className="flex items-center justify-between border-b border-[var(--border-default)] pb-2 last:border-b-0 last:pb-0"
              >
                <dt className="text-[var(--ink-secondary)] font-medium">
                  {PAYMENT_METHOD_LABEL[method]}
                </dt>
                <dd className="font-ticket-mono font-bold">
                  {formatRupiah(byMethod[method])}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Operational Alerts: Overdue & Stale Ready Shoes */}
      {(overdueOrders.length > 0 || staleReadyOrders.length > 0) && (
        <section className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {overdueOrders.length > 0 && (
            <div className="rounded-[14px] border border-[#FECACA] bg-[var(--status-alert-bg)] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--status-alert-ink)]">
                <Warning size={16} weight="fill" aria-hidden="true" />
                {overdueOrders.length} Order Melewati Estimasi Selesai
              </div>
              <ul className="mt-3 space-y-2">
                {overdueOrders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] rounded-[8px] px-3 py-2 border border-[var(--status-alert-ink)]/30">
                    <Link
                      href={`/app/orders/${encodeURIComponent(o.orderCode)}`}
                      className="font-semibold hover:underline"
                    >
                      <span className="font-ticket-mono">{o.orderCode}</span> {o.customerName}
                    </Link>
                    <span className="text-[var(--status-alert-ink)] font-ticket-mono">
                      Est. {formatDateShort(o.estimatedDoneAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {staleReadyOrders.length > 0 && (
            <div className="rounded-[14px] border border-[#FDE68A] bg-[var(--status-drying-bg)] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--status-drying-ink)]">
                <Warning size={16} weight="fill" aria-hidden="true" />
                {staleReadyOrders.length} Sepatu Siap Diambil &gt;7 Hari
              </div>
              <ul className="mt-3 space-y-2">
                {staleReadyOrders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] rounded-[8px] px-3 py-2 border border-[var(--status-drying-ink)]/30">
                    <Link
                      href={`/app/orders/${encodeURIComponent(o.orderCode)}`}
                      className="font-semibold hover:underline truncate"
                    >
                      <span className="font-ticket-mono">{o.orderCode}</span> {o.customerName} ({daysSinceReady(o)} hr)
                    </Link>
                    <a
                      href={buildReceiptWaLink(o, data.outlet, "reminder")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-[6px] bg-[#15803D] px-2.5 py-1 text-[11px] font-semibold text-white shrink-0"
                    >
                      <WhatsappLogo size={13} weight="fill" aria-hidden="true" />
                      Ingatkan
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Cash Ledger */}
      <section className="mt-6 ticket-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-default)]">
          <h2 className="text-base font-bold">Buku Kas Kronologis</h2>
        </div>

        {ledger.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--ink-secondary)]">
            Belum ada transaksi kas masuk atau pengeluaran pada rentang waktu ini.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border-default)]">
            {ledger.map((row) => (
              <li
                key={row.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] ${
                      row.type === "in"
                        ? "bg-[var(--status-ready-bg)] text-[var(--status-ready-ink)]"
                        : "bg-[var(--status-alert-bg)] text-[var(--status-alert-ink)]"
                    }`}
                  >
                    {row.type === "in" ? (
                      <ArrowDownLeft size={16} weight="bold" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    {row.href ? (
                      <Link href={row.href} className="font-semibold hover:underline block truncate">
                        {row.title}
                      </Link>
                    ) : (
                      <div className="font-semibold truncate">{row.title}</div>
                    )}
                    <div className="text-xs text-[var(--ink-muted)]">
                      {row.meta} | {formatDateTime(row.date)}
                    </div>
                  </div>
                </div>

                <div
                  className={`font-ticket-mono text-sm font-bold shrink-0 ${
                    row.type === "in"
                      ? "text-[var(--status-ready-ink)]"
                      : "text-[var(--status-alert-ink)]"
                  }`}
                >
                  {row.type === "in" ? "+" : "-"}
                  {formatRupiah(row.amount)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
