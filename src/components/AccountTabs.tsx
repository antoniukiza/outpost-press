import { NavLink } from "react-router-dom"
import { cn } from "@/lib/utils"

/** WISHLIST / ACCOUNT switch at the top of both pages — Figma "wishlist" (44:25) and "account-settings" (17:257). */
export function AccountTabs() {
  const tab = ({ isActive }: { isActive: boolean }) =>
    cn("text-2xl uppercase underline-offset-4 hover:underline", isActive && "underline")

  return (
    <nav aria-label="your account" className="flex justify-center gap-12">
      <NavLink to="/wishlist" className={tab}>
        wishlist
      </NavLink>
      <NavLink to="/account" className={tab}>
        account
      </NavLink>
    </nav>
  )
}
