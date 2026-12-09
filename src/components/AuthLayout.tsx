import type { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** Figma "log in" (7:300) / "sign up" (7:461): form on the left, giant type on the right. */
export function AuthLayout({ art, children }: { art: ReactNode; children: ReactNode }) {
  return (
    <main className="grid min-h-[calc(100svh-110px)] lg:grid-cols-[1fr_584px]">
      <div className="flex items-center justify-center px-4 py-16">
        <div className="flex w-full max-w-[342px] flex-col gap-8">{children}</div>
      </div>
      <div className="hidden h-[calc(100svh-110px)] min-h-[560px] py-4 pr-1 lg:sticky lg:top-0 lg:block">{art}</div>
    </main>
  )
}

export function Field({
  id,
  label,
  error,
  ...props
}: React.ComponentProps<"input"> & { id: string; label: string; error?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} aria-invalid={error ? true : undefined} {...props} />
    </div>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="border border-black bg-black px-4 py-3 text-sm text-white">
      {message}
    </p>
  )
}
