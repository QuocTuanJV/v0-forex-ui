'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Eye, EyeOff, Moon, Sun, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ds/button'
import { Field, Input } from '@/components/ds/field'
import { Notice } from '@/components/ds/feedback'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm() {
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const [email, setEmail] = useState('trader@example.com')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!email.trim()) next.email = 'Email is required.'
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Password is required.'
    setErrors(next)
    if (Object.keys(next).length) return
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 800))
    if (password === 'wrong') {
      setSubmitting(false)
      setFormError('Incorrect email or password. Please try again.')
      return
    }
    router.replace('/dashboard')
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center px-4 py-12">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        className="absolute right-4 top-4"
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      >
        <Sun className="hidden dark:block" />
        <Moon className="dark:hidden" />
      </Button>

      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
            <TrendingUp className="size-5" aria-hidden />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="text-sm text-muted-foreground">Forex Trading Journal</p>
          </div>
        </div>

        <form
          noValidate
          onSubmit={onSubmit}
          className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft"
        >
          {formError && <Notice tone="error">{formError}</Notice>}

          <Field label="Email" htmlFor="email" error={errors.email}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              disabled={submitting}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
              onChange={(e) => {
                setEmail(e.target.value)
                setFormError(null)
              }}
            />
          </Field>

          <Field label="Password" htmlFor="password" error={errors.password}>
            <div className="relative">
              <Input
                id="password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                disabled={submitting}
                className="pr-10"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setFormError(null)
                }}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                disabled={submitting}
                aria-pressed={show}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-subtle transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>

          <Button type="submit" size="lg" loading={submitting} className="w-full">
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Private journal. Accounts are created by the owner.
        </p>
      </div>
    </main>
  )
}
