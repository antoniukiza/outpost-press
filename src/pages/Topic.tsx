import { Navigate, useParams } from "react-router-dom"
import { Listing } from "@/components/Listing"
import { inTopic, isTopic } from "@/data/products"
import { useCatalog } from "@/lib/catalog"

/** /topic/:topic — products tagged with one of the homepage topics (fashion, culinary, …). */
export function Topic() {
  const { topic } = useParams()
  const { products: all, loading, error } = useCatalog()
  if (!isTopic(topic)) return <Navigate to="/" replace />

  return <Listing key={topic} title={topic} products={inTopic(all, topic)} loading={loading} error={error} />
}
