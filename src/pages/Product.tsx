import { useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Price, ProductCard, ProductName } from "@/components/ProductCard"
import { WishlistButton } from "@/components/WishlistButton"
import { CatalogNotice } from "@/components/Notice"
import { CATEGORY_LABELS, type Product as ProductType } from "@/data/products"
import { useCatalog } from "@/lib/catalog"
import seeAllBooks from "@/assets/type/see-all-books.svg"
import { useCart } from "@/lib/cart"
import { cn } from "@/lib/utils"

/** Figma "product page" (13:7): the page scrolls through the info on the right, the gallery on the left stays in view. */
export function Product() {
  const { slug } = useParams()
  const { getProduct, loading, error } = useCatalog()
  if (loading || error) return <CatalogNotice loading={loading} error={error} />
  const product = getProduct(slug)
  if (!product) return <Navigate to="/" replace />
  // key resets gallery + quantity when navigating between products
  return <ProductView key={product.slug} product={product} />
}

function ProductView({ product }: { product: ProductType }) {
  const { add } = useCart()
  const { products } = useCatalog()
  const [index, setIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const name = `${product.publisher} ${product.title}`
  const total = product.images.length
  const related = products.filter((p) => p.slug !== product.slug).slice(0, 4)

  const go = (delta: number) => setIndex((i) => (i + delta + total) % total)

  return (
    <main>
      <nav aria-label="breadcrumb" className="border-b border-black px-4 py-3 text-sm sm:px-8">
        <Link to={`/shop/${product.category}`} className="underline">
          {CATEGORY_LABELS[product.category]}
        </Link>
        &ensp;/&ensp;
        <Link to={`/shop/${product.category}`} className="underline">
          {product.publisher}
        </Link>
        &ensp;/&ensp;{product.title}
      </nav>

      <section className="grid border-b border-black lg:grid-cols-[864fr_576fr]">
        {/* gallery — the whole page scrolls and the gallery rides down with it (sticky), Figma "scroll na kp" (57:175).
            Its height is the screen minus header + breadcrumb (155px), so the first view ends exactly at the
            bottom of the screen and "you may also like" stays below it. */}
        <div className="flex lg:sticky lg:top-0 lg:h-[calc(100dvh-155px)] lg:min-h-[480px] lg:self-start">
          <div className="hidden w-[120px] shrink-0 sm:block">
            {product.images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`show image ${i + 1}`}
                aria-current={i === index}
                className={cn("block size-[120px] border-b border-r border-black", i !== index && "opacity-45 hover:opacity-100")}
              >
                <img src={src} alt="" className="size-full object-contain" />
              </button>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-center gap-4 p-4 sm:p-8">
            {/* the photo takes all the room the column has; the gallery padding is margin enough, so no extra inset here */}
            <img
              src={product.images[index]}
              alt={`${name} — image ${index + 1} of ${total}`}
              className="aspect-square w-full object-contain lg:aspect-auto lg:min-h-0 lg:flex-1"
            />
            <div className="flex w-full items-center justify-between">
              <span className="flex h-12 items-center border border-black px-4">
                {index + 1} / {total}
              </span>
              <div className="flex">
                <Button variant="outline" size="icon" onClick={() => go(-1)} disabled={total < 2} aria-label="previous image">
                  ←
                </Button>
                <Button variant="outline" size="icon" className="-ml-px" onClick={() => go(1)} disabled={total < 2} aria-label="next image">
                  →
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* info */}
        <div className="flex flex-col gap-8 border-t border-black px-4 pb-12 pt-10 leading-[normal] sm:px-8 lg:border-l lg:border-t-0">
          <div className="flex flex-col gap-3">
            <p className="text-sm uppercase">
              {CATEGORY_LABELS[product.category]}
              {product.isNew && <>&ensp;·&ensp;new</>}
              {product.salePrice !== undefined && <>&ensp;·&ensp;sale</>}
            </p>
            <h1>
              <ProductName product={product} tight className="text-[40px] leading-[normal] tracking-[-0.02em]" />
            </h1>
            <Price product={product} className="text-2xl" />
          </div>

          <div className="flex items-center gap-6">
            <span className="uppercase" id="qty-label">
              quantity
            </span>
            <div className="flex" role="group" aria-labelledby="qty-label">
              <Button variant="outline" size="icon" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="decrease quantity">
                −
              </Button>
              <output aria-live="polite" className="-ml-px flex size-12 items-center justify-center border border-black text-xl">
                {quantity}
              </output>
              <Button variant="outline" size="icon" className="-ml-px" onClick={() => setQuantity((q) => q + 1)} aria-label="increase quantity">
                +
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={() => {
                add(product.slug, quantity)
                toast(`added ${quantity} × ${name} to cart`)
              }}
            >
              add to cart
            </Button>
            <WishlistButton slug={product.slug} title={name} className="size-[54px] border border-black hover:bg-black/5" />
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-sm uppercase">description</h2>
            <p className="leading-[22px]">{product.description}</p>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-sm uppercase">details</h2>
            <dl className="border-b border-black">
              {product.details.map((d) => (
                <div key={d.label} className="flex items-center justify-between border-t border-black py-3">
                  <dt className="text-sm leading-[normal] uppercase">{d.label}</dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-sm uppercase">tags</h2>
            <ul className="flex flex-wrap gap-4">
              {product.tags.map((t) => (
                <li key={t} className="underline">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2 border border-black p-4">
            <p>pickup available at outpost press</p>
            <p className="text-sm opacity-60">usually ready in 24 hours</p>
            <button
              type="button"
              className="self-start text-sm underline hover:no-underline"
              onClick={() => toast("outpost press · store information coming soon")}
            >
              view store information
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="related">
        {/* no bottom border: the cards below draw their own top line, two would look thicker */}
        <div className="flex items-center justify-between px-4 py-6 sm:px-8">
          <h2 id="related" className="text-2xl">
            you may also like
          </h2>
          <Link to="/shop/books" className="underline">
            see all
          </Link>
        </div>
        <div className="grid grid-cols-2 pr-px md:grid-cols-3 lg:grid-cols-5">
          {/* desktop: 4 products + "see all" in one row of 5. Smaller screens show 3, so the 2- and 3-column grids stay even */}
          {related.map((p, i) =>
            i < 3 ? (
              <ProductCard key={p.slug} product={p} />
            ) : (
              <div key={p.slug} className="hidden lg:contents">
                <ProductCard product={p} />
              </div>
            ),
          )}
          <Link
            to="/shop/books"
            aria-label="see all books"
            className="group -mb-px -mr-px flex min-h-[365px] flex-col justify-between gap-6 border border-black bg-black p-6 text-white"
          >
            {/* Figma 13:131 — stretched "SEE ALL BOOKS" lettering */}
            <img src={seeAllBooks} alt="" width={134} height={248.654} className="h-[248.654px] w-[134px]" />
            <span className="text-lg uppercase group-hover:underline">books →</span>
          </Link>
        </div>
      </section>
    </main>
  )
}
