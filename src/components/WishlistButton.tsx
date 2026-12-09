import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useWishlist } from "@/lib/wishlist"
import { cn } from "@/lib/utils"

/** Heart icon from Figma component "heart" (7:693); filled when saved. */
export function HeartIcon({ filled, className }: { filled?: boolean; className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M11.9932 5.13581C9.9938 2.7984 6.65975 2.16964 4.15469 4.31001C1.64964 6.45038 1.29697 10.029 3.2642 12.5604C4.89982 14.6651 9.84977 19.1041 11.4721 20.5408C11.6536 20.7016 11.7444 20.7819 11.8502 20.8135C11.9426 20.8411 12.0437 20.8411 12.1361 20.8135C12.2419 20.7819 12.3327 20.7016 12.5142 20.5408C14.1365 19.1041 19.0865 14.6651 20.7221 12.5604C22.6893 10.029 22.3797 6.42787 19.8316 4.31001C17.2835 2.19216 13.9925 2.7984 11.9932 5.13581Z"
        fill={filled ? "black" : "none"}
        stroke="black"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function WishlistButton({
  slug,
  title,
  className,
}: {
  slug: string
  title: string
  className?: string
}) {
  const { has, toggle } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const saved = has(slug)

  const onClick = () => {
    if (!toggle(slug)) {
      toast("log in to save items to your wishlist")
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`)
      return
    }
    toast(saved ? `removed ${title} from wishlist` : `saved ${title} to wishlist`)
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `remove ${title} from wishlist` : `save ${title} to wishlist`}
      className={cn("inline-flex items-center justify-center", className)}
    >
      <HeartIcon filled={saved} />
    </button>
  )
}
