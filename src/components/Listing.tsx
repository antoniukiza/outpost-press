import { useSearchParams } from "react-router-dom"
import { ProductGrid } from "@/components/ProductCard"
import { CatalogNotice, Notice } from "@/components/Notice"
import { newestFirst, type Product } from "@/data/products"
import { cn } from "@/lib/utils"

/** 3 rows of 5 on desktop — Figma "listing – books" (51:120) */
const PAGE_SIZE = 15

const price = (p: Product) => p.salePrice ?? p.price

const FILTERS = {
  all: { label: "all", keep: () => true },
  new: { label: "new", keep: (p: Product) => Boolean(p.isNew) },
  sale: { label: "on sale", keep: (p: Product) => p.salePrice !== undefined },
  under100: { label: "under 100 pln", keep: (p: Product) => price(p) < 100 },
} satisfies Record<string, { label: string; keep: (p: Product) => boolean }>
type FilterKey = keyof typeof FILTERS

const SORTS = {
  newest: { label: "newest", order: newestFirst },
  "price-asc": { label: "price: low to high", order: (ps: Product[]) => [...ps].sort((a, b) => price(a) - price(b)) },
  "price-desc": { label: "price: high to low", order: (ps: Product[]) => [...ps].sort((a, b) => price(b) - price(a)) },
} satisfies Record<string, { label: string; order: (ps: Product[]) => Product[] }>
type SortKey = keyof typeof SORTS

const isKey = <T extends object>(obj: T, key: string | null): key is Extract<keyof T, string> =>
  key !== null && Object.hasOwn(obj, key)

/**
 * Category / topic page: title + count, filter chips and sort, the product grid, and pagination.
 * Filter, sort and page live in the address (?filter=sale&sort=price-asc&page=2),
 * so the back button and shared links keep them.
 */
export function Listing({
  title,
  products,
  loading,
  error,
  hideFilters = [],
}: {
  title: string
  products: Product[]
  loading: boolean
  error: string | null
  /** filters that would repeat the page itself, e.g. "on sale" on the sale page */
  hideFilters?: FilterKey[]
}) {
  const [params, setParams] = useSearchParams()
  const filterParam = params.get("filter")
  const sortParam = params.get("sort")
  const filter: FilterKey = isKey(FILTERS, filterParam) && !hideFilters.includes(filterParam) ? filterParam : "all"
  const sort: SortKey = isKey(SORTS, sortParam) ? sortParam : "newest"

  const shown = SORTS[sort].order(products.filter(FILTERS[filter].keep))
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Number(params.get("page")) || 1))
  const from = (page - 1) * PAGE_SIZE
  const onPage = shown.slice(from, from + PAGE_SIZE)

  // change some settings in the address; going back to defaults removes them so links stay short
  const update = (changes: Record<string, string | number>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      const isDefault = (key === "filter" && value === "all") || (key === "sort" && value === "newest") || (key === "page" && value === 1)
      if (isDefault) next.delete(key)
      else next.set(key, String(value))
    }
    setParams(next)
  }
  const goTo = (p: number) => {
    update({ page: p })
    window.scrollTo(0, 0)
  }

  const count =
    pages > 1
      ? `showing ${from + 1}–${from + onPage.length} of ${shown.length} items`
      : `${shown.length} ${shown.length === 1 ? "item" : "items"}`

  return (
    <main>
      <div className="flex items-center justify-between gap-4 border-b border-black px-4 py-6 sm:px-8">
        <h1 className="text-2xl">{title}</h1>
        {!loading && !error && (
          <p className="text-sm" aria-live="polite">
            {count}
          </p>
        )}
      </div>

      {loading || error ? (
        <CatalogNotice loading={loading} error={error} />
      ) : products.length === 0 ? (
        <Notice>nothing here yet — check back soon.</Notice>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black px-4 py-4 sm:px-8">
            <ul className="flex flex-wrap gap-2 text-sm" aria-label="filter">
              {(Object.keys(FILTERS) as FilterKey[])
                .filter((key) => !hideFilters.includes(key))
                .map((key) => (
                  <li key={key}>
                    <button
                      type="button"
                      aria-pressed={filter === key}
                      onClick={() => update({ filter: key, page: 1 })}
                      className={cn(
                        "border border-black px-3 py-1.5",
                        filter === key ? "bg-black text-white" : "hover:bg-black hover:text-white",
                      )}
                    >
                      {FILTERS[key].label}
                    </button>
                  </li>
                ))}
            </ul>
            <label className="flex items-center gap-2">
              <span className="text-xs text-[#737373] uppercase">sort</span>
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value, page: 1 })}
                className="cursor-pointer bg-transparent text-sm"
              >
                {(Object.keys(SORTS) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SORTS[key].label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {onPage.length > 0 ? (
            <ProductGrid products={onPage} />
          ) : (
            <Notice>nothing matches this filter — try another one.</Notice>
          )}

          {pages > 1 && <Pagination page={page} pages={pages} goTo={goTo} />}
          <div className="h-16" />
        </>
      )}
    </main>
  )
}

/** ← PREV · 1 2 3 … 8 · NEXT → */
function Pagination({ page, pages, goTo }: { page: number; pages: number; goTo: (p: number) => void }) {
  // first, last, and the pages next to the current one; "…" fills the gaps
  const numbers = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)

  return (
    <nav aria-label="pages" className="flex items-center justify-between gap-4 border-b border-black px-4 py-6 sm:px-8">
      <button
        type="button"
        onClick={() => goTo(page - 1)}
        disabled={page === 1}
        className="w-24 text-left uppercase hover:underline disabled:opacity-40 disabled:hover:no-underline"
      >
        ← prev
      </button>
      <ol className="flex items-center gap-2">
        {numbers.map((n, i) => (
          <li key={n} className="flex items-center gap-2">
            {i > 0 && n - numbers[i - 1] > 1 && <span aria-hidden="true">…</span>}
            <button
              type="button"
              onClick={() => goTo(n)}
              aria-current={n === page ? "page" : undefined}
              aria-label={`page ${n}`}
              className={cn(
                "flex size-10 items-center justify-center border border-black",
                n === page ? "bg-black text-white" : "hover:bg-black hover:text-white",
              )}
            >
              {n}
            </button>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => goTo(page + 1)}
        disabled={page === pages}
        className="w-24 text-right uppercase hover:underline disabled:opacity-40 disabled:hover:no-underline"
      >
        next →
      </button>
    </nav>
  )
}
