import { useRef, useState, type FormEvent, type ReactNode } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Field, FormError } from "@/components/AuthLayout"
import { AccountTabs } from "@/components/AccountTabs"
import { Notice } from "@/components/Notice"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { MIN_PASSWORD, useAuth } from "@/lib/auth"
import { useWishlist } from "@/lib/wishlist"
import accountSettingsType from "@/assets/type/account-settings.svg"
import defaultAvatar from "@/assets/avatar-default.jpg"

/** Figma "account-settings" (17:257): avatar, name, new password, UPDATE. */
export function Account() {
  const { user, loading, updateProfile, uploadAvatar, signOut, deleteAccount } = useAuth()
  const { slugs } = useWishlist()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  if (loading) return <Notice>loading…</Notice>
  if (!user) return <Navigate to="/login?next=/account" replace />

  const onAvatarChosen = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    const { error } = await uploadAvatar(file)
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ""
    if (error) toast.error(error)
    else toast("avatar updated")
  }

  return (
    <main className="flex justify-center px-4 pt-16 pb-16 sm:pb-24">
      <div className="flex w-full max-w-[472px] flex-col gap-12">
        <AccountTabs />
        <h1>
          <img
            src={accountSettingsType}
            alt="account settings"
            width={472}
            height={152.794}
            className="h-auto w-full max-w-[472px]"
          />
        </h1>

        <Section
          submit="update"
          pendingLabel="updating…"
          onSubmit={async (form) => {
            const password = String(form.get("password") ?? "")
            const name = String(form.get("name") ?? "")
            if (name.trim() === user.name && !password) return "nothing to update"
            const { error } = await updateProfile({ name, password })
            if (!error) toast(password ? "name and password saved" : "name saved")
            return error
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="avatar">avatar</Label>
            <div className="flex items-center gap-8">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-full border border-black">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="your avatar" className="size-full object-cover" />
                ) : (
                  <img
                    src={defaultAvatar}
                    alt="default avatar"
                    className="absolute left-0 top-[12.65%] h-[74.69%] w-full max-w-none"
                  />
                )}
              </div>
              <input
                ref={fileRef}
                id="avatar"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => onAvatarChosen(e.target.files?.[0])}
              />
              <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>
                {uploading ? "uploading…" : "upload"}
              </Button>
            </div>
          </div>
          <Field id="name" label="name" autoComplete="name" defaultValue={user.name} placeholder="your name" className="text-base" />
          <Field
            id="password"
            label="new password"
            type="password"
            autoComplete="new-password"
            placeholder="password"
            className="text-base"
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="-mt-4 text-sm opacity-60">
            leave empty to keep your current password · at least {MIN_PASSWORD} characters
          </p>
        </Section>

        {/* Not in the Figma frame — the rest of "manage user account". */}
        <div className="flex flex-col gap-6 border-t border-black pt-8">
          <p className="text-sm">
            {user.email} · member since {new Date(user.createdAt).toLocaleDateString("en-GB")}
          </p>
          <Link
            to="/wishlist"
            className="flex items-center justify-between border border-black p-4 hover:bg-black hover:text-white"
          >
            <span className="uppercase">wishlist</span>
            <span>{slugs.length} saved →</span>
          </Link>
          <div>
            <Button
              variant="outline"
              onClick={async () => {
                await signOut()
                toast("you are logged out")
                navigate("/")
              }}
            >
              log out
            </Button>
          </div>
        </div>

        <div className="border-t border-black pt-8">
          <Section
            title="delete account"
            submit="delete my account"
            pendingLabel="deleting…"
            danger
            onSubmit={async (form) => {
              if (!window.confirm("delete your account, avatar and wishlist? this cannot be undone.")) return null
              const { error } = await deleteAccount(String(form.get("current")))
              if (!error) {
                toast("your account was deleted")
                navigate("/")
              }
              return error
            }}
          >
            <Field
              id="delete-pw"
              name="current"
              label="current pa$$word"
              type="password"
              autoComplete="current-password"
              required
            />
          </Section>
        </div>
      </div>
    </main>
  )
}

function Section({
  title,
  submit,
  pendingLabel,
  danger,
  onSubmit,
  children,
}: {
  title?: string
  submit: string
  pendingLabel: string
  danger?: boolean
  onSubmit: (form: FormData) => Promise<string | null>
  children: ReactNode
}) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handle = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formEl = e.currentTarget
    setPending(true)
    setError(null)
    const err = await onSubmit(new FormData(formEl))
    setPending(false)
    setError(err)
    if (!err) formEl.querySelectorAll<HTMLInputElement>("input[type=password]").forEach((i) => (i.value = ""))
  }

  return (
    <form onSubmit={handle} noValidate className="flex flex-col gap-12">
      <div className="flex flex-col gap-6">
        {title && <h2 className="text-sm uppercase">{title}</h2>}
        {children}
      </div>
      <FormError message={error} />
      <div>
        <Button type="submit" variant={danger ? "outline" : "default"} disabled={pending}>
          {pending ? pendingLabel : submit}
        </Button>
      </div>
    </form>
  )
}
