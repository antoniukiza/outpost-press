import { FunctionsHttpError } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"

/** Response of the "recommend" Edge Function (supabase/functions/recommend). */
export type Recommendation = {
  message: string
  picks: { slug: string; reason: string }[]
}

export async function recommend(query: string): Promise<{ data: Recommendation | null; error: string | null }> {
  const { data, error } = await supabase.functions.invoke<Recommendation>("recommend", { body: { query } })
  if (!error) return { data, error: null }
  // the function answers errors as { error: "..." } in the site's tone of voice
  if (error instanceof FunctionsHttpError) {
    const body = await error.context.json().catch(() => null)
    if (body?.error) return { data: null, error: String(body.error) }
  }
  return { data: null, error: "search isn’t available right now — try again later" }
}
