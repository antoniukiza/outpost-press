import { cn } from "@/lib/utils"

/**
 * Tall, stretched display type in the spirit of the Figma "LOG IN" / "-50%"
 * vectors, for pages that have no exported artwork (account, wishlist).
 */
export function StretchedType({ text, className }: { text: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("block size-full", className)}
    >
      <text
        x="0"
        y="100"
        fontSize="139"
        textLength="100"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        style={{ fontFamily: "var(--font-sans)", letterSpacing: 0 }}
      >
        {text}
      </text>
    </svg>
  )
}
