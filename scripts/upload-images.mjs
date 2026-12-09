// Uploads src/assets/products/* to the "product-images" storage bucket.
// Run once (or after adding images):  npm run upload-images
// Needs VITE_SUPABASE_URL and SUPABASE_SECRET_KEY (service role) in .env.local.
// The secret key is only read by this local script and is never bundled into the app.
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { createClient } from "@supabase/supabase-js"

const url = process.env.VITE_SUPABASE_URL
const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !secret) {
  console.error("Missing VITE_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local")
  process.exit(1)
}

const supabase = createClient(url, secret, { auth: { persistSession: false } })
const dir = path.resolve(import.meta.dirname, "../src/assets/products")
const types = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" }

for (const file of await readdir(dir)) {
  const contentType = types[path.extname(file).toLowerCase()]
  if (!contentType) continue
  const { error } = await supabase.storage
    .from("product-images")
    .upload(file, await readFile(path.join(dir, file)), { contentType, upsert: true, cacheControl: "31536000" })
  console.log(error ? `✗ ${file}: ${error.message}` : `✓ ${file}`)
  if (error) process.exitCode = 1
}
