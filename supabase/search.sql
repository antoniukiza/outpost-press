-- outpost press — cache for the "find me something" search (supabase/functions/recommend).
-- Paste into Supabase dashboard → SQL Editor → Run. Safe to run again.
--
-- The search function turns each product's description and tags into embeddings
-- (lists of numbers that capture meaning) and stores them here, so they're only
-- computed once per product, and again only when its text changes.

create table if not exists public.product_embeddings (
  slug       text primary key references public.products (slug) on delete cascade,
  -- the exact text that was embedded; when it no longer matches the product, it's recomputed
  source     text not null,
  -- [{ text, sentence, v: number[384] }, ...]
  chunks     jsonb not null,
  updated_at timestamptz not null default now()
);

-- RLS on with no policies: only the Edge Function (service role) can read or write it.
alter table public.product_embeddings enable row level security;
