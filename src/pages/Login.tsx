import { useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { AuthLayout, Field, FormError } from "@/components/AuthLayout"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import logInType from "@/assets/type/log-in.svg"

export function Login() {
  const { user, signInWithPassword } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get("next") || "/"
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (user && !pending) return <Navigate to={next} replace />

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setPending(true)
    setError(null)
    const { error } = await signInWithPassword(String(form.get("email")), String(form.get("password")))
    setPending(false)
    if (error) return setError(error)
    toast("welcome back")
    navigate(next, { replace: true })
  }

  return (
    <AuthLayout art={<img src={logInType} alt="" className="size-full" />}>
      <h1 className="text-center text-lg">
        sign in or{" "}
        <Link to={`/signup${params.size ? `?${params}` : ""}`} className="underline">
          create account
        </Link>
      </h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-8" noValidate>
        <div className="flex flex-col gap-6">
          <Field id="email" label="email" type="email" autoComplete="email" placeholder="email address" required />
          <Field id="password" label="pa$$word" type="password" autoComplete="current-password" placeholder="password" required />
        </div>
        <FormError message={error} />
        <div className="flex items-center justify-between">
          <Button type="submit" disabled={pending}>
            {pending ? "logging in…" : "log in"}
          </Button>
          <button
            type="button"
            className="underline"
            onClick={() => toast("password reset arrives with Supabase in a later scope")}
          >
            forgot your password?
          </button>
        </div>
      </form>
    </AuthLayout>
  )
}
