// outpost press — "find me something" search (free version, no API key needed).
// Uses gte-small, the embedding model built into Supabase Edge Functions, to compare the
// shopper's description with each product's description and tags by meaning.
//
// POST { query: string }  →  { picks: { slug, reason }[], message: string }
//
// Needs the table from supabase/search.sql (product embeddings are cached there).
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided to every Edge Function automatically.

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "npm:@supabase/supabase-js@2.120.0"

const MAX_QUERY = 300
const MAX_PICKS = 3
// Tuned on the outpost press catalogue: below MIN_SCORE nothing is really related;
// picks must also be within SPREAD of the best match so weak extras don't tag along.
const MIN_SCORE = 0.79
const SPREAD = 0.025

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

type ProductRow = {
  slug: string
  publisher: string
  title: string
  price: number
  sale_price: number | null
  category: string
  description: string
  tags: string[]
}
/** One embedded piece of a product: its tag line, or one sentence of its description. */
type Chunk = { text: string; sentence: boolean; v: number[] }
type Entry = { source: string; chunks: Chunk[] }

const model = new Supabase.ai.Session("gte-small")
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!)
/** Warm instances keep embeddings in memory; cold ones load them from product_embeddings. */
const memory = new Map<string, Entry>()

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  })
}

async function embed(text: string) {
  const v = (await model.run(text, { mean_pool: true, normalize: true })) as number[]
  return v.map((x) => Math.round(x * 1e5) / 1e5) // smaller to store, same ranking
}

/** Vectors are normalized, so the dot product is the cosine similarity. */
function similarity(a: number[], b: number[]) {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}

function pieces(p: ProductRow) {
  const sentences = p.description.split(/(?<=[.!?])\s+/).filter((s) => s.trim())
  return [
    { text: `${p.publisher} ${p.title}. ${p.category}. ${p.tags.join(", ")}.`, sentence: false },
    ...sentences.map((text) => ({ text, sentence: true })),
  ]
}

/** Embeddings for every product, computing only the ones that are new or whose text changed. */
async function productIndex(products: ProductRow[]) {
  const missing = products.filter((p) => memory.get(p.slug)?.source !== JSON.stringify(pieces(p)))
  if (missing.length) {
    const { data } = await supabase
      .from("product_embeddings")
      .select("slug, source, chunks")
      .in("slug", missing.map((p) => p.slug))
    for (const row of data ?? []) memory.set(row.slug, { source: row.source, chunks: row.chunks })
  }

  const stale = products.filter((p) => memory.get(p.slug)?.source !== JSON.stringify(pieces(p)))
  for (const p of stale) {
    const parts = pieces(p)
    const chunks: Chunk[] = []
    for (const part of parts) chunks.push({ ...part, v: await embed(part.text) })
    const entry = { source: JSON.stringify(parts), chunks }
    memory.set(p.slug, entry)
    const { error } = await supabase.from("product_embeddings").upsert({ slug: p.slug, ...entry, updated_at: new Date().toISOString() })
    if (error) console.error("saving embeddings", p.slug, error.message)
  }
  return products.map((p) => ({ product: p, chunks: memory.get(p.slug)!.chunks }))
}

/** "under 100 pln", "below 80", "up to 60 zł" → 100 / 80 / 60 */
function priceLimit(query: string) {
  const match = query.match(/\b(?:under|below|less than|up to|max\.?|cheaper than)\s*(\d+)\s*(?:pln|zł|zl)?/i)
  return { max: match ? Number(match[1]) : null, rest: match ? query.replace(match[0], " ") : query }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS })
  if (req.method !== "POST") return json({ error: "use POST" }, 405)

  let query: unknown
  try {
    ;({ query } = await req.json())
  } catch {
    return json({ error: "send JSON: { query }" }, 400)
  }
  if (typeof query !== "string" || query.trim().length < 3) {
    return json({ error: "tell us a bit more about what you're looking for" }, 400)
  }
  if (query.length > MAX_QUERY) {
    return json({ error: `keep it under ${MAX_QUERY} characters` }, 400)
  }

  try {
    const { data: products, error } = await supabase
      .from("products")
      .select("slug, publisher, title, price, sale_price, category, description, tags")
      .order("sort_order")
    if (error || !products?.length) throw new Error(`products: ${error?.message ?? "empty"}`)

    const index = await productIndex(products as ProductRow[])
    const { max, rest } = priceLimit(query)
    const q = await embed(rest.replace(/\s+/g, " ").trim() || query)

    const ranked = index
      .filter(({ product: p }) => max == null || (p.sale_price ?? p.price) <= max)
      .map(({ product, chunks }) => {
        const scored = chunks.map((c) => ({ ...c, score: similarity(q, c.v) }))
        const best = scored.reduce((a, b) => (b.score > a.score ? b : a))
        const score = best.score
        // the reason is the description sentence that matched best; if the product matched
        // mainly on its tags, no sentence really "answers" the search, so use the opening one
        const reason = best.sentence ? best.text : (scored.find((c) => c.sentence)?.text ?? "")
        return { slug: product.slug, score, reason }
      })
      .sort((a, b) => b.score - a.score)

    const top = ranked[0]?.score ?? 0
    const picks = ranked
      .filter((r) => r.score >= MIN_SCORE && r.score >= top - SPREAD)
      .slice(0, MAX_PICKS)
      .map(({ slug, reason }) => ({ slug, reason }))

    const message = picks.length
      ? `closest ${picks.length === 1 ? "match" : "matches"} on our shelves:`
      : max != null && ranked.length === 0
        ? `nothing under ${max} pln right now — try a bit higher.`
        : "nothing in the shop matches that yet — try a topic, a mood or a place, like “portraits” or “city life”."
    return json({ message, picks })
  } catch (error) {
    console.error(error)
    return json({ error: "search is having a moment — try again" }, 502)
  }
})
