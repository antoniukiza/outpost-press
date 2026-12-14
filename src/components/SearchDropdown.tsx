import { useEffect, useRef, useState, type FormEvent } from "react"
import { ProductCard } from "@/components/ProductCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCatalog } from "@/lib/catalog"
import { recommend, type Recommendation } from "@/lib/recommend"

const EXAMPLES = [
  "something about city life with lots of photos",
  "a gift under 100 pln for a friend who loves illustration",
  "a slow, quiet read for a sunday",
]

type Answer = { q: string; result: Recommendation | null; error: string | null }

/**
 * "find me something" — drops down under the header when SEARCH is clicked.
 * The shopper describes what they want; the "recommend" Edge Function picks from the catalogue.
 * Keeps the last query and answer while closed, so reopening shows them again.
 */
export function SearchDropdown({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { getProduct } = useCatalog()
  const [q, setQ] = useState("")
  const [answer, setAnswer] = useState<Answer | null>(null)
  const latest = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  // focus the input on open; close on Escape
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  const search = async (value: string) => {
    const query = value.trim()
    if (!query) return
    setQ(query)
    const id = ++latest.current
    const { data, error } = await recommend(query)
    // ignore answers to older searches
    if (id === latest.current) setAnswer({ q: query, result: data, error: data ? null : (error ?? "something went wrong") })
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    search(String(new FormData(e.currentTarget).get("q") ?? ""))
  }

  if (!open) return null

  const loading = Boolean(q) && answer?.q !== q
  const done = !loading && answer

  return (
    <>
      {/* click outside to close */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-black/20" onClick={onClose} />
      <div
        id="search-dropdown"
        role="dialog"
        aria-label="search"
        className="absolute inset-x-[-1px] top-full z-50 max-h-[calc(100dvh-120px)] overflow-y-auto border border-black bg-white"
      >
        {/* the panel spans the page; the search field and examples sit in a centred column, at most 816px wide */}
        <div className="border-b border-black px-4 py-6 sm:px-8">
          <div className="mx-auto flex w-full max-w-[816px] flex-col gap-4">
            <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:flex-row">
              <label htmlFor="search-q" className="sr-only">
                describe what you’re looking for
              </label>
              <Input
                ref={inputRef}
                id="search-q"
                name="q"
                key={q}
                defaultValue={q}
                maxLength={300}
                placeholder="describe what you’re looking for…"
                className="text-base"
              />
              <Button type="submit" disabled={loading} className="h-[54px] shrink-0 px-8">
                {loading ? "looking…" : "search"}
              </Button>
              <Button type="button" variant="outline" onClick={onClose} className="h-[54px] shrink-0 px-8">
                close
              </Button>
            </form>
            {!q && (
              <ul className="flex flex-wrap gap-2 text-sm">
                {EXAMPLES.map((example) => (
                  <li key={example}>
                    <button
                      type="button"
                      onClick={() => search(example)}
                      className="border border-black px-3 py-1.5 hover:bg-black hover:text-white"
                    >
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div aria-live="polite">
          {loading && <p className="px-4 py-12 text-center text-lg sm:px-8">looking through the shelves…</p>}
          {done && done.error && <p className="px-4 py-12 text-center text-lg sm:px-8">{done.error}</p>}
          {done && done.result && (
            <>
              <p className="border-b border-black px-4 py-6 text-lg sm:px-8">{done.result.message}</p>
              {done.result.picks.length > 0 && (
                // clicking a card navigates; the header closes the dropdown on route change
                <ol className="grid grid-cols-2 pr-px md:grid-cols-3 lg:grid-cols-5">
                  {done.result.picks.map(({ slug, reason }) => {
                    const product = getProduct(slug)
                    if (!product) return null
                    return (
                      <li key={slug} className="flex flex-col">
                        <ProductCard product={product} />
                        <p className="-mr-px -mb-px flex-1 border border-t-0 border-black p-[13px] text-sm">{reason}</p>
                      </li>
                    )
                  })}
                </ol>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
