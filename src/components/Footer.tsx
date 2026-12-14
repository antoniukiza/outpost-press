import type { FormEvent } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CATEGORIES, CATEGORY_LABELS } from "@/data/products"
import wordmark from "@/assets/type/footer-wordmark.svg"

// pages and profiles that don't exist yet — they show a "coming soon" note instead of a dead link
const HELP = ["shipping", "returns", "contact", "faq"]
const FIND_US = ["instagram", "spotify playlist"]
const LEGAL = ["privacy policy", "terms", "cookies"]

const YEAR = new Date().getFullYear()

const soon = (what: string) => () => toast(`${what} — coming soon`)

/**
 * Figma "footer" component (50:24): newsletter + three link columns, the stretched
 * "outpost press" wordmark, and a legal bar. Shown at the bottom of every page.
 */
export function Footer() {
  const onSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // no mailing list yet — say so honestly instead of pretending to sign the shopper up
    toast("the newsletter is coming soon — thanks for your interest!")
    e.currentTarget.reset()
  }

  return (
    <footer className="border-t border-black bg-white">
      <div className="grid sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4 border-b border-black px-4 pt-8 pb-10 sm:col-span-3 sm:px-8 lg:col-span-1 lg:border-r lg:border-b-0">
          <h2 className="text-2xl">newsletter</h2>
          <p>new issues, restocks and sales — about once a month. no spam.</p>
          <form onSubmit={onSubscribe} className="flex">
            <label htmlFor="newsletter-email" className="sr-only">
              your e-mail
            </label>
            <Input id="newsletter-email" type="email" name="email" required placeholder="your e-mail" className="text-base" />
            <Button type="submit" className="h-[54px] shrink-0 px-8">
              sign up
            </Button>
          </form>
        </div>

        <Column title="shop">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <Link to={`/shop/${c}`} className="uppercase hover:underline">
                {CATEGORY_LABELS[c]}
              </Link>
            </li>
          ))}
        </Column>
        <Column title="help">
          {HELP.map((item) => (
            <li key={item}>
              <button type="button" onClick={soon(item)} className="uppercase hover:underline">
                {item}
              </button>
            </li>
          ))}
        </Column>
        <Column title="find us" last>
          {FIND_US.map((item) => (
            <li key={item}>
              <button type="button" onClick={soon(item)} className="uppercase hover:underline">
                {item}
              </button>
            </li>
          ))}
        </Column>
      </div>

      {/* stretched lettering, exported from Figma as an svg so it keeps its exact shape */}
      <div className="border-t border-black">
        <img src={wordmark} alt="outpost press" width={1438} height={655} className="block h-auto w-full" />
      </div>

      <div className="flex flex-col gap-2 border-t border-black px-4 py-4 text-xs uppercase sm:flex-row sm:justify-between sm:px-8">
        <p>© {YEAR} outpost press</p>
        <ul className="flex gap-1">
          {LEGAL.map((item, i) => (
            <li key={item}>
              {i > 0 && <span aria-hidden="true">· </span>}
              <button type="button" onClick={soon(item)} className="uppercase hover:underline">
                {item}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}

function Column({ title, last, children }: { title: string; last?: boolean; children: React.ReactNode }) {
  return (
    <nav
      aria-label={title}
      className={`flex flex-col gap-4 px-4 pt-8 pb-10 sm:px-8 ${last ? "" : "border-b border-black sm:border-r sm:border-b-0"}`}
    >
      <h2 className="text-xs text-[#737373] uppercase">{title}</h2>
      <ul className="flex flex-col gap-3">{children}</ul>
    </nav>
  )
}
