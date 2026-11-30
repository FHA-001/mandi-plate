import type { OrderStatus, PaymentStatus } from '@/types';

export type OrderItemRow = { id: string; name_snapshot: string; quantity: number; line_total_kobo: number; selected_options: { group: string; option: string; price_kobo: number }[] };
export type OrderRow = {
  id: string; reference: string; customer_name: string; phone: string; email: string | null; notes: string | null;
  pickup_time: string; subtotal_kobo: number; service_fee_kobo: number; total_kobo: number;
  status: OrderStatus; payment_method: 'bank_transfer' | 'pay_on_pickup'; payment_status: PaymentStatus;
  receipt_path: string | null; receipt_uploaded_at: string | null; payment_rejection_reason: string | null;
  expires_at: string | null; created_at: string; pii_purged_at: string | null; order_items: OrderItemRow[];
};

/** Slim version of an order for the live board: only the columns the board shows (smaller, faster responses). */
export type BoardOrder = Pick<OrderRow, 'id' | 'reference' | 'customer_name' | 'phone' | 'notes' | 'pickup_time' | 'total_kobo' | 'status' | 'payment_method' | 'payment_status' | 'created_at' | 'pii_purged_at'> & {
  order_items: Pick<OrderItemRow, 'id' | 'name_snapshot' | 'quantity' | 'selected_options'>[];
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'New', confirmed: 'Confirmed', preparing: 'Preparing', ready: 'Ready for pickup', completed: 'Collected', cancelled: 'Cancelled',
};
export const PAY_LABEL: Record<PaymentStatus, string> = {
  awaiting_payment: 'Awaiting payment', receipt_submitted: 'Receipt to check', paid: 'Paid', rejected: 'Receipt rejected', pay_on_pickup: 'Pay on pickup', expired: 'Expired',
};
export const PAY_TONE: Record<PaymentStatus, string> = {
  awaiting_payment: 'bg-paper text-ink border-ink/40', receipt_submitted: 'bg-sun text-ink border-ink', paid: 'bg-emerald-100 text-emerald-900 border-emerald-700',
  rejected: 'bg-red-100 text-red-800 border-red-600', pay_on_pickup: 'bg-soft text-ink border-ink/40', expired: 'bg-red-100 text-red-800 border-red-600',
};

/** Allowed next steps. Completed and cancelled orders cannot change. */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'], confirmed: ['preparing', 'cancelled'], preparing: ['ready', 'cancelled'], ready: ['completed', 'cancelled'], completed: [], cancelled: [],
};
export const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  confirmed: 'Confirm order', preparing: 'Start preparing', ready: 'Mark ready for pickup', completed: 'Mark collected', cancelled: 'Cancel order',
};

/** Bank-transfer orders must be paid before the kitchen starts. */
export const canAdvance = (o: Pick<OrderRow, 'payment_method' | 'payment_status'>) => o.payment_method !== 'bank_transfer' || o.payment_status === 'paid';

export const needsAttention = (o: Pick<OrderRow, 'status' | 'payment_status'>) =>
  o.status !== 'cancelled' && (o.payment_status === 'receipt_submitted' || (o.status === 'pending' && (o.payment_status === 'pay_on_pickup' || o.payment_status === 'paid')));
