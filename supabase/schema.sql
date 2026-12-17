-- outpost press — database schema, storage bucket and seed data.
-- Paste this into Supabase dashboard → SQL Editor → Run. It can be run again safely.

-- ───────────────────────── products ─────────────────────────
create table if not exists public.products (
  slug         text primary key,
  publisher    text not null,
  title        text not null,
  price        numeric(10,2) not null check (price >= 0),
  sale_price   numeric(10,2) check (sale_price >= 0),
  category     text not null check (category in ('books', 'albums', 'magazines', 'zines', 'accessories')),
  is_new       boolean not null default false,
  -- paths inside the "product-images" storage bucket
  images       text[] not null default '{}',
  inset_image  boolean not null default false,
  description  text not null default '',
  details      jsonb not null default '[]',
  tags         text[] not null default '{}',
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);

-- "create table if not exists" leaves an existing table alone, so the category list is (re)set here.
-- To add a category later: add it to this list and to CATEGORIES in src/data/products.ts.
alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('books', 'albums', 'magazines', 'zines', 'accessories'));

alter table public.products enable row level security;

drop policy if exists "products are public" on public.products;
create policy "products are public" on public.products
  for select to anon, authenticated using (true);

-- ───────────────────────── wishlist ─────────────────────────
create table if not exists public.wishlist_items (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_slug text not null references public.products (slug) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (user_id, product_slug)
);

alter table public.wishlist_items enable row level security;

drop policy if exists "read own wishlist" on public.wishlist_items;
create policy "read own wishlist" on public.wishlist_items
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "add to own wishlist" on public.wishlist_items;
create policy "add to own wishlist" on public.wishlist_items
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "remove from own wishlist" on public.wishlist_items;
create policy "remove from own wishlist" on public.wishlist_items
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ───────────────────────── delete account ─────────────────────────
-- Lets a logged-in user delete their own auth user (wishlist rows cascade).
create or replace function public.delete_own_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

-- ───────────────────────── storage ─────────────────────────
-- Public bucket: anyone can view images; only the dashboard / service key can upload.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

-- ───────────────────────── seed ─────────────────────────
insert into public.products
  (slug, publisher, title, price, sale_price, category, is_new, images, inset_image, description, details, tags, sort_order)
values
  ('living-proof-12-oclock', 'living proof', '12 o’clock', 80, null, 'books', true,
   '{12-oclock.png,12-oclock-2.png}', false,
   'Issue 8 of living proof — an independent print magazine about community, style and everyday life. 12 o’clock gathers portraits, conversations and essays photographed on the street, at home and in the places that shape the people in it.',
   '[{"label":"format","value":"230 × 300 mm"},{"label":"pages","value":"196"},{"label":"binding","value":"softcover"},{"label":"language","value":"english"},{"label":"publisher","value":"living proof"}]',
   '{magazines,culture,photography}', 1),
  ('nowadays-issue-1', 'nowadays', 'issue #1', 80, null, 'zines', true,
   '{nowadays-1.png}', false,
   'The debut issue of nowadays — slow, intimate photography and short texts about rest, rooms and the people we share them with.',
   '[{"label":"format","value":"210 × 297 mm"},{"label":"pages","value":"120"},{"label":"binding","value":"softcover"},{"label":"language","value":"english"},{"label":"publisher","value":"nowadays"}]',
   '{zines,photography}', 2),
  ('living-proof-the-london-issue', 'living proof', 'the london issue', 80, null, 'books', false,
   '{london-issue.png}', false,
   'living proof travels to London: bakers, barbers, DJs and neighbours photographed in the corners of the city they keep alive.',
   '[{"label":"format","value":"230 × 300 mm"},{"label":"pages","value":"212"},{"label":"binding","value":"softcover"},{"label":"language","value":"english"},{"label":"publisher","value":"living proof"}]',
   '{magazines,culture,travel}', 3),
  ('living-proof-the-portrait-issue', 'living proof', 'the portrait issue', 90, null, 'books', false,
   '{living-proof-portrait.png}', false,
   'A hardcover collection of portraits from the first years of living proof, printed on heavy matte paper with a linen-bound cover.',
   '[{"label":"format","value":"240 × 320 mm"},{"label":"pages","value":"256"},{"label":"binding","value":"hardcover"},{"label":"language","value":"english"},{"label":"publisher","value":"living proof"}]',
   '{books,photography,portraits}', 4),
  ('outlander-vol-1', 'outlander', 'vol. 1', 120, 60, 'zines', false,
   '{outlander.png}', true,
   'Outlander collects illustration, comics and pop-culture essays in a bold, oversized format. Last copies of the first volume.',
   '[{"label":"format","value":"240 × 300 mm"},{"label":"pages","value":"160"},{"label":"binding","value":"softcover"},{"label":"language","value":"english"},{"label":"publisher","value":"outlander"}]',
   '{zines,illustration,sale}', 5)
on conflict (slug) do update set
  publisher = excluded.publisher, title = excluded.title, price = excluded.price,
  sale_price = excluded.sale_price, category = excluded.category, is_new = excluded.is_new,
  images = excluded.images, inset_image = excluded.inset_image, description = excluded.description,
  details = excluded.details, tags = excluded.tags, sort_order = excluded.sort_order;

-- Avatars for the account settings page live in supabase/avatars.sql.
