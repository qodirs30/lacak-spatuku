import {
  ExpenseEntry,
  ORDER_STATUS_FLOW,
  OrderShoeItem,
  OrderStatus,
  OutletProfile,
  PaymentEntry,
  PaymentMethod,
  ReKickStoreData,
  ServiceItem,
  ShoeOrder,
} from "./types";

const STORAGE_KEY = "rekick_mvp_store_v1";

export const DEFAULT_OUTLET: OutletProfile = {
  name: "Re-Kick Workshop Semarang",
  phone: "081229001122",
  address: "Jl. Pleburan Barat No. 14, Semarang",
  termsText:
    "Batas pengambilan maksimal 30 hari sejak status Siap Diambil. Kondisi cacat bawaan tercatat pada foto sebelum cuci.",
  planTier: "trial",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  { id: "svc-fast", name: "Fast Clean", price: 30000, estimatedDays: 1, isActive: true },
  { id: "svc-deep", name: "Deep Clean", price: 50000, estimatedDays: 3, isActive: true },
  { id: "svc-unyellow", name: "Unyellowing Midsole", price: 75000, estimatedDays: 4, isActive: true },
  { id: "svc-repaint", name: "Repaint Upper / Midsole", price: 120000, estimatedDays: 5, isActive: true },
  { id: "svc-reglue", name: "Reglue Sol Lepas", price: 65000, estimatedDays: 4, isActive: true },
];

export function createDemoOrder(): ShoeOrder {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 26 * 60 * 60 * 1000);
  const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  return {
    id: "demo-order-01",
    orderCode: "RK-DEMO-01",
    customerName: "Raka Pratama (Contoh)",
    customerPhone: "081234567890",
    status: "drying",
    items: [
      {
        id: "demo-item-1",
        serviceId: "svc-deep",
        serviceName: "Deep Clean",
        shoeBrand: "Nike Air Force 1",
        shoeColor: "Putih",
        conditionNotes: "Noda lumpur di midsole kanan, tali agak kusam",
        price: 50000,
        beforePhotos: [],
        afterPhotos: [],
      },
      {
        id: "demo-item-2",
        serviceId: "svc-fast",
        serviceName: "Fast Clean",
        shoeBrand: "New Balance 550",
        shoeColor: "Putih Abu",
        conditionNotes: "Debu pemakaian harian",
        price: 30000,
        beforePhotos: [],
        afterPhotos: [],
      },
    ],
    totalAmount: 80000,
    paidAmount: 30000,
    paymentStatus: "partial",
    estimatedDoneAt: tomorrow.toISOString(),
    notes: "Tali sepatu dicuci terpisah",
    statusLogs: [
      {
        status: "received",
        changedAt: yesterday.toISOString(),
        note: "Diterima di counter",
      },
      {
        status: "cleaning",
        changedAt: new Date(yesterday.getTime() + 4 * 60 * 60 * 1000).toISOString(),
        note: "Mulai deep clean upper & midsole",
      },
      {
        status: "drying",
        changedAt: sixHoursAgo.toISOString(),
        note: "Masuk ruang pengeringan",
      },
    ],
    createdAt: yesterday.toISOString(),
    updatedAt: sixHoursAgo.toISOString(),
  };
}

export function createEmptyStore(): ReKickStoreData {
  return {
    outlet: DEFAULT_OUTLET,
    services: DEFAULT_SERVICES,
    orders: [],
    payments: [],
    expenses: [],
  };
}

export function createSampleStore(): ReKickStoreData {
  const now = new Date();
  const demo1 = createDemoOrder();

  const readyTenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
  const demo2: ShoeOrder = {
    id: "sample-order-02",
    orderCode: "RK-2612-002",
    customerName: "Dina Kartika (Contoh)",
    customerPhone: "085611223344",
    status: "ready",
    items: [
      {
        id: "sample-item-2",
        serviceId: "svc-unyellow",
        serviceName: "Unyellowing Midsole",
        shoeBrand: "Adidas Samba OG",
        shoeColor: "Hitam Gum",
        conditionNotes: "Midsole agak menguning di bagian tumit",
        price: 75000,
        beforePhotos: [],
        afterPhotos: [],
      },
    ],
    totalAmount: 75000,
    paidAmount: 75000,
    paymentStatus: "paid",
    estimatedDoneAt: readyTenDaysAgo.toISOString(),
    notes: "",
    statusLogs: [
      {
        status: "received",
        changedAt: new Date(readyTenDaysAgo.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        status: "ready",
        changedAt: readyTenDaysAgo.toISOString(),
        note: "Selesai QC, siap diambil",
      },
    ],
    createdAt: new Date(readyTenDaysAgo.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: readyTenDaysAgo.toISOString(),
  };

  const overdueYesterday = new Date(now.getTime() - 20 * 60 * 60 * 1000);
  const demo3: ShoeOrder = {
    id: "sample-order-03",
    orderCode: "RK-2612-003",
    customerName: "Bagas Saputra (Contoh)",
    customerPhone: "081399887766",
    status: "cleaning",
    items: [
      {
        id: "sample-item-3",
        serviceId: "svc-deep",
        serviceName: "Deep Clean",
        shoeBrand: "Vans Old Skool",
        shoeColor: "Hitam Putih",
        conditionNotes: "Suede di toebox agak pudar",
        price: 50000,
        beforePhotos: [],
        afterPhotos: [],
      },
    ],
    totalAmount: 50000,
    paidAmount: 0,
    paymentStatus: "unpaid",
    estimatedDoneAt: overdueYesterday.toISOString(),
    notes: "Minta cepat kalau bisa",
    statusLogs: [
      {
        status: "received",
        changedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        status: "cleaning",
        changedAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
      },
    ],
    createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
  };

  const payments: PaymentEntry[] = [
    {
      id: "pay-demo-1",
      orderId: demo1.id,
      orderCode: demo1.orderCode,
      customerName: demo1.customerName,
      amount: 30000,
      method: "qris",
      paidAt: demo1.createdAt,
    },
    {
      id: "pay-demo-2",
      orderId: demo2.id,
      orderCode: demo2.orderCode,
      customerName: demo2.customerName,
      amount: 75000,
      method: "transfer",
      paidAt: demo2.createdAt,
    },
  ];

  const expenses: ExpenseEntry[] = [
    {
      id: "exp-demo-1",
      category: "Bahan Cuci",
      description: "Sabun cleaner premium 1 liter & sikat suede",
      amount: 85000,
      expenseDate: now.toISOString().slice(0, 10),
      createdAt: now.toISOString(),
    },
  ];

  return {
    outlet: DEFAULT_OUTLET,
    services: DEFAULT_SERVICES,
    orders: [demo1, demo3, demo2],
    payments,
    expenses,
  };
}

export function loadStore(scopeKey: string = "local"): ReKickStoreData {
  if (typeof window === "undefined") return createEmptyStore();
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEY}_${scopeKey}`) ||
      (scopeKey === "local" ? window.localStorage.getItem(STORAGE_KEY) : null);
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw) as Partial<ReKickStoreData>;
    return {
      outlet: parsed.outlet ?? DEFAULT_OUTLET,
      services: parsed.services?.length ? parsed.services : DEFAULT_SERVICES,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch {
    return createEmptyStore();
  }
}

export function saveStore(
  data: ReKickStoreData,
  scopeKey: string = "local"
): { ok: boolean; error?: string } {
  if (typeof window === "undefined") return { ok: true };
  try {
    window.localStorage.setItem(`${STORAGE_KEY}_${scopeKey}`, JSON.stringify(data));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Penyimpanan browser penuh. Kurangi ukuran/jumlah foto atau hapus order lama.",
    };
  }
}

export function generateOrderCode(existingOrders: ShoeOrder[]): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 10; attempt++) {
    let suffix = "";
    for (let i = 0; i < 4; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `RK-${yy}${mm}-${suffix}`;
    if (!existingOrders.some((o) => o.orderCode === candidate)) {
      return candidate;
    }
  }
  return `RK-${yy}${mm}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export function getNextStatus(current: OrderStatus): OrderStatus | null {
  const idx = ORDER_STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= ORDER_STATUS_FLOW.length - 1) return null;
  return ORDER_STATUS_FLOW[idx + 1];
}

export function createOrderInStore(
  store: ReKickStoreData,
  input: {
    customerName: string;
    customerPhone: string;
    items: Omit<OrderShoeItem, "id">[];
    paidAmount: number;
    paymentMethod: PaymentMethod;
    estimatedDoneAt: string;
    notes: string;
  }
): { store: ReKickStoreData; order: ShoeOrder } {
  const nowIso = new Date().toISOString();
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const orderCode = generateOrderCode(store.orders);
  const items: OrderShoeItem[] = input.items.map((item, idx) => ({
    ...item,
    id: `item-${Date.now()}-${idx}`,
  }));
  const totalAmount = items.reduce((sum, item) => sum + item.price, 0);
  const paidAmount = Math.min(Math.max(0, input.paidAmount), totalAmount);
  const paymentStatus =
    paidAmount >= totalAmount && totalAmount > 0
      ? "paid"
      : paidAmount > 0
        ? "partial"
        : "unpaid";

  const order: ShoeOrder = {
    id: orderId,
    orderCode,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    status: "received",
    items,
    totalAmount,
    paidAmount,
    paymentStatus,
    estimatedDoneAt: input.estimatedDoneAt,
    notes: input.notes.trim(),
    statusLogs: [
      {
        status: "received",
        changedAt: nowIso,
        note: "Order diterima di counter",
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const payments = [...store.payments];
  if (paidAmount > 0) {
    payments.unshift({
      id: `pay-${Date.now()}`,
      orderId: order.id,
      orderCode: order.orderCode,
      customerName: order.customerName,
      amount: paidAmount,
      method: input.paymentMethod,
      paidAt: nowIso,
    });
  }

  return {
    order,
    store: {
      ...store,
      orders: [order, ...store.orders],
      payments,
    },
  };
}

export function advanceOrderStatusInStore(
  store: ReKickStoreData,
  orderId: string,
  targetStatus?: OrderStatus,
  note?: string
): ReKickStoreData {
  const nowIso = new Date().toISOString();
  return {
    ...store,
    orders: store.orders.map((order) => {
      if (order.id !== orderId) return order;
      const next = targetStatus ?? getNextStatus(order.status);
      if (!next || next === order.status) return order;
      return {
        ...order,
        status: next,
        updatedAt: nowIso,
        statusLogs: [
          ...order.statusLogs,
          {
            status: next,
            changedAt: nowIso,
            note: note || undefined,
          },
        ],
      };
    }),
  };
}

export function recordPaymentInStore(
  store: ReKickStoreData,
  orderId: string,
  amount: number,
  method: PaymentMethod
): ReKickStoreData {
  const nowIso = new Date().toISOString();
  const target = store.orders.find((o) => o.id === orderId);
  if (!target || amount <= 0) return store;

  const remaining = Math.max(0, target.totalAmount - target.paidAmount);
  const applied = Math.min(amount, remaining);
  if (applied <= 0) return store;

  const newPaid = target.paidAmount + applied;
  const newStatus = newPaid >= target.totalAmount ? "paid" : "partial";

  const payment: PaymentEntry = {
    id: `pay-${Date.now()}`,
    orderId: target.id,
    orderCode: target.orderCode,
    customerName: target.customerName,
    amount: applied,
    method,
    paidAt: nowIso,
  };

  return {
    ...store,
    orders: store.orders.map((o) =>
      o.id === orderId
        ? { ...o, paidAmount: newPaid, paymentStatus: newStatus, updatedAt: nowIso }
        : o
    ),
    payments: [payment, ...store.payments],
  };
}

export function addAfterPhotoInStore(
  store: ReKickStoreData,
  orderId: string,
  itemId: string,
  photoDataUrl: string
): ReKickStoreData {
  return {
    ...store,
    orders: store.orders.map((order) => {
      if (order.id !== orderId) return order;
      return {
        ...order,
        updatedAt: new Date().toISOString(),
        items: order.items.map((item) =>
          item.id === itemId
            ? { ...item, afterPhotos: [...item.afterPhotos, photoDataUrl].slice(0, 3) }
            : item
        ),
      };
    }),
  };
}

export function addExpenseInStore(
  store: ReKickStoreData,
  expense: Omit<ExpenseEntry, "id" | "createdAt">
): ReKickStoreData {
  const entry: ExpenseEntry = {
    ...expense,
    id: `exp-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  return {
    ...store,
    expenses: [entry, ...store.expenses],
  };
}
