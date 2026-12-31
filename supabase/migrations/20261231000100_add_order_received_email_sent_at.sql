-- Track successful order-received email delivery to avoid routine duplicate receipts.
ALTER TABLE public.logbook_orders
ADD COLUMN IF NOT EXISTS order_received_email_sent_at timestamptz;
