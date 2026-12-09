import { createClient } from "@supabase/supabase-js"

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as
  | string
  | undefined

/** False until .env.local has the project URL and publishable key. */
export const supabaseConfigured = Boolean(url && key)

// Placeholder values keep the module importable so the app can show a setup message.
export const supabase = createClient(url ?? "http://localhost", key ?? "missing-key")

export const PRODUCT_BUCKET = "product-images"
export const AVATAR_BUCKET = "avatars"

export function productImageUrl(path: string) {
  return supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(path).data.publicUrl
}
