"use client";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  WhatsappLogo,
  Printer,
  Copy,
  Check,
  Camera,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Trash,
} from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  OrderStatus,
  PaymentMethod,
} from "@/lib/types";
import {
  buildReceiptWaLink,
  buildTrackingUrl,
  compressImageToWebP,
  formatDateShort,
  formatDateTime,
  formatRupiah,
} from "@/lib/format";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const router = useRouter();
  const decodedCode = decodeURIComponent(code);
  const { data, hydrated, advanceStatus, recordPayment, addAfterPhoto, deleteOrder } =
    useReKickStore();

  const order = useMemo(
    () => data.orders.find((o) => o.orderCode === decodedCode),
    [data.orders, decodedCode]
  );

  const [copied, setCopied] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("qris");
  const [photoBusyId, setPhotoBusyId] = useState<string | null>(null);

  if (!hydrated) {
    return <div className="h-48 rounded-[14px] bg-[var(--bg-subtle)]" aria-busy="true" />;
  }

  if (!order) {
    return (
      <div className="ticket-card p-8 text-center">
        <h1 className="text-lg font-bold">Order {decodedCode} tidak ditemukan</h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Pastikan kode order benar atau kembali ke papan antrean.
        </p>
        <Link
          href="/app"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--ink-primary)] px-5 text-sm font-semibold text-white"
        >
          Kembali ke Papan Order
        </Link>
      </div>
    );
  }

  const remaining = Math.max(0, order.totalAmount - order.paidAmount);
  const trackingUrl = buildTrackingUrl(order.orderCode);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = payAmount ? Number(payAmount) : remaining;
    if (amount <= 0) return;
    recordPayment(order.id, amount, payMethod);
    setPayAmount("");
  };

  const handleAfterPhoto = async (itemId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoBusyId(itemId);
    try {
      const webp = await compressImageToWebP(files[0]);
      addAfterPhoto(order.id, itemId, webp);
    } finally {
      setPhotoBusyId(null);
    }
  };

  return (
    <div>
      {/* Top Action Bar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/app"
            aria-label="Kembali ke daftar order"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
          >
            <ArrowLeft size={18} weight="bold" aria-hidden="true" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-ticket-mono text-xl md:text-2xl font-bold">
                {order.orderCode}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              Masuk {formatDateTime(order.createdAt)} | Est. selesai {formatDateShort(order.estimatedDoneAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={buildReceiptWaLink(
              order,
              data.outlet,
              order.status === "ready" ? "ready" : "receipt"
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-[#15803D] hover:bg-[#166534] px-4 text-xs font-semibold text-white transition-colors"
          >
            <WhatsappLogo size={16} weight="fill" aria-hidden="true" />
            {order.status === "ready" ? "Kirim Info Siap Diambil" : "Kirim Nota WA"}
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold"
          >
            {copied ? <Check size={16} weight="bold" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? "Link Disalin" : "Salin Link"}
          </button>

          <Link
            href={`/t/${encodeURIComponent(order.orderCode)}`}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold"
          >
            <span>Lihat Tracking</span>
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold"
          >
            <Printer size={16} aria-hidden="true" />
            Cetak 58mm
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Hapus order ${order.orderCode} beserta riwayat pembayarannya?`)) {
                deleteOrder(order.id);
                router.push("/app");
              }
            }}
            aria-label={`Hapus order ${order.orderCode}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[var(--status-alert-ink)]/30 bg-[var(--status-alert-bg)] px-3.5 text-xs font-semibold text-[var(--status-alert-ink)]"
          >
            <Trash size={15} aria-hidden="true" />
            Hapus
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="no-print mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Items + Status Picker */}
        <div className="lg:col-span-7 space-y-5">
          {/* Update Status Stepper */}
          <section className="ticket-card p-5">
            <h2 className="text-sm font-bold text-[var(--ink-secondary)]">
              Ubah Status Pengerjaan
            </h2>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ORDER_STATUS_FLOW.map((st: OrderStatus) => {
                const isCurrent = order.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => advanceStatus(order.id, st)}
                    className={`min-h-[44px] rounded-[10px] px-3 text-xs font-semibold transition-colors ${
                      isCurrent
                        ? "bg-[var(--accent-primary)] text-[var(--accent-ink)]"
                        : "border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)]"
                    }`}
                  >
                    {ORDER_STATUS_META[st].shortLabel}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Shoe Items & Before/After Photos */}
          <section className="ticket-card p-5">
            <h2 className="text-base font-bold">
              Daftar Sepatu ({order.items.length} pasang)
            </h2>

            <div className="mt-4 space-y-4">
              {order.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold">
                        {idx + 1}. {item.shoeBrand} {item.shoeColor}
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)]">
                        Layanan: {item.serviceName}
                      </div>
                      {item.conditionNotes && (
                        <div className="mt-1 text-xs text-[var(--ink-muted)]">
                          Kondisi awal: {item.conditionNotes}
                        </div>
                      )}
                    </div>
                    <div className="font-ticket-mono text-sm font-bold shrink-0">
                      {formatRupiah(item.price)}
                    </div>
                  </div>

                  {/* Photos */}
                  <div className="mt-3 pt-3 border-t border-dashed border-[var(--border-ticket)] grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] font-semibold text-[var(--ink-muted)] mb-1.5">
                        Foto Sebelum ({item.beforePhotos.length})
                      </div>
                      {item.beforePhotos.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {item.beforePhotos.map((src, i) => (
                            <img
                              key={i}
                              src={src}
                              alt={`Sebelum ${item.shoeBrand}`}
                              width={64}
                              height={64}
                              className="h-16 w-16 rounded-[8px] object-cover border border-[var(--border-default)]"
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-[var(--ink-muted)]">Tidak ada foto awal</div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                          Foto Hasil ({item.afterPhotos.length})
                        </span>
                        <label
                          htmlFor={`after-${item.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                        >
                          <Camera size={14} weight="bold" aria-hidden="true" />
                          {photoBusyId === item.id ? "Memproses..." : "Tambah Foto Hasil"}
                        </label>
                        <input
                          id={`after-${item.id}`}
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="sr-only"
                          onChange={(e) => handleAfterPhoto(item.id, e.target.files)}
                        />
                      </div>
                      {item.afterPhotos.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {item.afterPhotos.map((src, i) => (
                            <img
                              key={i}
                              src={src}
                              alt={`Hasil ${item.shoeBrand}`}
                              width={64}
                              height={64}
                              className="h-16 w-16 rounded-[8px] object-cover border border-[var(--border-default)]"
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-[var(--ink-muted)]">Belum diunggah</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Customer, Payment, Timeline */}
        <div className="lg:col-span-5 space-y-5">
          {/* Customer & Payment */}
          <section className="ticket-card overflow-hidden">
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-[var(--ink-muted)]">Pelanggan</div>
                  <div className="text-base font-bold">{order.customerName}</div>
                  <div className="font-ticket-mono text-xs text-[var(--ink-secondary)]">
                    {order.customerPhone}
                  </div>
                </div>
                <PaymentStatusBadge status={order.paymentStatus} remaining={remaining} />
              </div>
              {order.notes && (
                <p className="mt-3 rounded-[8px] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
                  Catatan: {order.notes}
                </p>
              )}
            </div>

            <div className="ticket-divider bg-[var(--bg-subtle)]/60 p-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--ink-secondary)]">Total Tagihan</span>
                <span className="font-ticket-mono font-bold">{formatRupiah(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-secondary)]">Sudah Dibayar</span>
                <span className="font-ticket-mono font-semibold text-[var(--status-ready-ink)]">
                  {formatRupiah(order.paidAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--border-default)]">
                <span className="font-semibold">Sisa Bayar</span>
                <span className="font-ticket-mono text-base font-bold">
                  {formatRupiah(remaining)}
                </span>
              </div>
            </div>

            {remaining > 0 && (
              <form onSubmit={handlePaySubmit} className="ticket-divider p-5 space-y-3">
                <h3 className="text-xs font-bold text-[var(--ink-secondary)]">
                  Catat Pelunasan / Tambahan Bayar
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="pay-amount" className="sr-only">
                      Nominal pembayaran
                    </label>
                    <input
                      id="pay-amount"
                      type="number"
                      min={1000}
                      max={remaining}
                      step={1000}
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      placeholder={String(remaining)}
                      className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-ticket-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="pay-method" className="sr-only">
                      Metode pembayaran
                    </label>
                    <select
                      id="pay-method"
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                      className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                    >
                      <option value="qris">QRIS</option>
                      <option value="cash">Tunai</option>
                      <option value="transfer">Transfer</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-sm font-bold text-[var(--accent-ink)] transition-colors"
                >
                  Catat Pembayaran ({formatRupiah(payAmount ? Number(payAmount) : remaining)})
                </button>
              </form>
            )}
          </section>

          {/* Status Timeline */}
          <section className="ticket-card p-5">
            <h2 className="text-sm font-bold text-[var(--ink-secondary)]">
              Riwayat Status
            </h2>
            <ol className="mt-4 space-y-3">
              {order.statusLogs.map((log, idx) => {
                const isLatest = idx === order.statusLogs.length - 1;
                return (
                  <li key={`${log.status}-${idx}`} className="flex items-start justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2">
                      {isLatest ? (
                        <CheckCircle size={16} weight="fill" className="text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <Clock size={16} className="text-[var(--ink-muted)] shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div>
                        <div className="font-semibold text-[var(--ink-primary)]">
                          {ORDER_STATUS_META[log.status].label}
                        </div>
                        {log.note && (
                          <div className="text-[var(--ink-muted)]">{log.note}</div>
                        )}
                      </div>
                    </div>
                    <span className="font-ticket-mono text-[11px] text-[var(--ink-muted)] shrink-0">
                      {formatDateTime(log.changedAt)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>

      {/* Thermal 58mm Printable Ticket */}
      <div className="hidden print-only-ticket font-ticket-mono text-[11px] leading-snug text-black">
        <div className="text-center font-bold text-sm">{data.outlet.name}</div>
        <div className="text-center text-[10px]">{data.outlet.address}</div>
        <div className="text-center text-[10px]">WA: {data.outlet.phone}</div>
        <div className="my-2 border-t border-dashed border-black" />
        <div>Kode: {order.orderCode}</div>
        <div>Tgl : {formatDateTime(order.createdAt)}</div>
        <div>Nama: {order.customerName}</div>
        <div>Est : {formatDateShort(order.estimatedDoneAt)}</div>
        <div className="my-2 border-t border-dashed border-black" />
        {order.items.map((item, idx) => (
          <div key={item.id} className="mb-1">
            <div>
              {idx + 1}. {item.shoeBrand} ({item.serviceName})
            </div>
            <div className="text-right">{formatRupiah(item.price)}</div>
          </div>
        ))}
        <div className="my-2 border-t border-dashed border-black" />
        <div className="flex justify-between font-bold">
          <span>TOTAL</span>
          <span>{formatRupiah(order.totalAmount)}</span>
        </div>
        <div className="flex justify-between">
          <span>DIBAYAR</span>
          <span>{formatRupiah(order.paidAmount)}</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>SISA</span>
          <span>{formatRupiah(remaining)}</span>
        </div>
        <div className="my-2 border-t border-dashed border-black" />
        <div className="text-[9px]">{data.outlet.termsText}</div>
        <div className="mt-2 text-center text-[9px]">Cek status: {trackingUrl}</div>
      </div>
    </div>
  );
}
