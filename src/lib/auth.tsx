import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import { AVATAR_BUCKET, supabase } from "@/lib/supabase"

/**
 * Supabase Auth (email + password). Pages only see this small API; every action
 * resolves to `{ error }` with a lower-case message ready to show in the UI.
 */

export type User = {
  id: string
  email: string
  createdAt: string
  /** user_metadata.full_name */
  name: string
  /** user_metadata.avatar_url — public URL in the "avatars" bucket */
  avatarUrl: string | null
}
type Result = { error: string | null }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD = 6
const MAX_AVATAR_BYTES = 2 * 1024 * 1024

function toUser(u: SupabaseUser | null | undefined): User | null {
  if (!u) return null
  return {
    id: u.id,
    email: u.email ?? "",
    createdAt: u.created_at,
    name: (u.user_metadata?.full_name as string | undefined) ?? "",
    avatarUrl: (u.user_metadata?.avatar_url as string | undefined) ?? null,
  }
}

/** Turns Supabase error messages into the site's tone of voice. */
function message(error: { message: string; code?: string } | null): string | null {
  if (!error) return null
  switch (error.code) {
    case "invalid_credentials":
      return "wrong email or password"
    case "email_not_confirmed":
      return "confirm your email first — check your inbox for the link"
    case "user_already_exists":
    case "email_exists":
      return "an account with this email already exists"
    case "weak_password":
      return `password is too weak — use at least ${MIN_PASSWORD} characters`
    case "same_password":
      return "the new password must be different from the current one"
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "too many attempts — wait a minute and try again"
  }
  return error.message.toLowerCase()
}

type AuthContextValue = {
  user: User | null
  /** True until the stored session has been checked on page load. */
  loading: boolean
  /** `needsConfirmation` is true when Supabase sent a confirmation email instead of logging in. */
  signUp: (email: string, password: string) => Promise<Result & { needsConfirmation?: boolean }>
  signInWithPassword: (email: string, password: string) => Promise<Result>
  signOut: () => Promise<void>
  /** Account settings (Figma 17:257): name and/or new password. Empty values are left unchanged. */
  updateProfile: (changes: { name?: string; password?: string }) => Promise<Result>
  /** Uploads to the "avatars" bucket and saves the public URL on the user. */
  uploadAvatar: (file: File) => Promise<Result>
  deleteAccount: (currentPassword: string) => Promise<Result>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fires INITIAL_SESSION right away with the stored session, then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = toUser(session?.user)
      // keep the same object on token refreshes so consumers don't re-render
      setUser((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const signUp = useCallback<AuthContextValue["signUp"]>(async (rawEmail, password) => {
    const email = rawEmail.trim().toLowerCase()
    if (!EMAIL_RE.test(email)) return { error: "enter a valid email address" }
    if (password.length < MIN_PASSWORD) return { error: `password must be at least ${MIN_PASSWORD} characters` }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/account` },
    })
    if (error) return { error: message(error) }
    // With "confirm email" on, Supabase returns a user with no identities for an existing email.
    if (data.user && data.user.identities?.length === 0) {
      return { error: "an account with this email already exists" }
    }
    return { error: null, needsConfirmation: !data.session }
  }, [])

  const signInWithPassword = useCallback(async (rawEmail: string, password: string): Promise<Result> => {
    const { error } = await supabase.auth.signInWithPassword({ email: rawEmail.trim().toLowerCase(), password })
    return { error: message(error) }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  /** Supabase doesn't ask for the current password, so check it by signing in again. */
  const verifyPassword = useCallback(
    async (currentPassword: string): Promise<string | null> => {
      if (!user) return "you are not logged in"
      const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: currentPassword })
      if (!error) return null
      return error.code === "invalid_credentials" ? "current password is incorrect" : message(error)
    },
    [user],
  )

  const updateProfile = useCallback<AuthContextValue["updateProfile"]>(async ({ name, password }) => {
    if (password && password.length < MIN_PASSWORD) {
      return { error: `password must be at least ${MIN_PASSWORD} characters` }
    }
    const changes: { password?: string; data?: { full_name: string } } = {}
    if (name !== undefined) changes.data = { full_name: name.trim() }
    if (password) changes.password = password
    if (!changes.data && !changes.password) return { error: null }
    const { error } = await supabase.auth.updateUser(changes)
    return { error: message(error) }
  }, [])

  const uploadAvatar = useCallback(
    async (file: File): Promise<Result> => {
      if (!user) return { error: "you are not logged in" }
      if (!file.type.startsWith("image/")) return { error: "choose an image file" }
      if (file.size > MAX_AVATAR_BYTES) return { error: "image must be smaller than 2 MB" }
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg"
      // new name each time so browsers don't show a cached old avatar
      const path = `${user.id}/avatar-${Date.now()}.${ext}`
      const bucket = supabase.storage.from(AVATAR_BUCKET)
      const { error } = await bucket.upload(path, file, { contentType: file.type, cacheControl: "31536000" })
      if (error) return { error: message(error) }

      const { data: listed } = await bucket.list(user.id)
      const old = (listed ?? []).map((f) => `${user.id}/${f.name}`).filter((p) => p !== path)
      const { error: saveError } = await supabase.auth.updateUser({
        data: { avatar_url: bucket.getPublicUrl(path).data.publicUrl },
      })
      if (saveError) return { error: message(saveError) }
      if (old.length) await bucket.remove(old)
      return { error: null }
    },
    [user],
  )

  const deleteAccount = useCallback(
    async (currentPassword: string): Promise<Result> => {
      const wrong = await verifyPassword(currentPassword)
      if (wrong) return { error: wrong }
      if (user) {
        // remove avatar files first — storage objects aren't deleted with the user
        const bucket = supabase.storage.from(AVATAR_BUCKET)
        const { data: files } = await bucket.list(user.id)
        if (files?.length) await bucket.remove(files.map((f) => `${user.id}/${f.name}`))
      }
      const { error } = await supabase.rpc("delete_own_account")
      if (error) return { error: message(error) }
      await supabase.auth.signOut({ scope: "local" })
      return { error: null }
    },
    [user, verifyPassword],
  )

  const value = useMemo(
    () => ({ user, loading, signUp, signInWithPassword, signOut, updateProfile, uploadAvatar, deleteAccount }),
    [user, loading, signUp, signInWithPassword, signOut, updateProfile, uploadAvatar, deleteAccount],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}
