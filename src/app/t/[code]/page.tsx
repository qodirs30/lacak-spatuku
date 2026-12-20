"use client";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  WhatsappLogo,
  CheckCircle,
  MapPin,
  ShareNetwork,
  Copy,
  Check,
  Info,
  User,
  CalendarBlank,
  Tag,
  TrayArrowDown,
  PaintBrush,
  Wind,
  ShieldCheck,
  Package,
  Handshake,
} from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { OrderStatusBadge } from "@/components/StatusBadge";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  OrderStatus,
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

const STEP_ICONS: Record<
  OrderStatus,
  React.ComponentType<{
    size?: number;
    weight?: "regular" | "bold" | "fill";
    className?: string;
    "aria-hidden"?: boolean | "true" | "false";
  }>
> = {
  received: TrayArrowDown,
  cleaning: PaintBrush,
  drying: Wind,
  qc: ShieldCheck,
  ready: Package,
  picked_up: Handshake,
};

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
  const [copiedCode, setCopiedCode] = useState(false);
  const [sharedNotice, setSharedNotice] = useState(false);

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

  const handleCopyCode = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.orderCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    if (!order || typeof window === "undefined") return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Tracking ${order.orderCode} - ${activeOutlet.name}`,
          text: `Pantau status cuci sepatu ${order.orderCode} di ${activeOutlet.name}`,
          url,
        });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSharedNotice(true);
      setTimeout(() => setSharedNotice(false), 1800);
    } catch {
      // ignore
    }
  };

  if (!hydrated || cloudLoading) {
    return (
      <main className="min-h-[100dvh] bg-[#F1F5F9] px-4 py-6">
        <div className="mx-auto max-w-[460px] space-y-4" aria-busy="true" aria-label="Memuat status order">
          <div className="h-14 rounded-2xl bg-slate-200/80" />
          <div className="h-52 rounded-2xl bg-white border border-slate-200" />
          <div className="h-64 rounded-2xl bg-white border border-slate-200" />
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-[100dvh] bg-[#F1F5F9] px-4 py-12 flex items-center justify-center">
        <div className="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <div className="font-ticket-mono text-sm font-bold text-slate-500">
            {decodedCode}
          </div>
          <h1 className="mt-2 text-lg font-bold text-slate-900">
            Kode order tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Periksa kembali link nota digital dari WhatsApp outlet atau hubungi admin toko.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 hover:bg-slate-800 px-5 text-sm font-semibold text-white transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>
    );
  }

  const remaining = Math.max(0, order.totalAmount - order.paidAmount);
  const currentStepIdx = ORDER_STATUS_FLOW.indexOf(order.status);
  const currentStepNumber = currentStepIdx + 1;
  const totalSteps = ORDER_STATUS_FLOW.length;
  const statusMeta = ORDER_STATUS_META[order.status];
  const isFinished = order.status === "ready" || order.status === "picked_up";

  const mapsQuery = activeOutlet.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${activeOutlet.name} ${activeOutlet.address}`
      )}`
    : null;

  return (
    <main className="min-h-[100dvh] bg-[#F1F5F9] text-slate-900 px-4 py-5 pb-10">
      <div className="mx-auto max-w-[460px] space-y-4">
        {/* Top Store Header */}
        <header className="flex items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
              <img
                src="/logo.png?v=2"
                alt={`Logo ${activeOutlet.name}`}
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold tracking-tight text-slate-900 truncate">
                {activeOutlet.name}
              </div>
              {activeOutlet.address &&
                (mapsQuery ? (
                  <a
                    href={mapsQuery}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-600 hover:text-[#2563EB] transition-colors max-w-full"
                  >
                    <MapPin size={13} weight="bold" className="shrink-0 text-slate-500" aria-hidden="true" />
                    <span className="truncate">{activeOutlet.address}</span>
                  </a>
                ) : (
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                    <MapPin size={13} weight="bold" className="shrink-0 text-slate-500" aria-hidden="true" />
                    <span className="truncate">{activeOutlet.address}</span>
                  </div>
                ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Bagikan link tracking"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors"
          >
            {sharedNotice ? (
              <Check size={18} weight="bold" className="text-[#16A34A]" aria-hidden="true" />
            ) : (
              <ShareNetwork size={18} weight="bold" aria-hidden="true" />
            )}
          </button>
        </header>

        {/* Card 1: Order Status & Summary Hero */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                Kode Order
              </div>
              <div className="mt-1 flex items-center gap-2">
                <h1 className="font-ticket-mono text-[22px] font-bold tracking-tight text-slate-900 leading-none">
                  {order.orderCode}
                </h1>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label="Salin kode order"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  {copiedCode ? (
                    <Check size={14} weight="bold" className="text-[#16A34A]" aria-hidden="true" />
                  ) : (
                    <Copy size={14} weight="bold" aria-hidden="true" />
                  )}
                </button>
              </div>
              {copiedCode && (
                <span className="mt-1 block text-[11px] font-semibold text-[#15803D]">
                  Kode disalin
                </span>
              )}
            </div>

            <OrderStatusBadge status={order.status} />
          </div>

          {/* 6-Segment Progress Bar */}
          <div
            className="mt-4 grid grid-cols-6 gap-1.5"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={currentStepNumber}
            aria-label={`Tahap ${currentStepNumber} dari ${totalSteps}: ${statusMeta.label}`}
          >
            {ORDER_STATUS_FLOW.map((step, idx) => {
              const filled = idx <= currentStepIdx;
              return (
                <span
                  key={step}
                  className={`h-2 rounded-full transition-colors duration-200 ${
                    filled
                      ? isFinished
                        ? "bg-[#16A34A]"
                        : "bg-[#2563EB]"
                      : "bg-slate-200"
                  }`}
                />
              );
            })}
          </div>

          {/* Status Callout Box */}
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
              isFinished
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                : "border-blue-200/80 bg-blue-50/70 text-slate-800"
            }`}
          >
            <Info
              size={16}
              weight="bold"
              className={`shrink-0 mt-0.5 ${
                isFinished ? "text-emerald-700" : "text-[#2563EB]"
              }`}
              aria-hidden="true"
            />
            <span>{statusMeta.description}</span>
          </div>

          {/* 2-Column Metadata Grid (Resilient for long names) */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <User size={13} weight="bold" aria-hidden="true" />
                <span>Pelanggan</span>
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-900 truncate">
                {order.customerName}
              </div>
            </div>
            <div className="min-w-0 text-right">
              <div className="inline-flex items-center justify-end gap-1 text-[11px] font-medium text-slate-500">
                <CalendarBlank size={13} weight="bold" aria-hidden="true" />
                <span>Est. Selesai</span>
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                {formatDateShort(order.estimatedDoneAt)}
              </div>
            </div>
          </div>
        </section>

        {/* Card 2: Vertical 6-Step Progress Timeline */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-slate-800">
              Progres Pengerjaan
            </h2>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 tabular-nums">
              {currentStepNumber} dari {totalSteps} Tahap
            </span>
          </div>

          <ol className="mt-5">
            {ORDER_STATUS_FLOW.map((step, idx) => {
              const completed = idx < currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              const isLast = idx === totalSteps - 1;
              const log = [...order.statusLogs]
                .reverse()
                .find((l) => l.status === step);
              const StepIcon = STEP_ICONS[step];

              return (
                <li key={step} className="relative flex gap-3.5 pb-5 last:pb-0">
                  {/* Vertical Connector Line */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[15px] top-[32px] bottom-0 w-[2px] ${
                        completed
                          ? "bg-[#2563EB]"
                          : "border-l-2 border-dashed border-slate-200 bg-transparent"
                      }`}
                    />
                  )}

                  {/* Consistent Circular Node Icon */}
                  <div
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isCurrent
                        ? isFinished
                          ? "border-[#16A34A] bg-[#16A34A] text-white ring-4 ring-emerald-100"
                          : "border-[#2563EB] bg-[#2563EB] text-white ring-4 ring-blue-100"
                        : completed
                          ? "border-emerald-200 bg-emerald-50 text-[#15803D]"
                          : "border-slate-200 bg-slate-50 text-slate-400"
                    }`}
                  >
                    {completed ? (
                      <Check size={15} weight="bold" aria-hidden="true" />
                    ) : (
                      <StepIcon size={15} weight={isCurrent ? "bold" : "regular"} aria-hidden="true" />
                    )}
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 min-w-0 pt-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`text-sm leading-snug ${
                          isCurrent
                            ? "font-bold text-slate-900"
                            : completed
                              ? "font-semibold text-slate-800"
                              : "font-medium text-slate-500"
                        }`}
                      >
                        {ORDER_STATUS_META[step].label}
                      </span>
                      {log && (
                        <span className="font-ticket-mono text-[11px] font-medium text-slate-500 shrink-0">
                          {formatDateTime(log.changedAt)}
                        </span>
                      )}
                    </div>
                    {log?.note && (
                      <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                        {log.note}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Card 3: Digital Receipt (Shoe Details & Payment) */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-slate-800">
            Detail Sepatu ({order.items.length} Pasang)
          </h2>

          <div className="mt-4 space-y-3.5">
            {order.items.map((item) => (
              <div key={item.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-slate-900 leading-snug">
                      {item.shoeBrand} {item.shoeColor}
                    </div>
                    <span className="mt-1 inline-flex items-center rounded-md bg-sky-50 border border-sky-200/80 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                      {item.serviceName}
                    </span>
                  </div>
                  <span className="text-[15px] font-bold text-slate-900 tabular-nums shrink-0">
                    {formatRupiah(item.price)}
                  </span>
                </div>

                {item.conditionNotes && (
                  <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 text-xs text-slate-700">
                    <Tag size={14} weight="bold" className="shrink-0 mt-0.5 text-slate-400" aria-hidden="true" />
                    <span>
                      <span className="font-semibold text-slate-600">Catatan awal:</span>{" "}
                      {item.conditionNotes}
                    </span>
                  </div>
                )}

                {(item.beforePhotos.length > 0 || item.afterPhotos.length > 0) && (
                  <div className="flex flex-wrap gap-2.5 pt-0.5">
                    {item.beforePhotos.map((src, idx) => (
                      <a
                        key={`b-${idx}`}
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group text-center"
                      >
                        <img
                          src={src}
                          alt={`Foto sebelum ${item.shoeBrand}`}
                          width={72}
                          height={72}
                          className="h-[72px] w-[72px] rounded-xl object-cover border border-slate-200 group-hover:border-[#2563EB] transition-colors"
                        />
                        <span className="mt-1 block text-[10px] font-semibold text-slate-500">
                          Sebelum
                        </span>
                      </a>
                    ))}
                    {item.afterPhotos.map((src, idx) => (
                      <a
                        key={`a-${idx}`}
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group text-center"
                      >
                        <img
                          src={src}
                          alt={`Foto hasil ${item.shoeBrand}`}
                          width={72}
                          height={72}
                          className="h-[72px] w-[72px] rounded-xl object-cover border border-emerald-200 group-hover:border-emerald-500 transition-colors"
                        />
                        <span className="mt-1 block text-[10px] font-semibold text-emerald-700">
                          Sesudah
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Dashed Receipt Financial Summary */}
          <div className="mt-5 pt-4 border-t border-dashed border-slate-300 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Total</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Sudah Dibayar</span>
              <span className="font-semibold text-[#047857] tabular-nums">
                {formatRupiah(order.paidAmount)}
              </span>
            </div>
          </div>

          {/* Settlement Bar */}
          <div
            className={`mt-3.5 flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
              remaining === 0
                ? "border-emerald-200 bg-emerald-50/80"
                : "border-amber-200 bg-amber-50/80"
            }`}
          >
            <span className="text-sm font-bold text-slate-900">Sisa Saat Ambil</span>
            {remaining === 0 ? (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1 text-xs font-bold text-white">
                <CheckCircle size={14} weight="fill" aria-hidden="true" />
                LUNAS
              </span>
            ) : (
              <span className="text-base font-bold text-amber-900 tabular-nums">
                {formatRupiah(remaining)}
              </span>
            )}
          </div>
        </section>

        {/* Bottom Primary WhatsApp CTA */}
        <div className="pt-1 space-y-3">
          <a
            href={`https://wa.me/${normalizeWaPhone(activeOutlet.phone)}?text=${encodeURIComponent(
              `Halo ${activeOutlet.name}, saya ingin menanyakan order ${order.orderCode}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-sm font-bold text-white shadow-[0_4px_12px_rgba(22,163,74,0.22)] transition-colors"
          >
            <WhatsappLogo size={20} weight="fill" aria-hidden="true" />
            Chat {activeOutlet.name} via WhatsApp
          </a>

          <p className="px-2 text-center text-[11px] leading-relaxed text-slate-600">
            {activeOutlet.termsText}
          </p>

          <p className="text-center text-[11px] text-slate-500">
            Nota digital oleh{" "}
            <Link href="/" className="font-semibold text-slate-800 underline">
              Re-Kick
            </Link>
            . Punya usaha cuci sepatu? Coba gratis 14 hari.
          </p>
        </div>
      </div>
    </main>
  );
}
