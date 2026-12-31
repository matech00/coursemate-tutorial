alter table public.logbook_orders
add column if not exists pickup_email_sent_at timestamptz;
