import type { ReactNode } from "react"

/** Centered one-line message for loading / empty / error states. */
export function Notice({ children }: { children: ReactNode }) {
  return <p className="px-4 py-24 text-center text-lg sm:px-8">{children}</p>
}

/** Loading / error state for anything that needs the product catalogue. */
export function CatalogNotice({ loading, error }: { loading: boolean; error: string | null }) {
  if (loading) return <Notice>loading…</Notice>
  if (error) return <Notice>couldn’t load products — {error.toLowerCase()}</Notice>
  return null
}
