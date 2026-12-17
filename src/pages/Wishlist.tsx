import { Link } from "react-router-dom"
import { ProductGrid } from "@/components/ProductCard"
import { AccountTabs } from "@/components/AccountTabs"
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
      <h1 className="sr-only">wishlist</h1>
      <div className="px-4 pt-16">
        <AccountTabs />
      </div>

      {authLoading ? (
        <Notice>loading…</Notice>
      ) : !user ? (
        <Empty>
          <p>log in to see and save your favourite books, magazines, zines and albums.</p>
          <div className="flex gap-2">
            <Button nativeButton={false} render={<Link to="/login?next=/wishlist" />}>log in</Button>
            <Button variant="outline" nativeButton={false} render={<Link to="/signup?next=/wishlist" />}>
              sign up
            </Button>
          </div>
        </Empty>
      ) : listLoading || catalogLoading ? (
        <Notice>loading…</Notice>
      ) : saved.length === 0 ? (
        <Empty>
          <p>nothing saved yet — tap the heart on any product to keep it here.</p>
          <Button nativeButton={false} render={<Link to="/shop/new" />}>browse new arrivals</Button>
        </Empty>
      ) : (
        <>
          <p className="px-4 py-12 text-center text-lg">
            you’ve added {saved.length} {saved.length === 1 ? "item" : "items"} to your wishlist
          </p>
          <ProductGrid products={saved} />
        </>
      )}
    </main>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col items-center gap-6 px-4 pt-12 pb-24 text-center text-lg">{children}</div>
}
