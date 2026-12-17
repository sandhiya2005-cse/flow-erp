'use client'

import { useState } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { toast } from 'sonner'
import Link from 'next/link'

// Validation schema for login
const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginInput = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginInput) => {
    if (loading) return
    setLoading(true)
    setAuthError(null)

    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      if (result?.error) {
        setAuthError('Invalid email or password')
      } else {
        const session = await getSession()
        const role = (session?.user as any)?.role

        if (role === 'UNASSIGNED') {
          router.push('/pending-access')
        } else {
          toast.success('Welcome to FlowERP!')
          router.push('/dashboard')
          router.refresh()
        }
      }
    } catch (err) {
      console.error(err)
      setAuthError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemoCredentials = (email: string, pass: string) => {
    setValue('email', email, { shouldValidate: true })
    setValue('password', pass, { shouldValidate: true })
    setAuthError(null)
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Branded Left Panel (Visible on MD and larger) */}
      <div className="hidden md:flex md:w-1/2 bg-slate-100/60 relative flex-col justify-between p-12 overflow-hidden border-r border-slate-200">
        {/* Background mesh/glow effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.06),transparent_60%)]" />
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px]" />

        {/* Logo Section */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-xl font-black text-white shadow-sm">
            F
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-950 tracking-tight">FlowERP</h1>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Shiv Furniture Works</p>
          </div>
        </div>

        {/* Tagline / Value Proposition */}
        <div className="relative z-10 my-auto max-w-md">
          <h2 className="text-4xl font-extrabold text-slate-900 leading-tight mb-4 tracking-tight">
            From Demand<br />to Delivery
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            Automating sales fulfillment, raw material procurement, inventory reservation, and factory floor operations in one clean, unified manufacturing flow.
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-slate-400 font-medium">
          &copy; {new Date().getFullYear()} Shiv Furniture Works. All rights reserved.
        </div>
      </div>

      {/* Form Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xl shadow-slate-200/30 relative z-10">
          <div className="md:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-lg font-black text-white shadow-sm">
              F
            </div>
            <div className="text-left">
              <h1 className="text-lg font-bold text-slate-950 tracking-tight">FlowERP</h1>
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Shiv Furniture Works</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome back</h2>
          <p className="text-slate-500 text-sm mb-6">Sign in to manage your manufacturing flow</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Global Error Banner */}
            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-center">
                <p className="text-xs text-[#DC2626] font-semibold flex items-center justify-center gap-1.5">
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{authError}</span>
                </p>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Email Address
              </label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
                  errors.email
                    ? 'border-red-600/80 focus:ring-red-500/30'
                    : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                }`}
                placeholder="you@example.com"
                disabled={loading}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#DC2626] font-medium">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`w-full pl-4 pr-10 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    errors.password
                      ? 'border-red-600/80 focus:ring-red-500/30'
                      : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                  }`}
                  placeholder="Enter your password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#DC2626] font-medium">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/10"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link href="/register" className="font-semibold text-blue-600 hover:text-blue-500 hover:underline">
              Register
            </Link>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-[10px] font-bold tracking-widest text-slate-400 mb-3 uppercase">DEMO CREDENTIALS</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoCredentials('admin@flowerp.com', 'admin123')}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all text-left"
              >
                <span className="block font-semibold text-slate-700">Admin</span>
                admin@flowerp.com
              </button>
              <button
                type="button"
                onClick={() => fillDemoCredentials('owner@flowerp.com', 'owner123')}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all text-left"
              >
                <span className="block font-semibold text-slate-700">Owner</span>
                owner@flowerp.com
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
