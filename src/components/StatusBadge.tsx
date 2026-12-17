"use client";

import { ORDER_STATUS_META, OrderStatus, PaymentStatus } from "@/lib/types";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap"
      style={{
        backgroundColor: meta.bgVar,
        color: meta.inkVar,
      }}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.inkVar }}
      />
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  remaining,
}: {
  status: PaymentStatus;
  remaining?: number;
}) {
  if (status === "paid") {
    return (
      <span
        className="inline-flex items-center rounded-[6px] px-2 py-1 text-xs font-semibold leading-none whitespace-nowrap"
        style={{
          backgroundColor: "var(--status-ready-bg)",
          color: "var(--status-ready-ink)",
        }}
      >
        Lunas
      </span>
    );
  }
  if (status === "partial") {
    return (
      <span
        className="inline-flex items-center rounded-[6px] px-2 py-1 text-xs font-semibold leading-none whitespace-nowrap font-ticket-mono"
        style={{
          backgroundColor: "var(--status-drying-bg)",
          color: "var(--status-drying-ink)",
        }}
      >
        {remaining ? `Sisa Rp ${remaining.toLocaleString("id-ID")}` : "DP"}
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center rounded-[6px] px-2 py-1 text-xs font-semibold leading-none whitespace-nowrap"
      style={{
        backgroundColor: "var(--status-alert-bg)",
        color: "var(--status-alert-ink)",
      }}
    >
      Belum Bayar
    </span>
  );
}
