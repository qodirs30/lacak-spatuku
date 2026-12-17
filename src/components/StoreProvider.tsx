"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  ExpenseEntry,
  OrderShoeItem,
  OrderStatus,
  OutletProfile,
  PaymentMethod,
  ReKickStoreData,
  ServiceItem,
  ShoeOrder,
} from "@/lib/types";
import {
  addAfterPhotoInStore,
  addExpenseInStore,
  advanceOrderStatusInStore,
  createEmptyStore,
  createOrderInStore,
  createSampleStore,
  loadStore,
  recordPaymentInStore,
  saveStore,
} from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  deleteOrderFromCloud,
  deleteServiceFromCloud,
  fetchCloudStore,
  syncExpenseToCloud,
  syncOrderToCloud,
  syncOutletToCloud,
  syncPaymentToCloud,
  syncServiceToCloud,
} from "@/lib/cloudSync";

export type SyncState = "local" | "syncing" | "synced" | "error";

interface StoreContextValue {
  data: ReKickStoreData;
  hydrated: boolean;
  syncState: SyncState;
  syncError: string | null;
  retrySync: () => Promise<void>;
  storageError: string | null;
  clearStorageError: () => void;
  createOrder: (input: {
    customerName: string;
    customerPhone: string;
    items: Omit<OrderShoeItem, "id">[];
    paidAmount: number;
    paymentMethod: PaymentMethod;
    estimatedDoneAt: string;
    notes: string;
  }) => ShoeOrder;
  advanceStatus: (orderId: string, targetStatus?: OrderStatus, note?: string) => void;
  recordPayment: (orderId: string, amount: number, method: PaymentMethod) => void;
  addAfterPhoto: (orderId: string, itemId: string, photoDataUrl: string) => void;
  deleteOrder: (orderId: string) => void;
  addExpense: (expense: Omit<ExpenseEntry, "id" | "createdAt">) => void;
  updateOutlet: (outlet: OutletProfile) => void;
  upsertService: (service: ServiceItem) => void;
  deleteService: (serviceId: string) => void;
  loadSampleData: () => void;
  resetAllData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<ReKickStoreData>(createEmptyStore);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>(() =>
    isSupabaseConfigured() ? "syncing" : "local"
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  const persistLocal = useCallback((next: ReKickStoreData) => {
    setData(next);
    const res = saveStore(next);
    if (!res.ok && res.error) {
      setStorageError(res.error);
    } else {
      setStorageError(null);
    }
  }, []);

  const runCloudTask = useCallback(async (task: () => Promise<string | null>) => {
    if (!isSupabaseConfigured()) return;
    setSyncState("syncing");
    const err = await task();
    if (err) {
      setSyncState("error");
      setSyncError(err);
    } else {
      setSyncState("synced");
      setSyncError(null);
    }
  }, []);

  const retrySync = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setSyncState("local");
      setSyncError(null);
      return;
    }
    setSyncState("syncing");
    setSyncError(null);
    const res = await fetchCloudStore();
    if (res.ok && res.data) {
      persistLocal(res.data);
      setSyncState("synced");
    } else {
      setSyncState("error");
      setSyncError(res.error || "Gagal sinkron dengan Supabase.");
    }
  }, [persistLocal]);

  useEffect(() => {
    const loaded = loadStore();
    setData(loaded);
    setHydrated(true);

    if (isSupabaseConfigured()) {
      void (async () => {
        setSyncState("syncing");
        const res = await fetchCloudStore();
        if (res.ok && res.data) {
          persistLocal(res.data);
          setSyncState("synced");
          setSyncError(null);
        } else {
          setSyncState("error");
          setSyncError(res.error || "Gagal memuat data cloud.");
        }
      })();
    }
  }, [persistLocal]);

  const createOrder = useCallback(
    (input: Parameters<StoreContextValue["createOrder"]>[0]) => {
      const result = createOrderInStore(data, input);
      persistLocal(result.store);
      const newestPayment = result.store.payments[0];
      void runCloudTask(async () => {
        const outletErr = await syncOutletToCloud(result.store.outlet);
        if (outletErr) return outletErr;
        const orderErr = await syncOrderToCloud(result.order);
        if (orderErr) return orderErr;
        if (newestPayment && newestPayment.orderId === result.order.id) {
          return await syncPaymentToCloud(newestPayment);
        }
        return null;
      });
      return result.order;
    },
    [data, persistLocal, runCloudTask]
  );

  const advanceStatus = useCallback(
    (orderId: string, targetStatus?: OrderStatus, note?: string) => {
      const nextStore = advanceOrderStatusInStore(data, orderId, targetStatus, note);
      persistLocal(nextStore);
      const updated = nextStore.orders.find((o) => o.id === orderId);
      if (updated) {
        void runCloudTask(() => syncOrderToCloud(updated));
      }
    },
    [data, persistLocal, runCloudTask]
  );

  const recordPayment = useCallback(
    (orderId: string, amount: number, method: PaymentMethod) => {
      const nextStore = recordPaymentInStore(data, orderId, amount, method);
      persistLocal(nextStore);
      const updatedOrder = nextStore.orders.find((o) => o.id === orderId);
      const newestPayment = nextStore.payments[0];
      void runCloudTask(async () => {
        if (updatedOrder) {
          const e1 = await syncOrderToCloud(updatedOrder);
          if (e1) return e1;
        }
        if (newestPayment && newestPayment.orderId === orderId) {
          return await syncPaymentToCloud(newestPayment);
        }
        return null;
      });
    },
    [data, persistLocal, runCloudTask]
  );

  const addAfterPhoto = useCallback(
    (orderId: string, itemId: string, photoDataUrl: string) => {
      const nextStore = addAfterPhotoInStore(data, orderId, itemId, photoDataUrl);
      persistLocal(nextStore);
      const updated = nextStore.orders.find((o) => o.id === orderId);
      if (updated) {
        void runCloudTask(() => syncOrderToCloud(updated));
      }
    },
    [data, persistLocal, runCloudTask]
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      const nextStore: ReKickStoreData = {
        ...data,
        orders: data.orders.filter((o) => o.id !== orderId),
        payments: data.payments.filter((p) => p.orderId !== orderId),
      };
      persistLocal(nextStore);
      void runCloudTask(() => deleteOrderFromCloud(orderId));
    },
    [data, persistLocal, runCloudTask]
  );

  const addExpense = useCallback(
    (expense: Omit<ExpenseEntry, "id" | "createdAt">) => {
      const nextStore = addExpenseInStore(data, expense);
      persistLocal(nextStore);
      const newest = nextStore.expenses[0];
      if (newest) {
        void runCloudTask(() => syncExpenseToCloud(newest));
      }
    },
    [data, persistLocal, runCloudTask]
  );

  const updateOutlet = useCallback(
    (outlet: OutletProfile) => {
      persistLocal({ ...data, outlet });
      void runCloudTask(() => syncOutletToCloud(outlet));
    },
    [data, persistLocal, runCloudTask]
  );

  const upsertService = useCallback(
    (service: ServiceItem) => {
      const exists = data.services.some((s) => s.id === service.id);
      const services = exists
        ? data.services.map((s) => (s.id === service.id ? service : s))
        : [...data.services, service];
      persistLocal({ ...data, services });
      void runCloudTask(() => syncServiceToCloud(service));
    },
    [data, persistLocal, runCloudTask]
  );

  const deleteService = useCallback(
    (serviceId: string) => {
      persistLocal({
        ...data,
        services: data.services.filter((s) => s.id !== serviceId),
      });
      void runCloudTask(() => deleteServiceFromCloud(serviceId));
    },
    [data, persistLocal, runCloudTask]
  );

  const loadSampleData = useCallback(() => {
    const sample = createSampleStore();
    persistLocal(sample);
    if (isSupabaseConfigured()) {
      void runCloudTask(async () => {
        const e0 = await syncOutletToCloud(sample.outlet);
        if (e0) return e0;
        for (const s of sample.services) {
          const es = await syncServiceToCloud(s);
          if (es) return es;
        }
        for (const o of sample.orders) {
          const eo = await syncOrderToCloud(o);
          if (eo) return eo;
        }
        for (const p of sample.payments) {
          const ep = await syncPaymentToCloud(p);
          if (ep) return ep;
        }
        for (const ex of sample.expenses) {
          const eex = await syncExpenseToCloud(ex);
          if (eex) return eex;
        }
        return null;
      });
    }
  }, [persistLocal, runCloudTask]);

  const resetAllData = useCallback(() => {
    persistLocal(createEmptyStore());
  }, [persistLocal]);

  return (
    <StoreContext.Provider
      value={{
        data,
        hydrated,
        syncState,
        syncError,
        retrySync,
        storageError,
        clearStorageError: () => setStorageError(null),
        createOrder,
        advanceStatus,
        recordPayment,
        addAfterPhoto,
        deleteOrder,
        addExpense,
        updateOutlet,
        upsertService,
        deleteService,
        loadSampleData,
        resetAllData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useReKickStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useReKickStore harus dipakai di dalam StoreProvider.");
  }
  return ctx;
}
