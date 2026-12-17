"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  WhatsappLogo,
  CheckCircle,
  Clock,
  MapPin,
  Record as RecordIcon,
} from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { OrderStatusBadge } from "@/components/StatusBadge";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  OutletProfile,
  ShoeOrder,
} from "@/lib/types";
import { createDemoOrder } from "@/lib/store";
import { fetchPublicOrderByCode } from "@/lib/cloudSync";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  formatDateShort,
  formatDateTime,
  formatRupiah,
  normalizeWaPhone,
} from "@/lib/format";

export default function PublicTrackingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const decodedCode = decodeURIComponent(code);
  const { data, hydrated } = useReKickStore();

  const [cloudResult, setCloudResult] = useState<{
    order: ShoeOrder;
    outlet: OutletProfile;
  } | null>(null);
  const [cloudLoading, setCloudLoading] = useState(() => isSupabaseConfigured());

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCloudLoading(false);
      return;
    }
    let active = true;
    setCloudLoading(true);
    void fetchPublicOrderByCode(decodedCode).then((res) => {
      if (!active) return;
      setCloudResult(res);
      setCloudLoading(false);
    });
    return () => {
      active = false;
    };
  }, [decodedCode]);

  const order = useMemo(() => {
    if (cloudResult?.order) return cloudResult.order;
    const found = data.orders.find((o) => o.orderCode === decodedCode);
    if (found) return found;
    if (decodedCode.toUpperCase() === "RK-DEMO-01") {
      return createDemoOrder();
    }
    return null;
  }, [cloudResult, data.orders, decodedCode]);

  const activeOutlet = cloudResult?.outlet ?? data.outlet;

  if (!hydrated || cloudLoading) {
    return (
      <main className="min-h-screen bg-[var(--bg-canvas)] px-4 py-8">
        <div className="mx-auto max-w-[480px] h-96 rounded-[14px] bg-[var(--bg-subtle)]" aria-busy="true" />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-screen bg-[var(--bg-canvas)] px-4 py-12">
        <div className="mx-auto max-w-[460px] ticket-card p-7 text-center">
          <div className="font-ticket-mono text-sm font-bold text-[var(--ink-muted)]">
            {decodedCode}
          </div>
          <h1 className="mt-2 text-lg font-bold">Kode order tidak ditemukan</h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Periksa kembali link nota digital dari WhatsApp outlet atau hubungi admin toko.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--ink-primary)] px-5 text-sm font-semibold text-white"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>
    );
  }

  const remaining = Math.max(0, order.totalAmount - order.paidAmount);
  const currentStepIdx = ORDER_STATUS_FLOW.indexOf(order.status);
  const statusMeta = ORDER_STATUS_META[order.status];

  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] px-4 py-6 md:py-10">
      <div className="mx-auto max-w-[480px]">
        {/* Hangtag Ticket Container */}
        <article className="ticket-card overflow-hidden">
          {/* Outlet Header */}
          <header className="px-5 py-4 bg-[var(--bg-surface)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-bold">{activeOutlet.name}</div>
                {activeOutlet.address && (
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                    <MapPin size={13} aria-hidden="true" />
                    <span>{activeOutlet.address}</span>
                  </div>
                )}
              </div>
              <img
                src="/logo.png?v=2"
                alt="Logo Re-Kick"
                width={32}
                height={32}
                className="h-8 w-8 object-contain shrink-0"
              />
            </div>
          </header>

          {/* Primary Focal Point: Order Code & Current Status */}
          <section className="ticket-divider px-5 py-5 bg-[var(--bg-canvas)]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-[var(--ink-muted)]">
                  Kode Order
                </div>
                <h1 className="font-ticket-mono text-2xl font-bold tracking-tight">
                  {order.orderCode}
                </h1>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            {/* Visual Progress Bar */}
            <div className="mt-3.5">
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      ((currentStepIdx + 1) / ORDER_STATUS_FLOW.length) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <p className="mt-2.5 text-sm text-[var(--ink-secondary)]">
              {statusMeta.description}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
              <span>Pelanggan: {order.customerName}</span>
              <span className="font-ticket-mono shrink-0">
                Est. {formatDateShort(order.estimatedDoneAt)}
              </span>
            </div>
          </section>

          {/* Real Progress Timeline */}
          <section className="ticket-divider px-5 py-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Progres Pengerjaan
            </h2>
            <ol className="mt-4 space-y-3">
              {ORDER_STATUS_FLOW.map((step, idx) => {
                const completed = idx < currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                const log = [...order.statusLogs]
                  .reverse()
                  .find((l) => l.status === step);

                return (
                  <li key={step} className="flex items-start justify-between gap-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      {completed ? (
                        <CheckCircle
                          size={18}
                          weight="fill"
                          className="text-[var(--status-ready-ink)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : isCurrent ? (
                        <RecordIcon
                          size={18}
                          weight="fill"
                          className="text-[var(--accent-primary)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <Clock
                          size={18}
                          className="text-slate-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <div
                          className={
                            isCurrent
                              ? "font-bold text-[var(--ink-primary)]"
                              : completed
                                ? "font-medium text-[var(--ink-secondary)]"
                                : "text-[var(--ink-muted)]"
                          }
                        >
                          {ORDER_STATUS_META[step].label}
                        </div>
                        {log?.note && (
                          <div className="text-xs text-[var(--ink-muted)]">
                            {log.note}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="font-ticket-mono text-[11px] text-[var(--ink-muted)] shrink-0">
                      {log ? formatDateTime(log.changedAt) : "-"}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Shoe Details & Photos */}
          <section className="ticket-divider px-5 py-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Detail Sepatu ({order.items.length} pasang)
            </h2>
            <div className="mt-3 space-y-3.5">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2 text-sm">
                    <div>
                      <div className="font-bold">
                        {item.shoeBrand} {item.shoeColor}
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)]">
                        {item.serviceName}
                      </div>
                    </div>
                    <span className="font-ticket-mono text-sm font-semibold shrink-0">
                      {formatRupiah(item.price)}
                    </span>
                  </div>

                  {item.conditionNotes && (
                    <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                      Catatan awal: {item.conditionNotes}
                    </p>
                  )}

                  {(item.beforePhotos.length > 0 || item.afterPhotos.length > 0) && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {item.beforePhotos.map((src, idx) => (
                        <div key={`b-${idx}`} className="text-center">
                          <img
                            src={src}
                            alt={`Kondisi awal ${item.shoeBrand}`}
                            width={72}
                            height={72}
                            className="h-[72px] w-[72px] rounded-[8px] object-cover border border-[var(--border-default)]"
                          />
                          <span className="text-[10px] text-[var(--ink-muted)]">Sebelum</span>
                        </div>
                      ))}
                      {item.afterPhotos.map((src, idx) => (
                        <div key={`a-${idx}`} className="text-center">
                          <img
                            src={src}
                            alt={`Hasil cuci ${item.shoeBrand}`}
                            width={72}
                            height={72}
                            className="h-[72px] w-[72px] rounded-[8px] object-cover border border-[var(--border-default)]"
                          />
                          <span className="text-[10px] text-[var(--status-ready-ink)] font-semibold">
                            Sesudah
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Payment Summary */}
          <section className="ticket-divider bg-[#FAF9F6] px-5 py-4 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--ink-secondary)]">Total</span>
              <span className="font-ticket-mono font-bold">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[var(--ink-muted)]">Sudah dibayar</span>
              <span className="font-ticket-mono font-semibold text-[var(--status-ready-ink)]">
                {formatRupiah(order.paidAmount)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--border-default)]">
              <span className="font-semibold">Sisa saat ambil</span>
              <span className="font-ticket-mono text-base font-bold">
                {remaining === 0 ? "LUNAS" : formatRupiah(remaining)}
              </span>
            </div>
          </section>

          {/* Outlet WA Contact & Terms */}
          <footer className="ticket-divider px-5 py-4 space-y-3">
            <a
              href={`https://wa.me/${normalizeWaPhone(activeOutlet.phone)}?text=${encodeURIComponent(
                `Halo ${activeOutlet.name}, saya ingin menanyakan order ${order.orderCode}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#15803D] hover:bg-[#166534] text-sm font-semibold text-white transition-colors"
            >
              <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
              Chat {activeOutlet.name} via WhatsApp
            </a>
            <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
              {activeOutlet.termsText}
            </p>
          </footer>
        </article>

        {/* Subtle Viral Loop Footer */}
        <p className="mt-5 text-center text-xs text-[var(--ink-muted)]">
          Nota digital oleh{" "}
          <Link href="/" className="font-semibold text-[var(--ink-primary)] underline">
            Re-Kick
          </Link>
          . Punya usaha cuci sepatu? Coba gratis 14 hari.
        </p>
      </div>
    </main>
  );
}
