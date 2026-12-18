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
import { DEFAULT_OUTLET_ID, getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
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
  authChecked: boolean;
  authRequired: boolean;
  userEmail: string | null;
  outletId: string;
  signOut: () => Promise<void>;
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
  const authRequired = isSupabaseConfigured();
  const [data, setData] = useState<ReKickStoreData>(createEmptyStore);
  const [hydrated, setHydrated] = useState(false);
  const [authChecked, setAuthChecked] = useState(!authRequired);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [outletId, setOutletId] = useState<string>(DEFAULT_OUTLET_ID);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>(() =>
    authRequired ? "syncing" : "local"
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  const persistLocal = useCallback(
    (next: ReKickStoreData, scope: string = outletId) => {
      setData(next);
      const res = saveStore(next, scope);
      if (!res.ok && res.error) {
        setStorageError(res.error);
      } else {
        setStorageError(null);
      }
    },
    [outletId]
  );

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

  const loadForOutlet = useCallback(
    async (
      targetOutletId: string,
      onboardingMeta?: {
        outlet_name?: string;
        outlet_phone?: string;
        outlet_address?: string;
      }
    ) => {
      const localCached = loadStore(targetOutletId);
      setData(localCached);
      setHydrated(true);

      if (!isSupabaseConfigured()) {
        setSyncState("local");
        return;
      }

      setSyncState("syncing");
      setSyncError(null);
      const res = await fetchCloudStore(targetOutletId);
      if (res.ok && res.data) {
        let finalData = res.data;

        // First-time login after email confirmation: bootstrap outlet & default services
        if (
          onboardingMeta?.outlet_name &&
          finalData.orders.length === 0 &&
          finalData.outlet.name === "Re-Kick Workshop Semarang"
        ) {
          const bootstrappedOutlet: OutletProfile = {
            ...finalData.outlet,
            name: onboardingMeta.outlet_name,
            phone: onboardingMeta.outlet_phone || finalData.outlet.phone,
            address: onboardingMeta.outlet_address || "",
          };
          await syncOutletToCloud(bootstrappedOutlet, targetOutletId);
          for (const svc of finalData.services) {
            await syncServiceToCloud(
              {
                ...svc,
                id: svc.id.startsWith(targetOutletId.slice(0, 8))
                  ? svc.id
                  : `${targetOutletId.slice(0, 8)}-${svc.id}`,
              },
              targetOutletId
            );
          }
          finalData = { ...finalData, outlet: bootstrappedOutlet };
        }

        setData(finalData);
        saveStore(finalData, targetOutletId);
        setSyncState("synced");
      } else {
        setSyncState("error");
        setSyncError(res.error || "Gagal memuat data cloud.");
      }
    },
    []
  );

  const retrySync = useCallback(async () => {
    await loadForOutlet(outletId);
  }, [loadForOutlet, outletId]);

  const signOut = useCallback(async () => {
    const sb = getSupabaseClient();
    if (sb) {
      await sb.auth.signOut();
    }
    setUserEmail(null);
    setOutletId(DEFAULT_OUTLET_ID);
    setData(createEmptyStore());
  }, []);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) {
      const loaded = loadStore("local");
      setData(loaded);
      setHydrated(true);
      setAuthChecked(true);
      setSyncState("local");
      return;
    }

    let mounted = true;

    const applySession = async (
      session: {
        user?: {
          id: string;
          email?: string;
          user_metadata?: {
            outlet_name?: string;
            outlet_phone?: string;
            outlet_address?: string;
          };
        };
      } | null
    ) => {
      if (!mounted) return;
      if (session?.user) {
        const uid = session.user.id;
        setUserEmail(session.user.email ?? null);
        setOutletId(uid);
        setAuthChecked(true);
        await loadForOutlet(uid, session.user.user_metadata);
      } else {
        setUserEmail(null);
        setOutletId(DEFAULT_OUTLET_ID);
        setData(createEmptyStore());
        setHydrated(true);
        setAuthChecked(true);
      }
    };

    void sb.auth.getSession().then(({ data: sessionData }) => {
      void applySession(sessionData.session);
    });

    const { data: listener } = sb.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadForOutlet]);

  const createOrder = useCallback(
    (input: Parameters<StoreContextValue["createOrder"]>[0]) => {
      const result = createOrderInStore(data, input);
      persistLocal(result.store, outletId);
      const newestPayment = result.store.payments[0];
      void runCloudTask(async () => {
        const outletErr = await syncOutletToCloud(result.store.outlet, outletId);
        if (outletErr) return outletErr;
        const orderErr = await syncOrderToCloud(result.order, outletId);
        if (orderErr) return orderErr;
        if (newestPayment && newestPayment.orderId === result.order.id) {
          return await syncPaymentToCloud(newestPayment, outletId);
        }
        return null;
      });
      return result.order;
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const advanceStatus = useCallback(
    (orderId: string, targetStatus?: OrderStatus, note?: string) => {
      const nextStore = advanceOrderStatusInStore(data, orderId, targetStatus, note);
      persistLocal(nextStore, outletId);
      const updated = nextStore.orders.find((o) => o.id === orderId);
      if (updated) {
        void runCloudTask(() => syncOrderToCloud(updated, outletId));
      }
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const recordPayment = useCallback(
    (orderId: string, amount: number, method: PaymentMethod) => {
      const nextStore = recordPaymentInStore(data, orderId, amount, method);
      persistLocal(nextStore, outletId);
      const updatedOrder = nextStore.orders.find((o) => o.id === orderId);
      const newestPayment = nextStore.payments[0];
      void runCloudTask(async () => {
        if (updatedOrder) {
          const e1 = await syncOrderToCloud(updatedOrder, outletId);
          if (e1) return e1;
        }
        if (newestPayment && newestPayment.orderId === orderId) {
          return await syncPaymentToCloud(newestPayment, outletId);
        }
        return null;
      });
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const addAfterPhoto = useCallback(
    (orderId: string, itemId: string, photoDataUrl: string) => {
      const nextStore = addAfterPhotoInStore(data, orderId, itemId, photoDataUrl);
      persistLocal(nextStore, outletId);
      const updated = nextStore.orders.find((o) => o.id === orderId);
      if (updated) {
        void runCloudTask(() => syncOrderToCloud(updated, outletId));
      }
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      const nextStore: ReKickStoreData = {
        ...data,
        orders: data.orders.filter((o) => o.id !== orderId),
        payments: data.payments.filter((p) => p.orderId !== orderId),
      };
      persistLocal(nextStore, outletId);
      void runCloudTask(() => deleteOrderFromCloud(orderId));
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const addExpense = useCallback(
    (expense: Omit<ExpenseEntry, "id" | "createdAt">) => {
      const nextStore = addExpenseInStore(data, expense);
      persistLocal(nextStore, outletId);
      const newest = nextStore.expenses[0];
      if (newest) {
        void runCloudTask(() => syncExpenseToCloud(newest, outletId));
      }
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const updateOutlet = useCallback(
    (outlet: OutletProfile) => {
      persistLocal({ ...data, outlet }, outletId);
      void runCloudTask(() => syncOutletToCloud(outlet, outletId));
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const upsertService = useCallback(
    (service: ServiceItem) => {
      const exists = data.services.some((s) => s.id === service.id);
      const services = exists
        ? data.services.map((s) => (s.id === service.id ? service : s))
        : [...data.services, service];
      persistLocal({ ...data, services }, outletId);
      void runCloudTask(() => syncServiceToCloud(service, outletId));
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const deleteService = useCallback(
    (serviceId: string) => {
      persistLocal(
        {
          ...data,
          services: data.services.filter((s) => s.id !== serviceId),
        },
        outletId
      );
      void runCloudTask(() => deleteServiceFromCloud(serviceId));
    },
    [data, outletId, persistLocal, runCloudTask]
  );

  const loadSampleData = useCallback(() => {
    const sample = createSampleStore();
    persistLocal(sample, outletId);
    if (isSupabaseConfigured()) {
      void runCloudTask(async () => {
        const e0 = await syncOutletToCloud(sample.outlet, outletId);
        if (e0) return e0;
        for (const s of sample.services) {
          const es = await syncServiceToCloud(
            { ...s, id: `${outletId.slice(0, 8)}-${s.id}` },
            outletId
          );
          if (es) return es;
        }
        for (const o of sample.orders) {
          const eo = await syncOrderToCloud(o, outletId);
          if (eo) return eo;
        }
        for (const p of sample.payments) {
          const ep = await syncPaymentToCloud(p, outletId);
          if (ep) return ep;
        }
        for (const ex of sample.expenses) {
          const eex = await syncExpenseToCloud(ex, outletId);
          if (eex) return eex;
        }
        return null;
      });
    }
  }, [outletId, persistLocal, runCloudTask]);

  const resetAllData = useCallback(() => {
    persistLocal(createEmptyStore(), outletId);
  }, [outletId, persistLocal]);

  return (
    <StoreContext.Provider
      value={{
        data,
        hydrated,
        authChecked,
        authRequired,
        userEmail,
        outletId,
        signOut,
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
