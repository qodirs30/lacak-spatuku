import {
  ExpenseEntry,
  OutletProfile,
  PaymentEntry,
  ReKickStoreData,
  ServiceItem,
  ShoeOrder,
} from "./types";
import { DEFAULT_OUTLET, DEFAULT_SERVICES } from "./store";
import { DEFAULT_OUTLET_ID, getSupabaseClient } from "./supabase";

export interface PublicTrackingResult {
  order: ShoeOrder;
  outlet: OutletProfile;
}

export async function fetchCloudStore(
  outletId: string = DEFAULT_OUTLET_ID
): Promise<{
  ok: boolean;
  data?: ReKickStoreData;
  error?: string;
}> {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, error: "Supabase belum dikonfigurasi." };

  try {
    const [outletRes, servicesRes, ordersRes, paymentsRes, expensesRes] =
      await Promise.all([
        sb
          .from("rekick_outlets")
          .select("*")
          .eq("id", outletId)
          .maybeSingle(),
        sb
          .from("rekick_services")
          .select("*")
          .eq("outlet_id", outletId)
          .order("created_at", { ascending: true }),
        sb
          .from("rekick_orders")
          .select("*")
          .eq("outlet_id", outletId)
          .order("created_at", { ascending: false }),
        sb
          .from("rekick_payments")
          .select("*")
          .eq("outlet_id", outletId)
          .order("paid_at", { ascending: false }),
        sb
          .from("rekick_expenses")
          .select("*")
          .eq("outlet_id", outletId)
          .order("created_at", { ascending: false }),
      ]);

    const firstErr =
      outletRes.error ||
      servicesRes.error ||
      ordersRes.error ||
      paymentsRes.error ||
      expensesRes.error;

    if (firstErr) {
      return { ok: false, error: `${firstErr.code || "ERR"}: ${firstErr.message}` };
    }

    const outlet: OutletProfile = outletRes.data
      ? {
          name: outletRes.data.name,
          phone: outletRes.data.phone,
          address: outletRes.data.address || "",
          termsText: outletRes.data.terms_text || DEFAULT_OUTLET.termsText,
          planTier: outletRes.data.plan_tier || "trial",
        }
      : DEFAULT_OUTLET;

    const services: ServiceItem[] =
      servicesRes.data && servicesRes.data.length > 0
        ? servicesRes.data.map((r) => ({
            id: r.id,
            name: r.name,
            price: Number(r.price) || 0,
            estimatedDays: Number(r.estimated_days) || 3,
            isActive: Boolean(r.is_active),
          }))
        : DEFAULT_SERVICES;

    const orders: ShoeOrder[] = (ordersRes.data || []).map((r) => ({
      id: r.id,
      orderCode: r.order_code,
      customerName: r.customer_name,
      customerPhone: r.customer_phone,
      status: r.status,
      items: Array.isArray(r.items) ? r.items : [],
      totalAmount: Number(r.total_amount) || 0,
      paidAmount: Number(r.paid_amount) || 0,
      paymentStatus: r.payment_status,
      estimatedDoneAt: r.estimated_done_at,
      notes: r.notes || "",
      statusLogs: Array.isArray(r.status_logs) ? r.status_logs : [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    const payments: PaymentEntry[] = (paymentsRes.data || []).map((r) => ({
      id: r.id,
      orderId: r.order_id,
      orderCode: r.order_code,
      customerName: r.customer_name,
      amount: Number(r.amount) || 0,
      method: r.method,
      paidAt: r.paid_at,
    }));

    const expenses: ExpenseEntry[] = (expensesRes.data || []).map((r) => ({
      id: r.id,
      category: r.category,
      description: r.description,
      amount: Number(r.amount) || 0,
      expenseDate: r.expense_date,
      createdAt: r.created_at,
    }));

    return {
      ok: true,
      data: { outlet, services, orders, payments, expenses },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Gagal terhubung ke Supabase.",
    };
  }
}

export async function fetchPublicOrderByCode(
  orderCode: string
): Promise<PublicTrackingResult | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  try {
    const { data: orderRow, error } = await sb
      .from("rekick_orders")
      .select("*")
      .eq("order_code", orderCode)
      .maybeSingle();

    if (error || !orderRow) return null;

    const { data: outletRow } = await sb
      .from("rekick_outlets")
      .select("*")
      .eq("id", orderRow.outlet_id)
      .maybeSingle();

    const order: ShoeOrder = {
      id: orderRow.id,
      orderCode: orderRow.order_code,
      customerName: orderRow.customer_name,
      customerPhone: orderRow.customer_phone,
      status: orderRow.status,
      items: Array.isArray(orderRow.items) ? orderRow.items : [],
      totalAmount: Number(orderRow.total_amount) || 0,
      paidAmount: Number(orderRow.paid_amount) || 0,
      paymentStatus: orderRow.payment_status,
      estimatedDoneAt: orderRow.estimated_done_at,
      notes: orderRow.notes || "",
      statusLogs: Array.isArray(orderRow.status_logs) ? orderRow.status_logs : [],
      createdAt: orderRow.created_at,
      updatedAt: orderRow.updated_at,
    };

    const outlet: OutletProfile = outletRow
      ? {
          name: outletRow.name,
          phone: outletRow.phone,
          address: outletRow.address || "",
          termsText: outletRow.terms_text || DEFAULT_OUTLET.termsText,
          planTier: outletRow.plan_tier || "trial",
        }
      : DEFAULT_OUTLET;

    return { order, outlet };
  } catch {
    return null;
  }
}

export async function syncOutletToCloud(
  outlet: OutletProfile,
  outletId: string = DEFAULT_OUTLET_ID
): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { error } = await sb.from("rekick_outlets").upsert({
    id: outletId,
    name: outlet.name,
    phone: outlet.phone,
    address: outlet.address,
    terms_text: outlet.termsText,
    plan_tier: outlet.planTier,
  });
  return error ? `${error.code || "ERR"}: ${error.message}` : null;
}

export async function syncOrderToCloud(
  order: ShoeOrder,
  outletId: string = DEFAULT_OUTLET_ID
): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { error } = await sb.from("rekick_orders").upsert({
    id: order.id,
    outlet_id: outletId,
    order_code: order.orderCode,
    customer_name: order.customerName,
    customer_phone: order.customerPhone,
    status: order.status,
    items: order.items,
    total_amount: order.totalAmount,
    paid_amount: order.paidAmount,
    payment_status: order.paymentStatus,
    estimated_done_at: order.estimatedDoneAt,
    notes: order.notes,
    status_logs: order.statusLogs,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  });
  return error ? `${error.code || "ERR"}: ${error.message}` : null;
}

export async function deleteOrderFromCloud(orderId: string): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  await sb.from("rekick_payments").delete().eq("order_id", orderId);
  const { error } = await sb.from("rekick_orders").delete().eq("id", orderId);
  return error ? `${error.code || "ERR"}: ${error.message}` : null;
}

export async function syncPaymentToCloud(
  payment: PaymentEntry,
  outletId: string = DEFAULT_OUTLET_ID
): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { error } = await sb.from("rekick_payments").upsert({
    id: payment.id,
    outlet_id: outletId,
    order_id: payment.orderId,
    order_code: payment.orderCode,
    customer_name: payment.customerName,
    amount: payment.amount,
    method: payment.method,
    paid_at: payment.paidAt,
  });
  return error ? `${error.code || "ERR"}: ${error.message}` : null;
}

export async function syncExpenseToCloud(
  expense: ExpenseEntry,
  outletId: string = DEFAULT_OUTLET_ID
): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { error } = await sb.from("rekick_expenses").upsert({
    id: expense.id,
    outlet_id: outletId,
    category: expense.category,
    description: expense.description,
    amount: expense.amount,
    expense_date: expense.expenseDate,
    created_at: expense.createdAt,
  });
  return error ? `${error.code || "ERR"}: ${error.message}` : null;
}

export async function syncServiceToCloud(
  service: ServiceItem,
  outletId: string = DEFAULT_OUTLET_ID
): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { error } = await sb.from("rekick_services").upsert({
    id: service.id,
    outlet_id: outletId,
    name: service.name,
    price: service.price,
    estimated_days: service.estimatedDays,
    is_active: service.isActive,
  });
  return error ? `${error.code || "ERR"}: ${error.message}` : null;
}

export async function deleteServiceFromCloud(serviceId: string): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { error } = await sb.from("rekick_services").delete().eq("id", serviceId);
  return error ? `${error.code || "ERR"}: ${error.message}` : null;
}
