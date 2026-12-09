import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import rainbow from "@/assets/banner/rainbow.jpg"
import emoji from "@/assets/banner/emoji.png"
import upTo from "@/assets/type/up-to.svg"
import minus50 from "@/assets/type/minus-50.svg"

/** Brush size relative to the banner height (≈ 46px at 410px). */
const BRUSH = 0.11

/** Where the Figma vectors sit inside Frame 14 (7:268), as fractions of 863 × 410. */
const TYPE_LAYOUT = [
  { src: upTo, x: 0, y: 0, w: 0.33, h: 1 },
  { src: minus50, x: 0.677, y: 0, w: 0.319, h: 0.99 },
]

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * Black "up to -50%" sale banner drawn on a canvas. Moving the pointer over it
 * scratches the black layer away (like a scratch card) and reveals the shop
 * rainbow + emoji background underneath. The scratches stay until the banner is resized or the page reloads.
 */
export function ScratchBanner() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!wrap || !canvas || !ctx) return

    let images: HTMLImageElement[] = []
    let cancelled = false

    const paint = () => {
      const { width, height } = wrap.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.fillStyle = "#000"
      ctx.fillRect(0, 0, width, height)
      images.forEach((img, i) => {
        const l = TYPE_LAYOUT[i]
        ctx.drawImage(img, l.x * width, l.y * height, l.w * width, l.h * height)
      })
    }

    paint() // black right away, type once the SVGs load
    Promise.all(TYPE_LAYOUT.map((l) => loadImage(l.src)))
      .then((loaded) => {
        if (cancelled) return
        images = loaded
        paint()
      })
      .catch(() => {})

    let lastWidth = wrap.getBoundingClientRect().width
    const observer = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.width - lastWidth) < 1) return
      lastWidth = entry.contentRect.width
      paint()
    })
    observer.observe(wrap)

    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [])

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const rect = canvas.getBoundingClientRect()
    const point = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    const from = last.current ?? point

    ctx.globalCompositeOperation = "destination-out"
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.lineWidth = rect.height * BRUSH * 2
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(point.x + 0.01, point.y) // +0.01 so a still pointer still leaves a dot
    ctx.stroke()
    last.current = point
  }

  return (
    <div ref={wrapRef} className="relative aspect-[863/410] overflow-hidden bg-black">
      {/* revealed underneath — Figma "banner-background" (21:411) */}
      <img src={rainbow} alt="" className="absolute inset-0 size-full object-cover" />
      {/* emoji layer 21:424: 546.667 × 410 at x 138 of 863 */}
      <img src={emoji} alt="" className="absolute left-[16%] top-0 h-full w-[63.35%] object-cover" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerMove={scratch}
        onPointerLeave={() => (last.current = null)}
        className="absolute inset-0 size-full touch-pan-y"
      />
      <Link
        to="/shop/sale"
        aria-label="sale — up to -50%"
        className="absolute left-[45%] top-1/2 -translate-y-1/2 border border-black bg-white p-4 text-lg hover:bg-black hover:text-white hover:border-white"
      >
        SALE
      </Link>
    </div>
  )
}
