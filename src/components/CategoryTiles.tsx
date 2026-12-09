import { Link } from "react-router-dom"
import { TOPICS } from "@/data/products"

/**
 * Figma "category tile" component (29:18), used in the "categories" row on main page (29:21).
 * Uppercase name centred in an 88px-tall cell; same column widths and borders as the product grid.
 */
export function CategoryTiles() {
  return (
    <nav aria-label="shop by topic" className="grid grid-cols-2 pr-px md:grid-cols-3 lg:grid-cols-5">
      {TOPICS.map((topic) => (
        <Link
          key={topic}
          to={`/topic/${topic}`}
          className="-mb-px -mr-px flex h-[88px] items-center justify-center border border-black bg-white p-[13px] text-2xl tracking-[-0.02em] uppercase transition-colors hover:bg-black hover:text-white"
        >
          {topic}
        </Link>
      ))}
    </nav>
  )
}
