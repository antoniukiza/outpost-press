import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth"
import { supabase } from "@/lib/supabase"

/** Wishlist stored in the Supabase `wishlist_items` table (row-level security: own rows only). */

type WishlistContextValue = {
  slugs: string[]
  loading: boolean
  has: (slug: string) => boolean
  /** Returns false when nobody is logged in (caller should send them to log in). */
  toggle: (slug: string) => boolean
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

type Store = { owner: string | null; slugs: string[]; loading: boolean }

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [store, setStore] = useState<Store>({ owner: null, slugs: [], loading: false })

  // Reset as soon as the user changes; the effect below loads their list.
  if (store.owner !== userId) {
    setStore({ owner: userId, slugs: [], loading: userId !== null })
  }

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from("wishlist_items")
      .select("product_slug")
      .order("created_at")
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) toast.error("couldn’t load your wishlist")
        setStore((s) =>
          s.owner === userId ? { ...s, slugs: (data ?? []).map((r) => r.product_slug as string), loading: false } : s,
        )
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const toggle = useCallback(
    (slug: string) => {
      if (!userId) return false
      const saved = store.slugs.includes(slug)
      const apply = (add: boolean) =>
        setStore((s) => ({
          ...s,
          slugs: add ? [...s.slugs.filter((x) => x !== slug), slug] : s.slugs.filter((x) => x !== slug),
        }))

      apply(!saved) // optimistic
      const request = saved
        ? supabase.from("wishlist_items").delete().eq("user_id", userId).eq("product_slug", slug)
        : supabase.from("wishlist_items").insert({ product_slug: slug })
      request.then(({ error }) => {
        // 23505 = already saved (e.g. in another tab) — the end state is what the user wanted
        if (error && error.code !== "23505") {
          apply(saved)
          toast.error("couldn’t update your wishlist — try again")
        }
      })
      return true
    },
    [userId, store.slugs],
  )

  const value = useMemo(
    () => ({ slugs: store.slugs, loading: store.loading, has: (slug: string) => store.slugs.includes(slug), toggle }),
    [store.slugs, store.loading, toggle],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>")
  return ctx
}
