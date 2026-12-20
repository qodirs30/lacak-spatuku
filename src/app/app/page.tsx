"use client";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  MagnifyingGlass,
  WhatsappLogo,
  ArrowRight,
  ArrowUpRight,
  Plus,
  ClockCountdown,
  Database,
} from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import {
  ORDER_STATUS_META,
  OrderStatus,
} from "@/lib/types";
import {
  buildReceiptWaLink,
  daysSinceReady,
  formatDateShort,
  formatRupiah,
  isOrderOverdue,
} from "@/lib/format";
import { getNextStatus } from "@/lib/store";

type FilterTab = "all" | OrderStatus;

const STATUS_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "received", label: "Diterima" },
  { key: "cleaning", label: "Dikerjakan" },
  { key: "drying", label: "Pengeringan" },
  { key: "qc", label: "QC" },
  { key: "ready", label: "Siap Diambil" },
  { key: "picked_up", label: "Selesai" },
];

export default function OrdersBoardPage() {
  const { data, hydrated, advanceStatus, loadSampleData } = useReKickStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterTab>("all");

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      all: data.orders.length,
      received: 0,
      cleaning: 0,
      drying: 0,
      qc: 0,
      ready: 0,
      picked_up: 0,
    };
    for (const o of data.orders) {
      map[o.status] += 1;
    }
    return map;
  }, [data.orders]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!q) return true;
      const inItems = order.items.some(
        (i) =>
          i.shoeBrand.toLowerCase().includes(q) ||
          i.serviceName.toLowerCase().includes(q)
      );
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        inItems
      );
    });
  }, [data.orders, query, statusFilter]);

  if (!hydrated) {
    return (
      <div aria-busy="true" aria-label="Memuat daftar order">
        <div className="h-8 w-48 rounded bg-[var(--bg-subtle)]" />
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] md:text-[26px] font-extrabold tracking-tight">
            Papan Antrean Order
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            {data.orders.length} total order tercatat di {data.outlet.name}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {data.orders.length === 0 && (
            <button
              type="button"
              onClick={loadSampleData}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-4 text-sm font-semibold text-[var(--ink-primary)] transition-colors"
            >
              <Database size={18} weight="regular" aria-hidden="true" />
              Muat Data Contoh
            </button>
          )}
        </div>
      </div>

      {/* Live Operational KPI Strip (Real derived metrics only) */}
      {data.orders.length > 0 && (
        <section
          aria-label="Ringkasan antrean aktif"
          className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="text-xs font-medium text-[var(--ink-muted)]">Antrean Aktif</div>
            <div className="mt-1 font-ticket-mono text-xl font-bold text-[var(--ink-primary)]">
              {counts.received + counts.cleaning + counts.drying + counts.qc}
            </div>
          </div>
          <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="text-xs font-medium text-[var(--ink-muted)]">Siap Diambil</div>
            <div className="mt-1 font-ticket-mono text-xl font-bold text-[var(--status-ready-ink)]">
              {counts.ready}
            </div>
          </div>
          <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="text-xs font-medium text-[var(--ink-muted)]">Telat Deadline</div>
            <div className="mt-1 font-ticket-mono text-xl font-bold text-[var(--status-alert-ink)]">
              {data.orders.filter(isOrderOverdue).length}
            </div>
          </div>
          <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="text-xs font-medium text-[var(--ink-muted)]">Total Piutang</div>
            <div className="mt-1 font-ticket-mono text-lg font-bold text-[var(--status-drying-ink)] truncate">
              {formatRupiah(
                data.orders.reduce((s, o) => s + Math.max(0, o.totalAmount - o.paidAmount), 0)
              )}
            </div>
          </div>
        </section>
      )}

      {/* Search & Status Tabs */}
      <div className="mt-5 space-y-3">
        <div className="relative">
          <MagnifyingGlass
            size={18}
            weight="regular"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <label htmlFor="order-search" className="sr-only">
            Cari kode order, nama pelanggan, nomor WA, atau merek sepatu
          </label>
          <input
            id="order-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode order (RK-...), nama, WA, atau merek sepatu"
            className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-10 pr-4 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter status order"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[8px] px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-ink)]"
                    : "border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-ticket-mono text-[11px] ${
                    active ? "opacity-80" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List or Empty State */}
      {data.orders.length === 0 ? (
        <div className="mt-6 ticket-card p-8 text-center">
          <h2 className="text-base font-bold">Belum ada order sepatu yang masuk</h2>
          <p className="mt-2 mx-auto max-w-[420px] text-sm text-[var(--ink-secondary)]">
            Catat sepatu pertama yang masuk di counter untuk membuat nota digital WhatsApp dan link tracking pelanggan.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/app/orders/new"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-5 text-sm font-bold text-[var(--accent-ink)] transition-colors"
            >
              <Plus size={18} weight="bold" aria-hidden="true" />
              Buat Order Baru
            </Link>
            <button
              type="button"
              onClick={loadSampleData}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-5 text-sm font-semibold text-[var(--ink-primary)] transition-colors"
            >
              Muat 3 Contoh Order
            </button>
          </div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="mt-6 ticket-card p-7 text-center">
          <h2 className="text-base font-bold">Tidak ada order yang cocok</h2>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Coba ganti filter status atau hapus kata kunci pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredOrders.map((order) => {
            const overdue = isOrderOverdue(order);
            const staleDays = daysSinceReady(order);
            const remaining = Math.max(0, order.totalAmount - order.paidAmount);
            const nextStatus = getNextStatus(order.status);
            const meta = ORDER_STATUS_META[order.status];
            const waMode =
              order.status === "ready"
                ? staleDays >= 7
                  ? "reminder"
                  : "ready"
                : "receipt";

            return (
              <article key={order.id} className="ticket-card flex flex-col overflow-hidden">
                {/* Ticket Header */}
                <div className="flex items-center justify-between gap-2 px-4 py-3.5 md:px-5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Link
                      href={`/app/orders/${encodeURIComponent(order.orderCode)}`}
                      className="font-ticket-mono text-sm font-bold text-[var(--ink-primary)] hover:text-[var(--accent-primary)] transition-colors"
                    >
                      {order.orderCode}
                    </Link>
                    <PaymentStatusBadge status={order.paymentStatus} remaining={remaining} />
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                {/* Ticket Body */}
                <div className="ticket-divider px-4 py-3.5 md:px-5 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/app/orders/${encodeURIComponent(order.orderCode)}`}
                        className="text-base font-bold hover:underline block truncate"
                      >
                        {order.customerName}
                      </Link>
                      <div className="font-ticket-mono text-xs text-[var(--ink-muted)]">
                        {order.customerPhone}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-ticket-mono text-sm font-bold">
                        {formatRupiah(order.totalAmount)}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {order.items.length} pasang
                      </div>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1.5">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-baseline justify-between gap-2 text-sm"
                      >
                        <span className="text-[var(--ink-primary)] truncate">
                          <span className="font-medium">{item.shoeBrand}</span>
                          {item.shoeColor ? ` ${item.shoeColor}` : ""}
                          <span className="text-[var(--ink-muted)]"> ({item.serviceName})</span>
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 font-medium ${
                        overdue
                          ? "bg-[var(--status-alert-bg)] text-[var(--status-alert-ink)] font-semibold"
                          : "bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                      }`}
                    >
                      <ClockCountdown size={14} weight="bold" aria-hidden="true" />
                      {overdue
                        ? `Telat (Est. ${formatDateShort(order.estimatedDoneAt)})`
                        : `Est. ${formatDateShort(order.estimatedDoneAt)}`}
                    </span>

                    {staleDays >= 7 && (
                      <span className="inline-flex items-center rounded-[6px] bg-[var(--status-drying-bg)] px-2 py-0.5 font-semibold text-[var(--status-drying-ink)]">
                        Belum diambil {staleDays} hari
                      </span>
                    )}
                  </div>
                </div>

                {/* Ticket Footer Actions */}
                <div className="ticket-divider bg-[var(--bg-subtle)]/60 px-4 py-3 md:px-5 flex flex-wrap items-center gap-2">
                  {nextStatus && meta.nextLabel && (
                    <button
                      type="button"
                      onClick={() => advanceStatus(order.id, nextStatus)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-3 text-xs font-bold text-[var(--accent-ink)] transition-colors"
                    >
                      <span>{meta.nextLabel}</span>
                      <ArrowRight size={14} weight="bold" aria-hidden="true" />
                    </button>
                  )}

                  <a
                    href={buildReceiptWaLink(order, data.outlet, waMode)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[10px] border border-[var(--status-ready-ink)]/40 bg-[var(--status-ready-bg)] hover:opacity-90 px-3 text-xs font-semibold text-[var(--status-ready-ink)] transition-opacity"
                  >
                    <WhatsappLogo size={16} weight="fill" aria-hidden="true" />
                    <span>{waMode === "ready" ? "Info Siap" : waMode === "reminder" ? "Ingatkan WA" : "Nota WA"}</span>
                  </a>

                  <Link
                    href={`/t/${encodeURIComponent(order.orderCode)}`}
                    aria-label={`Buka halaman tracking ${order.orderCode}`}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--ink-primary)] transition-colors"
                  >
                    <span>Tracking</span>
                    <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
