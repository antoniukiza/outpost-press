import { Link } from "react-router-dom"
import { ProductGrid } from "@/components/ProductCard"
import { CategoryTiles } from "@/components/CategoryTiles"
import { ScratchBanner } from "@/components/ScratchBanner"
import { CatalogNotice } from "@/components/Notice"
import { newestFirst } from "@/data/products"
import { useCatalog } from "@/lib/catalog"
import hero from "@/assets/hero.png"

/** how many products the "recently added" grid shows (3 rows of 5 on desktop) */
const RECENT_COUNT = 15

/** Figma "main page" (1:2): sale banner + photo, then the product grid. */
export function Home() {
  const { products, loading, error } = useCatalog()
  return (
    <main>
      <section className="grid border-b border-black lg:grid-cols-[863fr_577fr]">
        {/* Frame 14 (7:268) — scratch the black layer to reveal the photo */}
        <ScratchBanner />
        {/* Frame 7 (6:112) */}
        <div className="relative aspect-[577/410] overflow-hidden lg:aspect-auto lg:border-l lg:border-black">
          <img
            src={hero}
            alt="two DJs playing records in the outpost press shop"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      </section>
      <CategoryTiles />
      <section aria-labelledby="recent">
        <h2 id="recent" className="py-12 text-center text-2xl">
          recently added
        </h2>
        {loading || error ? (
          <CatalogNotice loading={loading} error={error} />
        ) : (
          <>
            <ProductGrid products={newestFirst(products).slice(0, RECENT_COUNT)} />
            <div className="flex justify-center py-12">
              <Link to="/shop/all" className="uppercase hover:underline">
                show all
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
