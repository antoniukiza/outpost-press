# outpost press — web store (scope 1: mock app)

Vite + React + Tailwind v4 + shadcn/ui, built from the Figma file
"Untitled" (main page, log in, sign up, interactions, product page).

```bash
npm install
npm run dev     # http://localhost:5173
npm run build
```

## Routes

| path | screen |
| --- | --- |
| `/` | sale banner + product grid (Figma `main page`) |
| `/shop/:category` | new, books, albums, magazines, zines, accessories, sale |
| `/product/:slug` | product page: sticky gallery, scrolling info (Figma `product page`) |
| `/login`, `/signup` | email + password (Figma `log in`, `sign up`) |
| `/wishlist` | saved items (log in required) |
| `/account` | account settings (Figma `account-settings`): avatar, name, new password; then wishlist link, log out, delete account |

## Supabase (scope 2)

1. Copy `.env.example` to `.env.local` and fill in the project URL, publishable key and secret key.
2. Supabase dashboard → SQL Editor: run `supabase/schema.sql`. It creates the `products` and
   `wishlist_items` tables with row-level security, the `delete_own_account()` function and the public
   `product-images` bucket, and seeds the five products. It is safe to run again.
   Then run `supabase/avatars.sql`, which creates the `avatars` bucket. Each user can only write to their own folder.
3. `npm run upload-images` uploads `src/assets/products/*` to the bucket (this is the only place the secret key is used).
4. Restart `npm run dev`.

| file | what |
| --- | --- |
| `src/lib/supabase.ts` | client and `productImageUrl()` |
| `src/lib/auth.tsx` | Supabase Auth: sign up (with the email-confirmation flow), log in, log out, change email or password (checks the current password), delete account |
| `src/lib/catalog.tsx` | loads `products` once |
| `src/lib/wishlist.tsx` | `wishlist_items`, with optimistic toggle |
| `src/lib/cart.tsx` | still localStorage only (not in scope) |

## AI search ("find me something")

The SEARCH button in the nav opens a dropdown search bar ([`SearchDropdown`](src/components/SearchDropdown.tsx)) that
sends the shopper's description to the Supabase Edge Function [`recommend`](supabase/functions/recommend/index.ts)
and shows up to 3 products with a reason each. The function returns `{ message, picks: [{ slug, reason }] }`.

**Free version (deployed):** uses `gte-small`, the embedding model built into Supabase Edge Functions — no API key.
It compares the description with each product's tag line and description sentences by meaning, handles
"under 100 pln"-style price limits, and uses the best-matching description sentence as the reason.
Product embeddings are cached in `product_embeddings` ([supabase/search.sql](supabase/search.sql)) and recomputed
automatically when a product's text changes.

Setup: run `supabase/search.sql` in the SQL Editor, then create an Edge Function named `recommend`
(dashboard → Edge Functions → Deploy a new function → Via Editor) with the contents of
`supabase/functions/recommend/index.ts`, and turn off "Enforce JWT verification" so visitors who aren't logged in can search.

**Claude version (optional):** [`supabase/functions/recommend-claude`](supabase/functions/recommend-claude/index.ts)
writes the picks and reasons with Claude and understands requests better. It needs an `ANTHROPIC_API_KEY`
secret (from platform.claude.com). To switch, deploy that file's contents as the `recommend` function.
