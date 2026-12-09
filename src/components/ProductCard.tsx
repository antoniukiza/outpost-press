import { Link } from "react-router-dom"
import type { Product } from "@/data/products"
import { WishlistButton } from "@/components/WishlistButton"
import { useWishlist } from "@/lib/wishlist"
import { cn } from "@/lib/utils"

export function Price({ product, className }: { product: Product; className?: string }) {
  if (product.salePrice === undefined) return <p className={className}>{product.price} pln</p>
  return (
    <p className={className}>
      <s className="opacity-50">{product.price} pln</s> {product.salePrice} pln
    </p>
  )
}

export function ProductName({
  product,
  className,
  tight,
}: {
  product: Product
  className?: string
  /** single space between publisher and title (product page, Figma 13:44) */
  tight?: boolean
}) {
  return (
    <p className={className}>
      <i>{product.publisher}</i>
      {tight ? " " : "\u2002"}
      {product.title}
    </p>
  )
}

/** Listing card — Figma 6:26 (default) and 7:206 (hover: 2nd gallery image + heart). */
export function ProductCard({ product }: { product: Product }) {
  const { has } = useWishlist()
  const [first, second] = product.images
  const name = `${product.publisher} ${product.title}`

  return (
    <article className="group relative -mb-px -mr-px border border-black bg-white">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden border-b border-black">
          <img
            src={first}
            alt={name}
            className={cn(
              "absolute inset-0 size-full object-contain transition-opacity duration-300",
              product.insetImage && "px-[21%] py-[13.5%]",
              second && "group-hover:opacity-0",
            )}
          />
          {second && (
            <img
              src={second}
              alt=""
              className="absolute inset-0 size-full object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}
        </div>
        <div className="flex flex-col gap-[13px] p-[13px] text-base">
          <ProductName product={product} />
          <Price product={product} />
        </div>
      </Link>
      <WishlistButton
        slug={product.slug}
        title={name}
        className={cn(
          "absolute right-2 top-2 size-8 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100",
          has(product.slug) && "opacity-100",
        )}
      />
    </article>
  )
}

export function ProductGrid({ products, children }: { products: Product[]; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 pr-px md:grid-cols-3 lg:grid-cols-5">
      {products.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
      {children}
    </div>
  )
}
