import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { Product, ProductRow } from "@/data/products"
import { productImageUrl, supabase } from "@/lib/supabase"

/** Product catalogue, loaded once from the Supabase `products` table. */

type CatalogContextValue = {
  products: Product[]
  loading: boolean
  error: string | null
  getProduct: (slug: string | undefined) => Product | undefined
}

const CatalogContext = createContext<CatalogContextValue | null>(null)

function fromRow(row: ProductRow): Product {
  return {
    slug: row.slug,
    publisher: row.publisher,
    title: row.title,
    price: Number(row.price),
    salePrice: row.sale_price === null ? undefined : Number(row.sale_price),
    category: row.category,
    isNew: row.is_new,
    images: row.images.map(productImageUrl),
    insetImage: row.inset_image,
    description: row.description,
    details: row.details,
    tags: row.tags,
    createdAt: row.created_at,
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ products: Product[]; loading: boolean; error: string | null }>({
    products: [],
    loading: true,
    error: null,
  })

  useEffect(() => {
    let cancelled = false
    supabase
      .from("products")
      .select("*")
      .order("sort_order")
      .then(({ data, error }) => {
        if (cancelled) return
        setState({
          products: ((data ?? []) as ProductRow[]).map(fromRow),
          loading: false,
          error: error ? error.message : null,
        })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const getProduct = useCallback(
    (slug: string | undefined) => state.products.find((p) => p.slug === slug),
    [state.products],
  )

  const value = useMemo(() => ({ ...state, getProduct }), [state, getProduct])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error("useCatalog must be used inside <CatalogProvider>")
  return ctx
}
