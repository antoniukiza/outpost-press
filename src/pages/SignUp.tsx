import { useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { AuthLayout, Field, FormError } from "@/components/AuthLayout"
import { Button } from "@/components/ui/button"
import { MIN_PASSWORD, useAuth } from "@/lib/auth"
import signUpType from "@/assets/type/sign-up.svg"

export function SignUp() {
  const { user, signUp } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get("next") || "/account"
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (user && !pending) return <Navigate to={next} replace />

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get("password"))
    if (password !== String(form.get("repeat"))) return setError("passwords don’t match")
    setPending(true)
    setError(null)
    const email = String(form.get("email"))
    const { error, needsConfirmation } = await signUp(email, password)
    setPending(false)
    if (error) return setError(error)
    if (needsConfirmation) return setSentTo(email.trim().toLowerCase())
    toast("account created — welcome to outpost press")
    navigate(next, { replace: true })
  }

  if (sentTo) {
    return (
      <AuthLayout art={<img src={signUpType} alt="" className="size-full" />}>
        <div className="flex flex-col gap-4 text-center">
          <h1 className="text-lg">check your inbox</h1>
          <p>
            we sent a confirmation link to <strong className="font-normal underline">{sentTo}</strong>. open it to
            activate your account, then log in.
          </p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link to={`/login${params.size ? `?${params}` : ""}`} />}>
          go to log in
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout art={<img src={signUpType} alt="" className="size-full" />}>
      <h1 className="text-center text-lg">
        sign up or{" "}
        <Link to={`/login${params.size ? `?${params}` : ""}`} className="underline">
          log in
        </Link>
      </h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-8" noValidate>
        <div className="flex flex-col gap-6">
          <Field id="email" label="email" type="email" autoComplete="email" placeholder="email address" required />
          <Field
            id="password"
            label="pa$$word"
            type="password"
            autoComplete="new-password"
            placeholder={`at least ${MIN_PASSWORD} characters`}
            required
          />
          <Field id="repeat" label="repeat pa$$word" type="password" autoComplete="new-password" placeholder="password" required />
        </div>
        <FormError message={error} />
        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "creating account…" : "sign up"}
          </Button>
        </div>
      </form>
    </AuthLayout>
  )
}
