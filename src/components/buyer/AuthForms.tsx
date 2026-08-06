'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from '@/hooks/use-toast'
import {
  Scissors,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  UserPlus,
  LogIn,
  Check,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: { duration: 0.3 },
}

export default function AuthForms() {
  const navigate = useRouteStore((s) => s.navigate)
  const goBack = useRouteStore((s) => s.goBack)
  const pageData = useRouteStore((s) => s.pageData)
  const { login, register, loading, isAuthenticated, isBuyer, isSupplier, user } =
    useAuthStore()
  const { toast } = useToast()

  const startInRegister = !!pageData?.defaultRole
  const [isLogin, setIsLogin] = useState(!startInRegister)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<'buyer' | 'supplier'>(
    (pageData?.defaultRole as 'buyer' | 'supplier') || 'buyer',
  )
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // If already authenticated, redirect appropriately
  useEffect(() => {
    if (!isAuthenticated) return
    if (isBuyer) {
      if (user?.isOnboarded) {
        navigate('buyer-dashboard')
      } else {
        navigate('buyer-onboarding')
      }
    } else if (isSupplier) {
      if (user?.isOnboarded) {
        navigate('supplier-dashboard')
      } else {
        navigate('supplier-onboarding')
      }
    }
  }, [isAuthenticated, isBuyer, isSupplier, user?.isOnboarded])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!isLogin && !name.trim()) e.name = 'Name is required'
    if (!email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email format'
    if (!password) e.password = 'Password is required'
    else if (password.length < 6) e.password = 'Password must be at least 6 characters'
    if (!isLogin && password !== confirmPassword)
      e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    try {
      if (isLogin) {
        await login(email, password)
        toast({ title: 'Welcome back!', description: 'You have been logged in.' })
      } else {
        await register(email, name, password, role)
        toast({
          title: 'Account created!',
          description: `Welcome aboard! Let's set up your ${role} profile.`,
        })
      }
      // Navigation is handled by the useEffect above
    } catch (err: any) {
      toast({
        title: isLogin ? 'Login failed' : 'Registration failed',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        {/* Back button */}
        <Button
          variant="ghost"
          className="mb-4 -ml-2 text-fh-text-muted hover:text-fh-text"
          onClick={goBack}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <AnimatePresence mode="wait">
          <motion.div key={isLogin ? 'login' : 'register'} {...fadeIn}>
            <div className="border border-fh-border bg-fh-surface p-8">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center">
                  <Scissors className="h-5 w-5 text-fh-text-secondary" />
                </div>
                <h2 className="text-xl font-semibold text-fh-text">
                  {isLogin ? 'Sign In' : 'Create Account'}
                </h2>
                <p className="mt-1 text-sm text-fh-text-secondary">
                  {isLogin
                    ? 'Sign in to your FabricHub account'
                    : 'Join FabricHub to start sourcing quality fabrics'}
                </p>
              </div>

              <div className="space-y-5">
                {/* Role Selection (register only) */}
                {!isLogin && (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-fh-text-muted">
                      I am a
                    </label>
                    <div className="mt-1.5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole('buyer')}
                        className={`flex items-center justify-center gap-2 border border-fh-input-border px-4 py-3 text-sm font-medium transition-all ${role === 'buyer'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-fh-elevated text-fh-text-secondary'
                          }`}
                      >
                        {role === 'buyer' && <Check className="h-4 w-4" />}
                        Buyer
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('supplier')}
                        className={`flex items-center justify-center gap-2 border border-fh-input-border px-4 py-3 text-sm font-medium transition-all ${role === 'supplier'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-fh-elevated text-fh-text-secondary'
                          }`}
                      >
                        {role === 'supplier' && <Check className="h-4 w-4" />}
                        Supplier
                      </button>
                    </div>
                  </div>
                )}

                {/* Name (register only) */}
                {!isLogin && (
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1.5 block text-sm font-medium text-fh-text-muted"
                    >
                      Full Name
                    </label>
                    <input
                      id="name"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`h-11 w-full border bg-fh-elevated px-3 text-sm text-fh-text placeholder:text-fh-text-tertiary outline-none transition-colors focus:border-ring ${errors.name ? 'border-fh-status-error' : 'border-fh-input-border'
                        }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-fh-status-error">{errors.name}</p>
                    )}
                  </div>
                )}

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-fh-text-muted"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`h-11 w-full border bg-fh-elevated px-3 text-sm text-fh-text placeholder:text-fh-text-tertiary outline-none transition-colors focus:border-ring ${errors.email ? 'border-fh-status-error' : 'border-fh-input-border'
                      }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-fh-status-error">{errors.email}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-sm font-medium text-fh-text-muted"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`h-11 w-full border bg-fh-elevated px-3 pr-10 text-sm text-fh-text placeholder:text-fh-text-tertiary outline-none transition-colors focus:border-ring ${errors.password ? 'border-fh-status-error' : 'border-fh-input-border'
                        }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-fh-text-muted hover:text-fh-text-muted"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-xs text-fh-status-error">{errors.password}</p>
                  )}
                </div>

                {/* Confirm Password (register only) */}
                {!isLogin && (
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-1.5 block text-sm font-medium text-fh-text-muted"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`h-11 w-full border bg-fh-elevated px-3 text-sm text-fh-text placeholder:text-fh-text-tertiary outline-none transition-colors focus:border-ring ${errors.confirmPassword ? 'border-fh-status-error' : 'border-fh-input-border'
                        }`}
                    />
                    {errors.confirmPassword && (
                      <p className="mt-1 text-xs text-fh-status-error">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="flex h-11 w-full items-center justify-center bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-fh-hover-strong disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : isLogin ? (
                    <LogIn className="mr-2 h-4 w-4" />
                  ) : (
                    <UserPlus className="mr-2 h-4 w-4" />
                  )}
                  {isLogin ? 'Sign In' : 'Create Account'}
                </button>

                {/* Toggle */}
                <div className="border-t border-fh-border pt-4">
                  <p className="text-center text-sm text-fh-text-secondary">
                    {isLogin
                      ? "Don't have an account?"
                      : 'Already have an account?'}{' '}
                    <button
                      onClick={() => {
                        setIsLogin(!isLogin)
                        setErrors({})
                      }}
                      className="font-medium text-fh-text hover:underline"
                    >
                      {isLogin ? 'Sign up' : 'Sign in'}
                    </button>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
