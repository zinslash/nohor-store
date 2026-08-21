-- ═══════════════════════════════════════════════════════
--  NOHOR STORE — migration: add delivery zone + fee (COD)
--  Paste into Supabase → SQL Editor → Run
-- ═══════════════════════════════════════════════════════

alter table orders add column if not exists delivery_zone text;
alter table orders add column if not exists delivery_fee integer;
