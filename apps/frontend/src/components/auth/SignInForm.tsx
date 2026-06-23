'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FormEvent, useState } from 'react'

export default function SignInForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }

    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setLoading(false)
    setMessage('Admin area is not available in this demo.')
  }

  return (
    <div className="grid gap-0 md:grid-cols-2 md:gap-8 lg:gap-12">
      <div className="card-border p-8 md:p-10">
        <h1 className="font-display text-3xl">Sign in</h1>
        <p className="mt-2 text-base">Admin access for Sandra and the team.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
          <Input
            name="email"
            type="email"
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
          />

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'sign-in-error' : undefined}
                className="min-h-[44px] w-full rounded-md border border-border bg-bg px-4 pr-12 text-base text-text focus:border-border-strong"
              />
              <button
                type="button"
                className="absolute right-0 top-0 flex min-h-[44px] min-w-[44px] items-center justify-center text-sm opacity-70"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((show) => !show)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <p id="sign-in-error" className="text-sm text-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="rounded-md bg-success-bg p-4 text-sm text-success" role="status" aria-live="polite">
              {message}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>

      <div className="relative hidden min-h-[320px] overflow-hidden rounded-md md:block">
        <Image
          src="/images/textures/wood-grain-subtle.png"
          alt=""
          fill
          className="object-cover"
          sizes="50vw"
        />
      </div>
    </div>
  )
}
