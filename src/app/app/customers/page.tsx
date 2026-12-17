"use client";

import { useMemo } from "react";
import Link from "next/link";
import { WhatsappLogo, Plus } from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { formatDateShort, formatRupiah, normalizeWaPhone } from "@/lib/format";

export default function CustomersPage() {
  const { data, hydrated } = useReKickStore();

  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        phone: string;
        name: string;
        orderCount: number;
        totalSpent: number;
        lastOrderAt: string;
      }
    >();

    for (const order of data.orders) {
      const key = order.customerPhone.trim();
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          phone: order.customerPhone,
          name: order.customerName,
          orderCount: 1,
          totalSpent: order.totalAmount,
          lastOrderAt: order.createdAt,
        });
      } else {
        existing.orderCount += 1;
        existing.totalSpent += order.totalAmount;
        if (new Date(order.createdAt) > new Date(existing.lastOrderAt)) {
          existing.lastOrderAt = order.createdAt;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [data.orders]);

  if (!hydrated) {
    return <div className="h-48 rounded-[14px] bg-[var(--bg-subtle)]" aria-busy="true" />;
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] md:text-[26px] font-bold tracking-tight">
            Daftar Pelanggan
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Terbentuk otomatis dari setiap order yang masuk di counter.
          </p>
        </div>
      </div>

      {customers.length === 0 ? (
        <div className="mt-6 ticket-card p-8 text-center">
          <h2 className="text-base font-bold">Belum ada data pelanggan</h2>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Saat order pertama dibuat, nomor WhatsApp dan riwayat pelanggan akan tersimpan otomatis di sini.
          </p>
          <Link
            href="/app/orders/new"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[var(--accent-primary)] px-5 text-sm font-bold text-[var(--accent-ink)]"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            Buat Order Baru
          </Link>
        </div>
      ) : (
        <div className="mt-5 ticket-card overflow-hidden">
          <ul className="divide-y divide-[var(--border-default)]">
            {customers.map((c) => (
              <li
                key={c.phone}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <div className="text-sm font-bold">{c.name}</div>
                  <div className="font-ticket-mono text-xs text-[var(--ink-muted)]">
                    {c.phone} | Terakhir order {formatDateShort(c.lastOrderAt)}
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-left sm:text-right">
                    <div className="font-ticket-mono text-sm font-bold">
                      {formatRupiah(c.totalSpent)}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {c.orderCount} kali order
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${normalizeWaPhone(c.phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[10px] border border-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] px-3.5 text-xs font-semibold text-[#15803D]"
                  >
                    <WhatsappLogo size={16} weight="fill" aria-hidden="true" />
                    Chat WA
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
