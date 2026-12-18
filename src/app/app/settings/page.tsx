"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash, Check, SignOut } from "@phosphor-icons/react";
import { useReKickStore } from "@/components/StoreProvider";
import { formatRupiah } from "@/lib/format";

export default function SettingsPage() {
  const router = useRouter();
  const {
    data,
    hydrated,
    userEmail,
    signOut,
    updateOutlet,
    upsertService,
    deleteService,
    resetAllData,
  } = useReKickStore();

  const [name, setName] = useState(data.outlet.name);
  const [phone, setPhone] = useState(data.outlet.phone);
  const [address, setAddress] = useState(data.outlet.address);
  const [termsText, setTermsText] = useState(data.outlet.termsText);
  const [savedNotice, setSavedNotice] = useState(false);

  const [svcName, setSvcName] = useState("");
  const [svcPrice, setSvcPrice] = useState("");
  const [svcDays, setSvcDays] = useState("3");

  useEffect(() => {
    if (!hydrated) return;
    setName(data.outlet.name);
    setPhone(data.outlet.phone);
    setAddress(data.outlet.address);
    setTermsText(data.outlet.termsText);
  }, [hydrated, data.outlet]);

  const handleSaveOutlet = (e: React.FormEvent) => {
    e.preventDefault();
    updateOutlet({
      ...data.outlet,
      name: name.trim() || data.outlet.name,
      phone: phone.trim(),
      address: address.trim(),
      termsText: termsText.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcName.trim() || Number(svcPrice) <= 0) return;
    upsertService({
      id: `svc-${Date.now()}`,
      name: svcName.trim(),
      price: Number(svcPrice),
      estimatedDays: Math.max(1, Number(svcDays) || 3),
      isActive: true,
    });
    setSvcName("");
    setSvcPrice("");
    setSvcDays("3");
  };

  if (!hydrated) {
    return <div className="h-48 rounded-[14px] bg-[var(--bg-subtle)]" aria-busy="true" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] md:text-[26px] font-bold tracking-tight">
          Pengaturan Outlet & Layanan
        </h1>
        <p className="text-sm text-[var(--ink-muted)]">
          Identitas ini langsung tampil di nota WhatsApp, struk 58mm, dan halaman tracking pelanggan.
        </p>
      </div>

      {/* Outlet Profile */}
      <form onSubmit={handleSaveOutlet} className="ticket-card p-5 space-y-4">
        <h2 className="text-base font-bold">Profil Outlet</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="out-name" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Nama Usaha Cuci Sepatu
            </label>
            <input
              id="out-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="out-phone" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Nomor WhatsApp Outlet
            </label>
            <input
              id="out-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-ticket-mono"
            />
          </div>
        </div>

        <div>
          <label htmlFor="out-address" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
            Alamat Outlet
          </label>
          <input
            id="out-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="out-terms" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
            Syarat & Ketentuan Nota
          </label>
          <textarea
            id="out-terms"
            rows={2}
            value={termsText}
            onChange={(e) => setTermsText(e.target.value)}
            className="w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-5 text-sm font-bold text-[var(--accent-ink)]"
          >
            {savedNotice && <Check size={16} weight="bold" aria-hidden="true" />}
            {savedNotice ? "Profil Tersimpan" : "Simpan Profil Outlet"}
          </button>
        </div>
      </form>

      {/* Services Catalog */}
      <section className="ticket-card p-5 space-y-4">
        <h2 className="text-base font-bold">Katalog Layanan & Harga</h2>

        <ul className="divide-y divide-[var(--border-default)] border-y border-[var(--border-default)]">
          {data.services.map((svc) => (
            <li key={svc.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <div className="font-semibold">{svc.name}</div>
                <div className="text-xs text-[var(--ink-muted)]">
                  Estimasi {svc.estimatedDays} hari
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-ticket-mono font-bold">{formatRupiah(svc.price)}</span>
                {data.services.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Hapus layanan ${svc.name}`}
                    onClick={() => deleteService(svc.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#FECACA] bg-[var(--status-alert-bg)] text-[var(--status-alert-ink)]"
                  >
                    <Trash size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAddService} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
          <div className="sm:col-span-5">
            <label htmlFor="svc-name" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Nama Layanan Baru
            </label>
            <input
              id="svc-name"
              type="text"
              value={svcName}
              onChange={(e) => setSvcName(e.target.value)}
              placeholder="Contoh: Whitening Canvas"
              required
              className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="svc-price" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Harga (Rp)
            </label>
            <input
              id="svc-price"
              type="number"
              min={1000}
              step={1000}
              value={svcPrice}
              onChange={(e) => setSvcPrice(e.target.value)}
              placeholder="60000"
              required
              className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-ticket-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="svc-days" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Est. Hari
            </label>
            <input
              id="svc-days"
              type="number"
              min={1}
              max={30}
              value={svcDays}
              onChange={(e) => setSvcDays(e.target.value)}
              className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-ticket-mono"
            />
          </div>
          <div className="sm:col-span-2 flex items-end">
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-3 text-xs font-bold text-[var(--accent-ink)]"
            >
              <Plus size={14} weight="bold" aria-hidden="true" />
              Tambah
            </button>
          </div>
        </form>
      </section>

      {/* Account Sign Out (visible on mobile & desktop) */}
      {userEmail && (
        <section className="rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">Akun Outlet Aktif</h2>
            <p className="text-xs text-[var(--ink-muted)] font-ticket-mono mt-0.5">
              {userEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.replace("/login");
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[var(--status-alert-ink)]/30 bg-[var(--status-alert-bg)] px-4 text-xs font-semibold text-[var(--status-alert-ink)] shrink-0"
          >
            <SignOut size={15} weight="bold" aria-hidden="true" />
            Keluar dari Akun
          </button>
        </section>
      )}

      {/* Local Data Reset */}
      <section className="rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold">Reset Data Lokal</h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Hapus seluruh order, kas, dan pengeluaran contoh di browser ini untuk mulai dari nol.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Yakin ingin menghapus semua data lokal di perangkat ini?")) {
              resetAllData();
            }
          }}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#FECACA] bg-[var(--status-alert-bg)] px-4 text-xs font-semibold text-[var(--status-alert-ink)] shrink-0"
        >
          Reset Semua Data
        </button>
      </section>
    </div>
  );
}
