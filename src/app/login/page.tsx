"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeSlash, ArrowLeft, WarningCircle, CheckCircle } from "@phosphor-icons/react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { DEFAULT_OUTLET, DEFAULT_SERVICES } from "@/lib/store";
import { syncOutletToCloud, syncServiceToCloud } from "@/lib/cloudSync";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Register-only fields
  const [outletName, setOutletName] = useState("");
  const [outletPhone, setOutletPhone] = useState("");
  const [outletAddress, setOutletAddress] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const cloudReady = isSupabaseConfigured();

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;
    void sb.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace("/app");
      }
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const sb = getSupabaseClient();
    if (!sb) {
      router.push("/app");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        setNeedsConfirmation(false);
        const { error } = await sb.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          if (error.message.toLowerCase().includes("email not confirmed")) {
            setNeedsConfirmation(true);
            setErrorMsg(
              "Email belum dikonfirmasi. Buka inbox/spam Gmail Anda dan klik link konfirmasi dari Supabase, lalu masuk lagi."
            );
          } else if (error.message.includes("Invalid login")) {
            setErrorMsg("Email atau password salah. Periksa kembali.");
          } else {
            setErrorMsg(error.message);
          }
          return;
        }
        router.replace("/app");
      } else {
        if (!outletName.trim()) {
          setErrorMsg("Nama usaha cuci sepatu wajib diisi.");
          return;
        }
        if (password.length < 6) {
          setErrorMsg("Password minimal 6 karakter.");
          return;
        }

        const { data: signUpData, error } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo:
              typeof window !== "undefined"
                ? `${window.location.origin}/login`
                : undefined,
            data: {
              outlet_name: outletName.trim(),
              outlet_phone: outletPhone.trim(),
              outlet_address: outletAddress.trim(),
            },
          },
        });

        if (error) {
          setErrorMsg(error.message);
          return;
        }

        const newUser = signUpData.user;
        const hasSession = Boolean(signUpData.session);

        if (newUser && hasSession) {
          const outletId = newUser.id;
          await syncOutletToCloud(
            {
              ...DEFAULT_OUTLET,
              name: outletName.trim(),
              phone: outletPhone.trim(),
              address: outletAddress.trim(),
              planTier: "trial",
            },
            outletId
          );
          for (const svc of DEFAULT_SERVICES) {
            await syncServiceToCloud(
              { ...svc, id: `${outletId.slice(0, 8)}-${svc.id}` },
              outletId
            );
          }
          router.replace("/app");
        } else {
          setInfoMsg(
            "Akun berhasil dibuat. Cek kotak masuk email Anda untuk konfirmasi, lalu kembali ke halaman Masuk."
          );
          setMode("login");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[100dvh] bg-[#F8FAFC] text-slate-900 flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-[440px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-5"
        >
          <ArrowLeft size={14} weight="bold" aria-hidden="true" />
          Kembali ke Beranda
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <img
              src="/logo.png?v=2"
              alt="Logo Re-Kick"
              width={40}
              height={40}
              className="h-10 w-10 object-contain shrink-0"
            />
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                {mode === "login" ? "Masuk ke Outlet Anda" : "Daftar Outlet Baru"}
              </h1>
              <p className="text-xs text-slate-500">
                {mode === "login"
                  ? "Kelola antrean sepatu, nota WA, dan rekap kas."
                  : "Gratis 14 hari. Data outlet Anda terpisah & aman."}
              </p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Pilih masuk atau daftar"
            className="mt-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => {
                setMode("register");
                setErrorMsg(null);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Daftar Outlet Baru
            </button>
          </div>

          {!cloudReady && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              Mode lokal aktif (Supabase belum diset). Anda bisa langsung masuk ke aplikasi tanpa akun.
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              <div className="flex items-start gap-2">
                <WarningCircle size={16} weight="bold" className="shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
              {needsConfirmation && email.trim() && (
                <button
                  type="button"
                  disabled={resending}
                  onClick={async () => {
                    const sb = getSupabaseClient();
                    if (!sb) return;
                    setResending(true);
                    const { error } = await sb.auth.resend({
                      type: "signup",
                      email: email.trim(),
                      options: {
                        emailRedirectTo: `${window.location.origin}/login`,
                      },
                    });
                    setResending(false);
                    if (error) {
                      setErrorMsg(error.message);
                    } else {
                      setErrorMsg(null);
                      setNeedsConfirmation(false);
                      setInfoMsg("Email konfirmasi dikirim ulang. Cek inbox atau folder Spam Anda.");
                    }
                  }}
                  className="self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100 disabled:opacity-50"
                >
                  {resending ? "Mengirim..." : "Kirim Ulang Email Konfirmasi"}
                </button>
              )}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
            >
              <CheckCircle size={16} weight="bold" className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label htmlFor="outlet-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Usaha Cuci Sepatu
                  </label>
                  <input
                    id="outlet-name"
                    type="text"
                    value={outletName}
                    onChange={(e) => setOutletName(e.target.value)}
                    placeholder="Contoh: Spatuspeed Semarang"
                    required
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="outlet-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor WA Outlet
                    </label>
                    <input
                      id="outlet-phone"
                      type="tel"
                      value={outletPhone}
                      onChange={(e) => setOutletPhone(e.target.value)}
                      placeholder="081234567890"
                      required
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-ticket-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="outlet-addr" className="block text-xs font-semibold text-slate-700 mb-1">
                      Alamat Singkat
                    </label>
                    <input
                      id="outlet-addr"
                      type="text"
                      value={outletAddress}
                      onChange={(e) => setOutletAddress(e.target.value)}
                      placeholder="Jl. Majapahit No. 372"
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@outlet.com"
                required={cloudReady}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  required={cloudReady}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                  className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? <EyeSlash size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-sm font-bold text-white shadow-sm transition-colors disabled:opacity-50"
            >
              {loading
                ? "Memproses..."
                : mode === "login"
                  ? "Masuk ke Dashboard"
                  : "Buat Akun Outlet Sekarang"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
