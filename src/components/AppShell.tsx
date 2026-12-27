"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Tag,
  Wallet,
  Users,
  SlidersHorizontal,
  Plus,
  Storefront,
  WarningCircle,
  Sun,
  Moon,
  SignOut,
} from "@phosphor-icons/react";
import { useReKickStore } from "./StoreProvider";

const NAV_ITEMS = [
  { href: "/app", label: "Order", icon: Tag, exact: true },
  { href: "/app/cashflow", label: "Kas", icon: Wallet, exact: false },
  { href: "/app/customers", label: "Pelanggan", icon: Users, exact: false },
  { href: "/app/settings", label: "Outlet", icon: SlidersHorizontal, exact: false },
];

const THEME_KEY = "rekick_app_theme_v1";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    data,
    authChecked,
    authRequired,
    userEmail,
    signOut,
    syncState,
    syncError,
    retrySync,
    storageError,
    clearStorageError,
  } = useReKickStore();
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (authRequired && authChecked && !userEmail) {
      router.replace("/login");
    }
  }, [authRequired, authChecked, userEmail, router]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === "light") setDarkMode(false);
    } catch {
      // default OLED dark
    }
  }, []);

  if (authRequired && (!authChecked || !userEmail)) {
    return (
      <div className="app-theme-dark min-h-[100dvh] flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-primary)] px-4">
        <div className="text-center space-y-2">
          <div className="text-sm font-semibold">Memeriksa sesi outlet...</div>
          <p className="text-xs text-[var(--ink-muted)]">
            Mengarahkan ke halaman masuk jika belum login.
          </p>
        </div>
      </div>
    );
  }

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href || pathname.startsWith("/app/orders");
    return pathname.startsWith(href);
  };

  return (
    <div
      className={`${
        darkMode ? "app-theme-dark" : ""
      } glass-scene min-h-[100dvh] flex flex-col md:flex-row bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200`}
    >
      {/* Desktop Sidebar */}
      <aside className="glass glass-bar no-print hidden md:flex md:w-[252px] md:shrink-0 md:flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-5 sticky top-0 h-[100dvh]">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-2 py-1.5 rounded-[10px] hover:bg-[var(--bg-subtle)] transition-colors min-w-0"
        >
          <img
            src="/logo.png?v=2"
            alt="Logo Re-Kick"
            width={34}
            height={34}
            className="h-[34px] w-[34px] object-contain shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight leading-tight">Re-Kick</div>
            <div className="text-[11px] text-[var(--ink-muted)] leading-snug line-clamp-2">
              {data.outlet.name}
            </div>
          </div>
        </Link>

        <div className="mt-5">
          <Link
            href="/app/orders/new"
            className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] px-4 text-sm font-bold text-[var(--accent-ink)] transition-colors"
          >
            <Plus size={18} weight="bold" aria-hidden="true" />
            Buat Order Baru
          </Link>
        </div>

        <nav aria-label="Menu utama aplikasi" className="mt-6 flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 text-sm transition-colors ${
                  active
                    ? "bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--ink-primary)] font-semibold"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] font-medium border border-transparent"
                }`}
              >
                <Icon
                  size={20}
                  weight={active ? "fill" : "regular"}
                  className={active ? "text-[var(--accent-primary)]" : "text-[var(--ink-muted)]"}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[var(--border-default)] space-y-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full min-h-[40px] items-center gap-2 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--ink-secondary)] transition-colors"
          >
            {darkMode ? (
              <Sun size={16} weight="bold" aria-hidden="true" />
            ) : (
              <Moon size={16} weight="bold" aria-hidden="true" />
            )}
            <span>{darkMode ? "Mode Terang (Counter)" : "Mode Gelap (OLED)"}</span>
          </button>

          <div className="rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <span className="flex items-center gap-1.5">
                <Storefront size={15} weight="bold" className="text-[var(--accent-primary)]" aria-hidden="true" />
                Paket {data.outlet.planTier.toUpperCase()}
              </span>
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold"
                style={{
                  color:
                    syncState === "synced"
                      ? "var(--status-ready-ink)"
                      : syncState === "error"
                        ? "var(--status-alert-ink)"
                        : "var(--status-drying-ink)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      syncState === "synced"
                        ? "var(--status-ready-ink)"
                        : syncState === "error"
                          ? "var(--status-alert-ink)"
                          : "var(--status-drying-ink)",
                  }}
                />
                {syncState === "synced"
                  ? "Cloud"
                  : syncState === "syncing"
                    ? "Sync..."
                    : syncState === "error"
                      ? "Gagal"
                      : "Lokal"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)] leading-relaxed">
              {syncState === "synced"
                ? "Tersinkron ke Supabase. Link tracking aktif di semua HP."
                : syncState === "error"
                  ? syncError || "Gagal sinkron ke cloud."
                  : "Mode lokal. Isi env Supabase agar tracking aktif lintas HP."}
            </p>
            {syncState === "error" && (
              <button
                type="button"
                onClick={() => void retrySync()}
                className="mt-2 text-[11px] font-semibold text-[var(--accent-primary)] underline"
              >
                Coba Sinkron Lagi
              </button>
            )}
            {userEmail && (
              <div className="mt-2.5 pt-2.5 border-t border-[var(--border-default)] flex items-center justify-between gap-2">
                <span className="text-[10px] text-[var(--ink-muted)] truncate">
                  {userEmail}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    router.replace("/login");
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--status-alert-ink)] hover:underline shrink-0"
                >
                  <SignOut size={13} weight="bold" aria-hidden="true" />
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <header className="glass glass-bar no-print md:hidden sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <img
            src="/logo.png?v=2"
            alt="Logo Re-Kick"
            width={32}
            height={32}
            className="h-8 w-8 object-contain shrink-0"
          />
          <span className="text-sm font-bold truncate">{data.outlet.name}</span>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
          >
            {darkMode ? <Sun size={18} weight="bold" aria-hidden="true" /> : <Moon size={18} weight="bold" aria-hidden="true" />}
          </button>
          <Link
            href="/app/orders/new"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-[var(--accent-ink)]"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            Order
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        {storageError && (
          <div
            role="alert"
            className="no-print mx-4 mt-4 md:mx-8 flex items-start justify-between gap-3 rounded-[10px] border border-[var(--status-alert-ink)]/30 bg-[var(--status-alert-bg)] px-4 py-3 text-sm text-[var(--status-alert-ink)]"
          >
            <div className="flex items-start gap-2">
              <WarningCircle size={18} weight="bold" className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{storageError}</span>
            </div>
            <button
              type="button"
              onClick={clearStorageError}
              className="text-xs font-semibold underline shrink-0"
            >
              Tutup
            </button>
          </div>
        )}
        <div className="mx-auto max-w-[1160px] px-4 py-5 md:px-8 md:py-7">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="glass glass-bar no-print md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-default)] bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                  active
                    ? "text-[var(--ink-primary)] font-semibold"
                    : "text-[var(--ink-muted)] font-medium"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-4 h-[2px] bg-[var(--accent-primary)]"
                  />
                )}
                <Icon
                  size={20}
                  weight={active ? "fill" : "regular"}
                  className={active ? "text-[var(--accent-primary)]" : ""}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
