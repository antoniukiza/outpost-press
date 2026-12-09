export const CATEGORIES = ["new", "books", "albums", "zines", "accessories", "sale"] as const
export type Category = (typeof CATEGORIES)[number]

export type Product = {
  slug: string
  /** Shown in italics before the title, e.g. "living proof" */
  publisher: string
  title: string
  /** Prices in PLN */
  price: number
  salePrice?: number
  category: Exclude<Category, "new" | "sale">
  isNew?: boolean
  /** Public Storage URLs */
  images: string[]
  /** Image is a bare cover (no white margin baked in) — show it inset, as in Figma 6:129 */
  insetImage?: boolean
  description: string
  details: { label: string; value: string }[]
  tags: string[]
}

/** Row shape of the Supabase `products` table (see supabase/schema.sql). */
export type ProductRow = {
  slug: string
  publisher: string
  title: string
  price: number
  sale_price: number | null
  category: Product["category"]
  is_new: boolean
  images: string[]
  inset_image: boolean
  description: string
  details: { label: string; value: string }[]
  tags: string[]
}

export function inCategory(products: Product[], category: Category) {
  if (category === "new") return products.filter((p) => p.isNew)
  if (category === "sale") return products.filter((p) => p.salePrice !== undefined)
  return products.filter((p) => p.category === category)
}

export function isCategory(value: string | undefined): value is Category {
  return CATEGORIES.includes(value as Category)
}
