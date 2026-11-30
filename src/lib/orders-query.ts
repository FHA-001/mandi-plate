// Shared by the orders page and the "load more" action.
export const BOARD_COLS =
  'id,reference,customer_name,phone,notes,pickup_time,total_kobo,status,payment_method,payment_status,created_at,pii_purged_at,order_items(id,name_snapshot,quantity,selected_options)';
export const ACTIVE_STATUSES = ['pending', 'confirmed', 'preparing', 'ready'];
export const DONE_STATUSES = ['completed', 'cancelled'];
export const PAGE_SIZE = 20;
