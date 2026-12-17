import { OutletProfile, ShoeOrder } from "./types";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function normalizeWaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export function buildTrackingUrl(orderCode: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/t/${encodeURIComponent(orderCode)}`;
  }
  return `https://rekick.id/t/${encodeURIComponent(orderCode)}`;
}

export function buildReceiptWaLink(
  order: ShoeOrder,
  outlet: OutletProfile,
  mode: "receipt" | "ready" | "reminder" = "receipt"
): string {
  const phone = normalizeWaPhone(order.customerPhone);
  const trackingUrl = buildTrackingUrl(order.orderCode);
  const remaining = Math.max(0, order.totalAmount - order.paidAmount);

  const itemsText = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.shoeBrand}${item.shoeColor ? ` ${item.shoeColor}` : ""} (${item.serviceName}) - ${formatRupiah(item.price)}`
    )
    .join("\n");

  const payLine =
    remaining === 0
      ? "Status Bayar: Lunas"
      : order.paidAmount > 0
        ? `Status Bayar: DP ${formatRupiah(order.paidAmount)} (Sisa ${formatRupiah(remaining)})`
        : `Status Bayar: Bayar saat ambil (${formatRupiah(remaining)})`;

  let message = "";

  if (mode === "ready") {
    message = [
      `Halo Kak ${order.customerName}, sepatu pesanan Kakak di ${outlet.name} sudah SIAP DIAMBIL.`,
      "",
      `Kode Order: ${order.orderCode}`,
      itemsText,
      payLine,
      "",
      `Cek detail & foto hasil di sini:`,
      trackingUrl,
      "",
      `Ditunggu kedatangannya di ${outlet.address || outlet.name}.`,
    ].join("\n");
  } else if (mode === "reminder") {
    message = [
      `Halo Kak ${order.customerName}, sekadar mengingatkan sepatu Kakak (${order.orderCode}) di ${outlet.name} sudah bersih dan siap diambil.`,
      "",
      payLine,
      `Cek nota digital: ${trackingUrl}`,
    ].join("\n");
  } else {
    message = [
      `Halo Kak ${order.customerName}, terima kasih sudah titip sepatu di ${outlet.name}.`,
      "",
      `Kode Order: ${order.orderCode}`,
      "Detail Sepatu:",
      itemsText,
      "",
      `Total: ${formatRupiah(order.totalAmount)}`,
      payLine,
      `Estimasi Selesai: ${formatDateShort(order.estimatedDoneAt)}`,
      "",
      "Pantau progres pengerjaan & foto kondisi sepatu di sini:",
      trackingUrl,
      "",
      `Pesan otomatis dari nota digital ${outlet.name}.`,
    ].join("\n");
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function isOrderOverdue(order: ShoeOrder): boolean {
  if (order.status === "ready" || order.status === "picked_up") return false;
  return new Date(order.estimatedDoneAt).getTime() < Date.now();
}

export function daysSinceReady(order: ShoeOrder): number {
  if (order.status !== "ready") return 0;
  const readyLog = [...order.statusLogs]
    .reverse()
    .find((l) => l.status === "ready");
  const ref = readyLog ? readyLog.changedAt : order.updatedAt;
  const diffMs = Date.now() - new Date(ref).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export async function compressImageToWebP(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak didukung."));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas tidak tersedia."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/webp", 0.72);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
