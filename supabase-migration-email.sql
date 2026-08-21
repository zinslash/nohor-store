-- ═══════════════════════════════════════════════════════
--  NOHOR STORE — migration: add customer email to orders
--  Paste into Supabase → SQL Editor → Run
-- ═══════════════════════════════════════════════════════

alter table orders add column if not exists customer_email text;
