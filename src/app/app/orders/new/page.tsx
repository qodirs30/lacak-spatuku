"use client";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash,
  Camera,
  WhatsappLogo,
  CheckCircle,
} from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { PaymentMethod } from "@/lib/types";
import {
  buildReceiptWaLink,
  compressImageToWebP,
  formatRupiah,
} from "@/lib/format";

interface DraftShoeItem {
  localId: string;
  serviceId: string;
  shoeBrand: string;
  shoeColor: string;
  conditionNotes: string;
  price: number;
  beforePhotos: string[];
}

export default function NewOrderPage() {
  const router = useRouter();
  const { data, createOrder } = useReKickStore();
  const activeServices = useMemo(
    () => data.services.filter((s) => s.isActive),
    [data.services]
  );

  const defaultSvc = activeServices[0] ?? data.services[0];

  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [items, setItems] = useState<DraftShoeItem[]>([
    {
      localId: "item-1",
      serviceId: defaultSvc?.id ?? "",
      shoeBrand: "",
      shoeColor: "",
      conditionNotes: "",
      price: defaultSvc?.price ?? 50000,
      beforePhotos: [],
    },
  ]);

  const defaultEstDate = () => {
    const days = defaultSvc?.estimatedDays ?? 3;
    const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  };

  const [estimatedDate, setEstimatedDate] = useState(defaultEstDate);
  const [payMode, setPayMode] = useState<"paid" | "partial" | "unpaid">("paid");
  const [dpAmount, setDpAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qris");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [photoBusyId, setPhotoBusyId] = useState<string | null>(null);

  // Autocomplete existing customer by phone
  const knownCustomers = useMemo(() => {
    const map = new Map<string, string>();
    for (const o of data.orders) {
      if (!map.has(o.customerPhone)) {
        map.set(o.customerPhone, o.customerName);
      }
    }
    return Array.from(map.entries()).map(([phone, name]) => ({ phone, name }));
  }, [data.orders]);

  const totalAmount = items.reduce((sum, i) => sum + (Number(i.price) || 0), 0);
  const effectivePaid =
    payMode === "paid"
      ? totalAmount
      : payMode === "partial"
        ? Math.min(totalAmount, Math.max(0, Number(dpAmount) || 0))
        : 0;

  const handlePhoneChange = (val: string) => {
    setCustomerPhone(val);
    const match = knownCustomers.find((c) => c.phone === val.trim());
    if (match && !customerName) {
      setCustomerName(match.name);
    }
  };

  const updateItem = (localId: string, patch: Partial<DraftShoeItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const handleServiceChange = (localId: string, serviceId: string) => {
    const svc = data.services.find((s) => s.id === serviceId);
    updateItem(localId, {
      serviceId,
      price: svc ? svc.price : 0,
    });
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        localId: `item-${Date.now()}`,
        serviceId: defaultSvc?.id ?? "",
        shoeBrand: "",
        shoeColor: "",
        conditionNotes: "",
        price: defaultSvc?.price ?? 50000,
        beforePhotos: [],
      },
    ]);
  };

  const handleRemoveItem = (localId: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.localId !== localId));
  };

  const handlePhotoUpload = async (
    localId: string,
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setPhotoBusyId(localId);
    setErrorMsg(null);
    try {
      const compressed: string[] = [];
      for (const file of Array.from(files).slice(0, 3)) {
        const webp = await compressImageToWebP(file);
        compressed.push(webp);
      }
      setItems((prev) =>
        prev.map((item) =>
          item.localId === localId
            ? {
                ...item,
                beforePhotos: [...item.beforePhotos, ...compressed].slice(0, 3),
              }
            : item
        )
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memproses foto."
      );
    } finally {
      setPhotoBusyId(null);
    }
  };

  const handleSubmit = (openWaAfter: boolean) => {
    setErrorMsg(null);
    if (!customerName.trim()) {
      setErrorMsg("Nama pelanggan wajib diisi.");
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg("Nomor WhatsApp pelanggan wajib diisi.");
      return;
    }
    if (items.some((i) => !i.shoeBrand.trim())) {
      setErrorMsg("Isi merek atau nama sepatu di setiap baris.");
      return;
    }

    const order = createOrder({
      customerName,
      customerPhone,
      items: items.map((i) => {
        const svc = data.services.find((s) => s.id === i.serviceId);
        return {
          serviceId: i.serviceId,
          serviceName: svc?.name ?? "Cuci Sepatu",
          shoeBrand: i.shoeBrand.trim(),
          shoeColor: i.shoeColor.trim(),
          conditionNotes: i.conditionNotes.trim(),
          price: Number(i.price) || 0,
          beforePhotos: i.beforePhotos,
          afterPhotos: [],
        };
      }),
      paidAmount: effectivePaid,
      paymentMethod,
      estimatedDoneAt: new Date(`${estimatedDate}T17:00:00`).toISOString(),
      notes,
    });

    if (openWaAfter) {
      const waUrl = buildReceiptWaLink(order, data.outlet, "receipt");
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
    router.push(`/app/orders/${encodeURIComponent(order.orderCode)}`);
  };

  return (
    <div>
      <div className="flex items-center gap-3">
        <Link
          href="/app"
          aria-label="Kembali ke papan antrean"
          className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
        >
          <ArrowLeft size={18} weight="bold" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-[22px] md:text-[26px] font-bold tracking-tight">
            Buat Order Baru
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Catat sepatu masuk, foto kondisi awal, lalu kirim nota digital ke WhatsApp.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-[10px] border border-[#FECACA] bg-[var(--status-alert-bg)] px-4 py-3 text-sm font-medium text-[var(--status-alert-ink)]"
        >
          {errorMsg}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Form Column */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(true);
          }}
          className="lg:col-span-8 space-y-5"
        >
          {/* Step 1: Customer */}
          <section className="ticket-card p-5">
            <h2 className="text-base font-bold">1. Data Pelanggan</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cust-phone" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                  Nomor WhatsApp
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  list="known-phones"
                  value={customerPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="081234567890"
                  required
                  className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-ticket-mono"
                />
                <datalist id="known-phones">
                  {knownCustomers.map((c) => (
                    <option key={c.phone} value={c.phone}>
                      {c.name}
                    </option>
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="cust-name" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                  Nama Pelanggan
                </label>
                <input
                  id="cust-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama pelanggan"
                  required
                  className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Step 2: Shoes & Photos */}
          <section className="ticket-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold">2. Detail Sepatu & Foto Awal</h2>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] px-3 text-xs font-semibold"
              >
                <Plus size={14} weight="bold" aria-hidden="true" />
                Tambah Sepatu
              </button>
            </div>

            <div className="mt-4 space-y-5">
              {items.map((item, idx) => (
                <div
                  key={item.localId}
                  className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-ticket-mono text-xs font-bold text-[var(--ink-secondary)]">
                      SEPATU #{idx + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.localId)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--status-alert-ink)] hover:underline"
                      >
                        <Trash size={14} aria-hidden="true" />
                        Hapus
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor={`brand-${item.localId}`} className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                        Merek & Tipe Sepatu
                      </label>
                      <input
                        id={`brand-${item.localId}`}
                        type="text"
                        value={item.shoeBrand}
                        onChange={(e) => updateItem(item.localId, { shoeBrand: e.target.value })}
                        placeholder="Nike Air Force 1"
                        required
                        className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor={`color-${item.localId}`} className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                        Warna (Opsional)
                      </label>
                      <input
                        id={`color-${item.localId}`}
                        type="text"
                        value={item.shoeColor}
                        onChange={(e) => updateItem(item.localId, { shoeColor: e.target.value })}
                        placeholder="Putih / Hitam Gum"
                        className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor={`svc-${item.localId}`} className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                        Layanan / Treatment
                      </label>
                      <select
                        id={`svc-${item.localId}`}
                        value={item.serviceId}
                        onChange={(e) => handleServiceChange(item.localId, e.target.value)}
                        className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                      >
                        {activeServices.map((svc) => (
                          <option key={svc.id} value={svc.id}>
                            {svc.name} ({formatRupiah(svc.price)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`price-${item.localId}`} className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                        Harga (Rp)
                      </label>
                      <input
                        id={`price-${item.localId}`}
                        type="number"
                        min={0}
                        step={1000}
                        value={item.price}
                        onChange={(e) => updateItem(item.localId, { price: Number(e.target.value) })}
                        className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-ticket-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor={`cond-${item.localId}`} className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                      Catatan Kondisi Awal (Anti-Komplain)
                    </label>
                    <input
                      id={`cond-${item.localId}`}
                      type="text"
                      value={item.conditionNotes}
                      onChange={(e) => updateItem(item.localId, { conditionNotes: e.target.value })}
                      placeholder="Contoh: sol kanan agak mangap, noda tinta di toebox"
                      className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                    />
                  </div>

                  {/* Camera / Photo Upload */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                        Foto Kondisi Awal (Maks. 3, otomatis dikompresi)
                      </span>
                      <label
                        htmlFor={`photo-${item.localId}`}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-3 text-xs font-semibold"
                      >
                        <Camera size={16} weight="bold" aria-hidden="true" />
                        {photoBusyId === item.localId ? "Memproses..." : "Ambil / Pilih Foto"}
                      </label>
                      <input
                        id={`photo-${item.localId}`}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        multiple
                        className="sr-only"
                        onChange={(e) => handlePhotoUpload(item.localId, e.target.files)}
                      />
                    </div>

                    {item.beforePhotos.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2.5">
                        {item.beforePhotos.map((src, pIdx) => (
                          <div key={pIdx} className="relative h-20 w-20 rounded-[8px] overflow-hidden border border-[var(--border-default)]">
                            <img
                              src={src}
                              alt={`Foto kondisi awal ${item.shoeBrand || "sepatu"} ${pIdx + 1}`}
                              width={80}
                              height={80}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label="Hapus foto"
                              onClick={() =>
                                updateItem(item.localId, {
                                  beforePhotos: item.beforePhotos.filter((_, idx2) => idx2 !== pIdx),
                                })
                              }
                              className="absolute top-1 right-1 h-6 w-6 rounded bg-black/75 text-white text-xs font-bold"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Step 3: Deadline & Payment */}
          <section className="ticket-card p-5 space-y-4">
            <h2 className="text-base font-bold">3. Estimasi Selesai & Pembayaran</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="est-date" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                  Estimasi Tanggal Selesai
                </label>
                <input
                  id="est-date"
                  type="date"
                  value={estimatedDate}
                  onChange={(e) => setEstimatedDate(e.target.value)}
                  required
                  className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-ticket-mono"
                />
              </div>
              <div>
                <label htmlFor="order-notes" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: tali sepatu minta dilepas"
                  className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[var(--ink-secondary)] mb-2">
                Status Pembayaran Saat Ini
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: "paid", label: "Lunas" },
                    { key: "partial", label: "DP" },
                    { key: "unpaid", label: "Bayar Nanti" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPayMode(opt.key)}
                    className={`min-h-[44px] rounded-[10px] text-xs sm:text-sm font-semibold transition-colors ${
                      payMode === opt.key
                        ? "bg-[var(--accent-primary)] text-[var(--accent-ink)]"
                        : "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {payMode !== "unpaid" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {payMode === "partial" && (
                  <div>
                    <label htmlFor="dp-amount" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                      Nominal DP (Rp)
                    </label>
                    <input
                      id="dp-amount"
                      type="number"
                      min={1000}
                      max={totalAmount}
                      step={1000}
                      value={dpAmount}
                      onChange={(e) => setDpAmount(e.target.value)}
                      placeholder="20000"
                      required
                      className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-ticket-mono"
                    />
                  </div>
                )}

                <div>
                  <span className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                    Metode Pembayaran
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { key: "cash", label: "Tunai" },
                        { key: "qris", label: "QRIS" },
                        { key: "transfer", label: "Transfer" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setPaymentMethod(m.key)}
                        className={`min-h-[44px] rounded-[10px] text-xs font-semibold transition-colors ${
                          paymentMethod === m.key
                            ? "border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                            : "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Mobile Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 lg:hidden">
            <button
              type="submit"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-5 text-sm font-bold text-[var(--accent-ink)]"
            >
              <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
              Simpan & Kirim Nota WA
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold"
            >
              Simpan Saja
            </button>
          </div>
        </form>

        {/* Sticky Live Ticket Preview (Desktop) */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-6">
          <div className="ticket-card overflow-hidden">
            <div className="px-5 py-4">
              <div className="text-xs font-semibold text-[var(--ink-muted)]">
                Ringkasan Tiket Order
              </div>
              <div className="mt-1 text-base font-bold truncate">
                {customerName || "Nama Pelanggan"}
              </div>
              <div className="font-ticket-mono text-xs text-[var(--ink-muted)]">
                {customerPhone || "08xxxxxxxxxx"}
              </div>
            </div>

            <div className="ticket-divider px-5 py-4 space-y-2.5 text-sm">
              {items.map((item, idx) => {
                const svc = data.services.find((s) => s.id === item.serviceId);
                return (
                  <div key={item.localId} className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold truncate">
                        {item.shoeBrand || `Sepatu #${idx + 1}`}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {svc?.name ?? "Layanan"}
                      </div>
                    </div>
                    <span className="font-ticket-mono text-xs font-semibold shrink-0">
                      {formatRupiah(Number(item.price) || 0)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="ticket-divider bg-[var(--bg-subtle)]/60 px-5 py-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--ink-secondary)]">Total</span>
                <span className="font-ticket-mono font-bold">{formatRupiah(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--ink-muted)]">Dibayar sekarang</span>
                <span className="font-ticket-mono font-semibold text-[var(--status-ready-ink)]">
                  {formatRupiah(effectivePaid)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--ink-muted)]">Sisa tagihan</span>
                <span className="font-ticket-mono font-semibold">
                  {formatRupiah(Math.max(0, totalAmount - effectivePaid))}
                </span>
              </div>
            </div>

            <div className="ticket-divider p-4 space-y-2.5">
              <button
                type="button"
                onClick={() => handleSubmit(true)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-4 text-sm font-bold text-[var(--accent-ink)] transition-colors"
              >
                <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                Simpan & Kirim Nota WA
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] px-4 text-sm font-semibold text-[var(--ink-primary)] transition-colors"
              >
                <CheckCircle size={18} weight="regular" aria-hidden="true" />
                Simpan Tanpa Buka WA
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
