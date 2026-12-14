import { useCallback, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { SearchDropdown } from "@/components/SearchDropdown"
import { useAuth } from "@/lib/auth"
import { useCart } from "@/lib/cart"
import { CATEGORIES, CATEGORY_LABELS } from "@/data/products"
import { cn } from "@/lib/utils"
import logo from "@/assets/logo.svg"

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn("whitespace-nowrap uppercase hover:underline", isActive && "underline")

export function Header() {
  const { user } = useAuth()
  const { count } = useCart()
  const { pathname } = useLocation()
  // the page the search was opened on — navigating anywhere else closes it
  const [searchOpenOn, setSearchOpenOn] = useState<string | null>(null)
  const searchOpen = searchOpenOn === pathname
  const closeSearch = useCallback(() => setSearchOpenOn(null), [])

  return (
    <header className="relative z-50 border border-black bg-white">
      {/* top bar — Figma 6:8 */}
      <div className="grid grid-cols-1 items-center gap-2 border-b border-black bg-white px-4 py-2 sm:grid-cols-[1fr_auto_1fr] sm:px-8">
        <div className="hidden sm:block" />
        {/* logo — Figma 12:197 (46px tall frame, 100 × 36 vector) */}
        <Link to="/" aria-label="outpost press — home" className="flex h-[46px] items-center justify-center">
          <img src={logo} alt="outpost press" width={100} height={36} className="h-[35.94px] w-[100.2px]" />
        </Link>
        {/* Figma 17:298 — LOG IN / SEARCH / CART, 48px apart */}
        <nav aria-label="account" className="flex justify-center gap-6 text-base sm:justify-end sm:gap-12">
          {user ? (
            <NavLink to="/account" className={linkClass}>
              account
            </NavLink>
          ) : (
            <NavLink to="/login" className={linkClass}>
              log in
            </NavLink>
          )}
          <button
            type="button"
            aria-expanded={searchOpen}
            aria-controls="search-dropdown"
            onClick={() => setSearchOpenOn(searchOpen ? null : pathname)}
            className={cn("uppercase hover:underline", searchOpen && "underline")}
          >
            search
          </button>
          <span className="whitespace-nowrap uppercase">cart{count > 0 && ` (${count})`}</span>
        </nav>
      </div>
      {/* categories — Figma 7:312 */}
      <nav
        aria-label="categories"
        className="flex gap-8 overflow-x-auto bg-white px-4 py-3 text-lg leading-[normal] sm:justify-center sm:gap-12"
      >
        {CATEGORIES.map((c) => (
          <NavLink key={c} to={`/shop/${c}`} className={linkClass}>
            {CATEGORY_LABELS[c]}
          </NavLink>
        ))}
      </nav>
      <SearchDropdown open={searchOpen} onClose={closeSearch} />
    </header>
  )
}
