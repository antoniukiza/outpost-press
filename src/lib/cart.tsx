import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { readJson, writeJson } from "@/lib/storage"

/** MOCK cart — only keeps a count for the "CART (n)" nav state from Figma. */

type CartContextValue = {
  count: number
  add: (slug: string, quantity: number) => void
}

const CART_KEY = "op.mock.cart"
const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<string, number>>(() => readJson(CART_KEY, {}))

  const add = useCallback((slug: string, quantity: number) => {
    setItems((current) => {
      const next = { ...current, [slug]: (current[slug] ?? 0) + quantity }
      writeJson(CART_KEY, next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ count: Object.values(items).reduce((sum, n) => sum + n, 0), add }),
    [items, add],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>")
  return ctx
}
