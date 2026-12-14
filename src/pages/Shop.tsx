import { Navigate, useParams } from "react-router-dom"
import { Listing } from "@/components/Listing"
import { CATEGORY_LABELS, inCategory, isCategory } from "@/data/products"
import { useCatalog } from "@/lib/catalog"

/** /shop/:category — one category, or /shop/all for everything ("show all" on the homepage). */
export function Shop() {
  const { category } = useParams()
  const { products: all, loading, error } = useCatalog()
  if (category === "all") return <Listing title="all products" products={all} loading={loading} error={error} />
  if (!isCategory(category)) return <Navigate to="/" replace />

  return (
    <Listing
      // a fresh listing (filter, sort, page) for each category
      key={category}
      title={CATEGORY_LABELS[category]}
      products={inCategory(all, category)}
      loading={loading}
      error={error}
      hideFilters={category === "new" ? ["new"] : category === "sale" ? ["sale"] : []}
    />
  )
}
