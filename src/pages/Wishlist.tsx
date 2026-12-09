import { Link } from "react-router-dom"
import { ProductGrid } from "@/components/ProductCard"
import { StretchedType } from "@/components/StretchedType"
import { Button } from "@/components/ui/button"
import { Notice } from "@/components/Notice"
import { useCatalog } from "@/lib/catalog"
import { useAuth } from "@/lib/auth"
import { useWishlist } from "@/lib/wishlist"

export function Wishlist() {
  const { user, loading: authLoading } = useAuth()
  const { slugs, loading: listLoading } = useWishlist()
  const { products, loading: catalogLoading } = useCatalog()
  // keep the order the items were saved in
  const saved = slugs.flatMap((slug) => products.filter((p) => p.slug === slug))

  return (
    <main>
      <div className="h-[180px] border-b border-black bg-black px-1 py-3 text-white sm:h-[240px]">
        <StretchedType text="WISHLIST" />
      </div>

      {authLoading ? (
        <Notice>loading…</Notice>
      ) : !user ? (
        <Empty>
          <p>log in to see and save your favourite books, zines and albums.</p>
          <div className="flex gap-2">
            <Button render={<Link to="/login?next=/wishlist" />}>log in</Button>
            <Button variant="outline" render={<Link to="/signup?next=/wishlist" />}>
              sign up
            </Button>
          </div>
        </Empty>
      ) : listLoading || catalogLoading ? (
        <Notice>loading…</Notice>
      ) : saved.length === 0 ? (
        <Empty>
          <p>nothing saved yet — tap the heart on any product to keep it here.</p>
          <Button render={<Link to="/shop/new" />}>browse new arrivals</Button>
        </Empty>
      ) : (
        <>
          <p className="border-b border-black px-4 py-3 text-sm sm:px-8">{saved.length} saved</p>
          <ProductGrid products={saved} />
        </>
      )}
    </main>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col items-center gap-6 px-4 py-24 text-center text-lg">{children}</div>
}
