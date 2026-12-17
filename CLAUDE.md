# outpost press — sklep internetowy

Sklep z książkami, płytami i zinami. Vite + React 19 + TypeScript + Tailwind v4 + shadcn/ui (Base UI) + Supabase.
Repo: GitHub `antoniukiza/outpost-press`, deploy: Vercel (produkcja z `main`, preview dla każdego PR).

## Jak pracujemy

- Właścicielka projektu uczy się programowania. **Tłumacz każdy krok po polsku, prostym językiem**: co robisz, po co, i co ona ma kliknąć (GitHub, Vercel, Supabase).
- Kod, komentarze, nazwy i teksty w UI piszemy **po angielsku**, małymi literami (styl marki: "recently added", "sign up").
- Najpierw design w Figmie, potem kod. Gdy użytkowniczka mówi „zrób w Figmie”, nie ruszaj kodu.
- Zmiany idą przez branch → PR → podgląd na Vercel → **Squash and merge** → usunięcie brancha. Nigdy nie commituj prosto do `main`. Commituj i pushuj dopiero na prośbę.

## Komendy

```bash
npm run dev            # http://localhost:5173
npm run build          # tsc + vite build — uruchom przed każdym PR
npm run lint           # oxlint
npm run upload-images  # wysyła src/assets/products/* do bucketu Supabase (używa secret key)
```

Nie ma testów. Sprawdzaj zmiany w przeglądarce (Playwright MCP, zrzuty zapisuj w `.playwright-mcp/`).

## Struktura

| ścieżka | co |
| --- | --- |
| `src/App.tsx` | routing + układ: Header, strony, Footer |
| `src/pages/` | Home, Shop (`/shop/:category`, `/shop/all`), Topic (`/topic/:topic`), Product, Login, SignUp, Wishlist, Account |
| `src/components/Listing.tsx` | strona kategorii/tematu: filtry, sortowanie, paginacja (15 na stronę), stan w URL (`?filter=&sort=&page=`) |
| `src/components/ui/` | komponenty shadcn (button, input, label, sonner) |
| `src/data/products.ts` | typ `Product`, `CATEGORIES`, `CATEGORY_LABELS`, `TOPICS`, `newestFirst()` |
| `src/lib/` | `supabase.ts` (klient, `productImageUrl`), `catalog.tsx` (produkty z bazy), `auth.tsx`, `wishlist.tsx`, `cart.tsx` (na razie localStorage) |
| `supabase/` | `schema.sql`, `avatars.sql`, `search.sql`, edge functions `recommend*` |

## Dane

- Produkty są w tabeli Supabase `products`, zdjęcia w publicznym buckecie `product-images` (2 zdjęcia na produkt, najlepiej JPG).
- Nazwy kategorii w UI zawsze z `CATEGORY_LABELS` (np. `accessories` wyświetlamy jako "other stuff").
- `.env.local` (git-ignored) trzyma klucze; wzór w `.env.example`. Klucz `SUPABASE_SECRET_KEY` nigdy nie dostaje prefiksu `VITE_` i nie trafia do przeglądarki.
- Vite wkleja zmienne `VITE_*` podczas builda, więc po zmianie zmiennych w Vercel trzeba zrobić Redeploy. Zmienne muszą być włączone także dla środowiska Preview.

## Styl i gotchas

- Wygląd: czarno-biały, cienkie czarne linie (`border-black`), brak zaokrągleń, font Arial Narrow (fallback Archivo Narrow).
- Napisy rozciągnięte (wordmark w stopce) są eksportowane z Figmy jako SVG (`src/assets/type/`), a nie składane w CSS.
- Base UI `Button` z `render={<Link />}` wymaga `nativeButton={false}`.
- oxlint (`react/purity`): nie wołaj `new Date()` ani innych nieczystych funkcji w renderze — przenieś na poziom modułu.
- Linki do stron, których jeszcze nie ma, pokazują toast „coming soon” zamiast martwego linku.

## Figma

Plik „Untitled”: `yawGIqpQyBflBWDuyPqPSx`. Ramki: main page `1:2`, product page, log in, sign up, account-settings `17:257`, wishlist `44:25`, listing `51:120`, komponent footer `50:24`, interactions `7:157`.
MCP Figmy nie potrafi załadować Arial Narrow, więc nowe teksty tworzymy w Archivo Narrow i prosimy użytkowniczkę o ręczną podmianę.
