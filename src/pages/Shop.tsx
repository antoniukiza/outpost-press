import { Navigate, useParams } from "react-router-dom"
import { ProductGrid } from "@/components/ProductCard"
import { CatalogNotice, Notice } from "@/components/Notice"
import { inCategory, isCategory } from "@/data/products"
import { useCatalog } from "@/lib/catalog"

export function Shop() {
  const { category } = useParams()
  const { products: all, loading, error } = useCatalog()
  if (!isCategory(category)) return <Navigate to="/" replace />
  const products = inCategory(all, category)

  return (
    <main>
      <div className="flex items-center justify-between border-b border-black px-4 py-6 sm:px-8">
        <h1 className="text-2xl">{category}</h1>
        {!loading && !error && <p className="text-sm">{products.length} items</p>}
      </div>
      {loading || error ? (
        <CatalogNotice loading={loading} error={error} />
      ) : products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <Notice>nothing here yet — check back soon.</Notice>
      )}
    </main>
  )
}
