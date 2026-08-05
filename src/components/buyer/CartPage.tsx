'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useToast } from '@/hooks/use-toast'
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Scissors,
  ArrowRight,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

export default function CartPage() {
  const navigate = useRouteStore((s) => s.navigate)
  const token = useAuthStore((s) => s.token)
  const {
    items,
    loading,
    totalItems,
    totalPrice,
    fetchCart,
    updateQuantity,
    removeItem,
  } = useCartStore()
  const { toast } = useToast()
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set())
  const [updating, setUpdating] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)

  useEffect(() => {
    if (token) fetchCart(token)
  }, [token])

  const handleUpdateQty = async (cartItemId: string, newQty: number) => {
    if (!token || newQty < 1) return
    setUpdating(cartItemId)
    try {
      await updateQuantity(token, cartItemId, newQty)
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setUpdating(null)
    }
  }

  const handleRemove = async (cartItemId: string) => {
    if (!token) return
    setRemoving(cartItemId)
    try {
      await removeItem(token, cartItemId)
      toast({ title: 'Item removed', description: 'Item has been removed from your cart.' })
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setRemoving(null)
    }
  }

  const handleImgError = (id: string) => {
    setImgErrors((prev) => new Set(prev).add(id))
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-8 h-8 w-32 bg-fh-elevated" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="bg-fh-surface border border-fh-border">
                <CardContent className="flex gap-4 p-4">
                  <Skeleton className="h-24 w-24 shrink-0 bg-fh-elevated" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4 bg-fh-elevated" />
                    <Skeleton className="h-4 w-1/4 bg-fh-elevated" />
                    <Skeleton className="h-8 w-32 bg-fh-elevated" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Skeleton className="h-64 bg-fh-surface border border-fh-border lg:col-span-1" />
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center bg-fh-surface border border-fh-border">
            <ShoppingBag className="h-10 w-10 text-fh-text-tertiary" />
          </div>
          <h2 className="text-xl font-semibold text-fh-text">Your cart is empty</h2>
          <p className="mt-2 text-fh-text-secondary">
            Discover our premium fabrics and add items to get started.
          </p>
          <Button
            className="mt-6 bg-primary text-primary-foreground hover:opacity-90"
            onClick={() => navigate('marketplace')}
          >
            Browse Fabrics
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div {...fadeIn}>
          <h1 className="text-2xl font-bold text-fh-text sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-fh-text-secondary">
            {totalItems} item{totalItems !== 1 ? 's' : ''} in your cart
          </p>
        </motion.div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <motion.div
            className="space-y-4 lg:col-span-2"
            variants={{ animate: { transition: { staggerChildren: 0.08 } } }}
            initial="initial"
            animate="animate"
          >
            {items.map((item) => {
              const p = item.product
              const lineTotal = p.price * item.quantity
              return (
                <motion.div key={item.id} variants={fadeIn}>
                  <Card className="bg-fh-surface border border-fh-border">
                    <CardContent className="flex gap-4 p-4 sm:gap-6 sm:p-6">
                      {/* Image */}
                      <div
                        className="h-24 w-24 shrink-0 cursor-pointer overflow-hidden bg-fh-elevated sm:h-28 sm:w-28"
                        onClick={() =>
                          navigate('product-detail', { slug: p.slug })
                        }
                      >
                        {!imgErrors.has(item.id) && p.images?.[0] ? (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-full w-full object-cover"
                            onError={() => handleImgError(item.id)}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-fh-elevated">
                            <Scissors className="h-8 w-8 text-fh-text-tertiary" />
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3
                              className="cursor-pointer font-semibold text-fh-text hover:text-fh-text-secondary line-clamp-1"
                              onClick={() =>
                                navigate('product-detail', { slug: p.slug })
                              }
                            >
                              {p.name}
                            </h3>
                            <p className="mt-0.5 text-sm text-fh-text-secondary">
                              ${p.price.toFixed(2)} / yd
                            </p>
                          </div>
                          <p className="shrink-0 text-lg font-bold text-fh-text">
                            ${lineTotal.toFixed(2)}
                          </p>
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-3">
                          {/* Quantity Controls */}
                          <div className="flex items-center gap-0 border border-fh-input-border">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                              onClick={() =>
                                handleUpdateQty(item.id, item.quantity - 1)
                              }
                              disabled={
                                item.quantity <= 1 || updating === item.id
                              }
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </Button>
                            <span className="w-10 text-center text-sm font-medium text-fh-text">
                              {updating === item.id ? '...' : item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                              onClick={() =>
                                handleUpdateQty(item.id, item.quantity + 1)
                              }
                              disabled={updating === item.id}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </Button>
                          </div>

                          {/* Remove */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-fh-text-muted hover:text-fh-status-error hover:bg-transparent"
                            onClick={() => handleRemove(item.id)}
                            disabled={removing === item.id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>

          {/* Order Summary - Desktop */}
          <div className="hidden lg:block">
            <motion.div
              {...fadeIn}
              className="sticky top-8"
            >
              <Card className="bg-fh-surface border border-fh-border">
                <CardHeader>
                  <CardTitle className="text-lg text-fh-text">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-fh-text-secondary">Subtotal</span>
                    <span className="font-medium text-fh-text-secondary">${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-fh-text-secondary">Estimated Shipping</span>
                    <span className="font-medium text-fh-text-secondary">Free</span>
                  </div>
                  <Separator className="bg-fh-separator" />
                  <div className="flex justify-between">
                    <span className="font-semibold text-fh-text">Total</span>
                    <span className="text-xl font-bold text-fh-text">
                      ${totalPrice.toFixed(2)}
                    </span>
                  </div>
                  <Button
                    className="mt-4 w-full bg-primary text-primary-foreground hover:opacity-90"
                    size="lg"
                    onClick={() => navigate('checkout')}
                  >
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full border border-fh-input-border text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                    onClick={() => navigate('marketplace')}
                  >
                    Continue Shopping
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Order Summary - Mobile (sticky bottom) */}
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-fh-border bg-fh-surface p-4 lg:hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-fh-text-secondary">Total</p>
              <p className="text-xl font-bold text-fh-text">
                ${totalPrice.toFixed(2)}
              </p>
            </div>
            <Button
              className="bg-primary text-primary-foreground hover:opacity-90"
              size="lg"
              onClick={() => navigate('checkout')}
            >
              Checkout
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
        {/* Spacer for mobile sticky bottom */}
        <div className="h-20 lg:hidden" />
      </div>
    </div>
  )
}
