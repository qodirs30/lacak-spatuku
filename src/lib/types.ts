export type OrderStatus =
  | "received"
  | "cleaning"
  | "drying"
  | "qc"
  | "ready"
  | "picked_up";

export type PaymentStatus = "unpaid" | "partial" | "paid";
export type PaymentMethod = "cash" | "qris" | "transfer";

export interface OutletProfile {
  name: string;
  phone: string;
  address: string;
  termsText: string;
  planTier: "trial" | "starter" | "pro";
}

export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  estimatedDays: number;
  isActive: boolean;
}

export interface OrderShoeItem {
  id: string;
  serviceId: string;
  serviceName: string;
  shoeBrand: string;
  shoeColor: string;
  conditionNotes: string;
  price: number;
  beforePhotos: string[];
  afterPhotos: string[];
}

export interface StatusLogEntry {
  status: OrderStatus;
  changedAt: string;
  note?: string;
}

export interface PaymentEntry {
  id: string;
  orderId: string;
  orderCode: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  paidAt: string;
}

export interface ExpenseEntry {
  id: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string;
  createdAt: string;
}

export interface ShoeOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  items: OrderShoeItem[];
  totalAmount: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  estimatedDoneAt: string;
  notes: string;
  statusLogs: StatusLogEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ReKickStoreData {
  outlet: OutletProfile;
  services: ServiceItem[];
  orders: ShoeOrder[];
  payments: PaymentEntry[];
  expenses: ExpenseEntry[];
}

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "received",
  "cleaning",
  "drying",
  "qc",
  "ready",
  "picked_up",
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    shortLabel: string;
    nextLabel?: string;
    bgVar: string;
    inkVar: string;
    description: string;
  }
> = {
  received: {
    label: "Diterima",
    shortLabel: "Diterima",
    nextLabel: "Mulai Cuci",
    bgVar: "var(--status-received-bg)",
    inkVar: "var(--status-received-ink)",
    description: "Sepatu sudah masuk rak dan dicek kondisi awalnya.",
  },
  cleaning: {
    label: "Dikerjakan",
    shortLabel: "Dikerjakan",
    nextLabel: "Masuk Pengeringan",
    bgVar: "var(--status-cleaning-bg)",
    inkVar: "var(--status-cleaning-ink)",
    description: "Sedang dibersihkan atau ditreatment oleh teknisi.",
  },
  drying: {
    label: "Pengeringan",
    shortLabel: "Pengeringan",
    nextLabel: "Lanjut QC",
    bgVar: "var(--status-drying-bg)",
    inkVar: "var(--status-drying-ink)",
    description: "Dalam proses pengeringan suhu ruangan dan penghilang bau.",
  },
  qc: {
    label: "Quality Control",
    shortLabel: "QC",
    nextLabel: "Tandai Siap Diambil",
    bgVar: "var(--status-drying-bg)",
    inkVar: "var(--status-drying-ink)",
    description: "Pengecekan kebersihan akhir sebelum dikemas.",
  },
  ready: {
    label: "Siap Diambil",
    shortLabel: "Siap Diambil",
    nextLabel: "Tandai Sudah Diambil",
    bgVar: "var(--status-ready-bg)",
    inkVar: "var(--status-ready-ink)",
    description: "Sepatu sudah bersih, wangi, dan siap diambil di counter.",
  },
  picked_up: {
    label: "Selesai Diambil",
    shortLabel: "Selesai",
    bgVar: "var(--status-received-bg)",
    inkVar: "var(--status-received-ink)",
    description: "Sepatu telah diserahkan kepada pelanggan.",
  },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: "Tunai",
  qris: "QRIS",
  transfer: "Transfer",
};
