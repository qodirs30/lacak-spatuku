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

interface StoreContextValue {
  data: ReKickStoreData;
  hydrated: boolean;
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

  useEffect(() => {
    const loaded = loadStore();
    setData(loaded);
    setHydrated(true);
  }, []);

  const persist = useCallback((next: ReKickStoreData) => {
    setData(next);
    const res = saveStore(next);
    if (!res.ok && res.error) {
      setStorageError(res.error);
    } else {
      setStorageError(null);
    }
  }, []);

  const createOrder = useCallback(
    (input: Parameters<StoreContextValue["createOrder"]>[0]) => {
      const result = createOrderInStore(data, input);
      persist(result.store);
      return result.order;
    },
    [data, persist]
  );

  const advanceStatus = useCallback(
    (orderId: string, targetStatus?: OrderStatus, note?: string) => {
      persist(advanceOrderStatusInStore(data, orderId, targetStatus, note));
    },
    [data, persist]
  );

  const recordPayment = useCallback(
    (orderId: string, amount: number, method: PaymentMethod) => {
      persist(recordPaymentInStore(data, orderId, amount, method));
    },
    [data, persist]
  );

  const addAfterPhoto = useCallback(
    (orderId: string, itemId: string, photoDataUrl: string) => {
      persist(addAfterPhotoInStore(data, orderId, itemId, photoDataUrl));
    },
    [data, persist]
  );

  const addExpense = useCallback(
    (expense: Omit<ExpenseEntry, "id" | "createdAt">) => {
      persist(addExpenseInStore(data, expense));
    },
    [data, persist]
  );

  const updateOutlet = useCallback(
    (outlet: OutletProfile) => {
      persist({ ...data, outlet });
    },
    [data, persist]
  );

  const upsertService = useCallback(
    (service: ServiceItem) => {
      const exists = data.services.some((s) => s.id === service.id);
      const services = exists
        ? data.services.map((s) => (s.id === service.id ? service : s))
        : [...data.services, service];
      persist({ ...data, services });
    },
    [data, persist]
  );

  const deleteService = useCallback(
    (serviceId: string) => {
      persist({
        ...data,
        services: data.services.filter((s) => s.id !== serviceId),
      });
    },
    [data, persist]
  );

  const loadSampleData = useCallback(() => {
    persist(createSampleStore());
  }, [persist]);

  const resetAllData = useCallback(() => {
    persist(createEmptyStore());
  }, [persist]);

  return (
    <StoreContext.Provider
      value={{
        data,
        hydrated,
        storageError,
        clearStorageError: () => setStorageError(null),
        createOrder,
        advanceStatus,
        recordPayment,
        addAfterPhoto,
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
