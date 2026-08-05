'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useToast } from '@/hooks/use-toast'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Package,
  Scissors,
  Truck,
  MapPin,
  ClipboardCheck,
  PartyPopper,
  Loader2,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
  transition: { duration: 0.3 },
}

interface ShippingInfo {
  name: string
  address: string
  city: string
  state: string
  zip: string
  phone: string
}

export default function CheckoutPage() {
  const navigate = useRouteStore((s) => s.navigate)
  const goBack = useRouteStore((s) => s.goBack)
  const token = useAuthStore((s) => s.token)
  const { items, totalPrice, clearCart } = useCartStore()
  const { toast } = useToast()

  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set())

  const [shipping, setShipping] = useState<ShippingInfo>({
    name: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
  })

  const [errors, setErrors] = useState<Partial<ShippingInfo>>({})

  const validateShipping = () => {
    const e: Partial<ShippingInfo> = {}
    if (!shipping.name.trim()) e.name = 'Name is required'
    if (!shipping.address.trim()) e.address = 'Address is required'
    if (!shipping.city.trim()) e.city = 'City is required'
    if (!shipping.state.trim()) e.state = 'State is required'
    if (!shipping.zip.trim()) e.zip = 'ZIP code is required'
    if (!shipping.phone.trim()) e.phone = 'Phone is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => {
    if (step === 1 && !validateShipping()) return
    setStep((s) => s + 1)
  }

  const handleBack = () => {
    if (step === 1) {
      goBack()
    } else {
      setStep((s) => s - 1)
    }
  }

  const handleImgError = (id: string) => {
    setImgErrors((prev) => new Set(prev).add(id))
  }

  const handleSubmit = async () => {
    if (!token) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/orders?token=${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shippingInfo: shipping }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Order failed')
      setOrderNumber(data.order?.orderNumber || 'ORD-' + Date.now())
      clearCart()
      setStep(3)
    } catch (err: any) {
      toast({
        title: 'Order failed',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0 && step < 3) {
    navigate('cart')
    return null
  }

  const steps = [
    { num: 1, label: 'Shipping', icon: MapPin },
    { num: 2, label: 'Review', icon: ClipboardCheck },
    { num: 3, label: 'Confirmation', icon: PartyPopper },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-6 -ml-2 text-[#888] hover:text-white hover:bg-white/5"
          onClick={handleBack}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {/* Stepper */}
        <div className="mb-8 flex items-center justify-center">
          {steps.map((s, idx) => (
            <div key={s.num} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center transition-colors ${
                    step > s.num
                      ? 'text-white'
                      : step === s.num
                        ? 'bg-white text-black'
                        : 'text-[#666]'
                  } ${
                    step === s.num ? 'bg-white text-black' : step > s.num ? 'bg-transparent' : 'bg-transparent'
                  }`}
                >
                  {step > s.num ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <s.icon className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={`mt-1.5 text-xs font-medium ${
                    step >= s.num ? 'text-white' : 'text-[#666]'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`mx-3 h-px w-12 sm:w-20 border-t ${
                    step > s.num ? 'border-white' : 'border-[#333]'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Shipping */}
          {step === 1 && (
            <motion.div key="shipping" {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Truck className="h-5 w-5 text-[#888]" />
                    Shipping Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-[#aaa]">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      value={shipping.name}
                      onChange={(e) =>
                        setShipping((s) => ({ ...s, name: e.target.value }))
                      }
                      className={`bg-[#1a1a1a] border-[#333] text-white placeholder:text-[#666] ${errors.name ? 'border-red-400' : ''}`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-400">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="address" className="text-[#aaa]">Street Address</Label>
                    <Input
                      id="address"
                      placeholder="123 Fabric Lane"
                      value={shipping.address}
                      onChange={(e) =>
                        setShipping((s) => ({ ...s, address: e.target.value }))
                      }
                      className={`bg-[#1a1a1a] border-[#333] text-white placeholder:text-[#666] ${errors.address ? 'border-red-400' : ''}`}
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs text-red-400">{errors.address}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="city" className="text-[#aaa]">City</Label>
                      <Input
                        id="city"
                        placeholder="New York"
                        value={shipping.city}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, city: e.target.value }))
                        }
                        className={`bg-[#1a1a1a] border-[#333] text-white placeholder:text-[#666] ${errors.city ? 'border-red-400' : ''}`}
                      />
                      {errors.city && (
                        <p className="mt-1 text-xs text-red-400">{errors.city}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="state" className="text-[#aaa]">State</Label>
                      <Input
                        id="state"
                        placeholder="NY"
                        value={shipping.state}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, state: e.target.value }))
                        }
                        className={`bg-[#1a1a1a] border-[#333] text-white placeholder:text-[#666] ${errors.state ? 'border-red-400' : ''}`}
                      />
                      {errors.state && (
                        <p className="mt-1 text-xs text-red-400">
                          {errors.state}
                        </p>
                      )}
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <Label htmlFor="zip" className="text-[#aaa]">ZIP Code</Label>
                      <Input
                        id="zip"
                        placeholder="10001"
                        value={shipping.zip}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, zip: e.target.value }))
                        }
                        className={`bg-[#1a1a1a] border-[#333] text-white placeholder:text-[#666] ${errors.zip ? 'border-red-400' : ''}`}
                      />
                      {errors.zip && (
                        <p className="mt-1 text-xs text-red-400">{errors.zip}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-[#aaa]">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={shipping.phone}
                      onChange={(e) =>
                        setShipping((s) => ({ ...s, phone: e.target.value }))
                      }
                      className={`bg-[#1a1a1a] border-[#333] text-white placeholder:text-[#666] ${errors.phone ? 'border-red-400' : ''}`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
                    )}
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button
                      className="bg-white text-black hover:bg-[#e0e0e0]"
                      onClick={handleNext}
                    >
                      Review Order
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <motion.div key="review" {...fadeIn}>
              <div className="space-y-6">
                {/* Shipping Summary */}
                <Card className="bg-[#141414] border border-[#222]">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center justify-between text-base text-white">
                      <span className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#888]" />
                        Shipping Address
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#888] hover:text-white hover:bg-white/5"
                        onClick={() => setStep(1)}
                      >
                        Edit
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-[#888]">
                      {shipping.name}
                      <br />
                      {shipping.address}
                      <br />
                      {shipping.city}, {shipping.state} {shipping.zip}
                      <br />
                      {shipping.phone}
                    </p>
                  </CardContent>
                </Card>

                {/* Order Items */}
                <Card className="bg-[#141414] border border-[#222]">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base text-white">
                      <Package className="h-4 w-4 text-[#888]" />
                      Order Items ({items.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {items.map((item) => {
                      const p = item.product
                      return (
                        <div
                          key={item.id}
                          className="flex items-center gap-4"
                        >
                          <div className="h-14 w-14 shrink-0 overflow-hidden bg-[#1a1a1a]">
                            {!imgErrors.has(item.id) && p.images?.[0] ? (
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="h-full w-full object-cover"
                                onError={() => handleImgError(item.id)}
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#1a1a1a]">
                                <Scissors className="h-5 w-5 text-[#444]" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-white line-clamp-1">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#666]">
                              ${p.price.toFixed(2)} x {item.quantity} yds
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-semibold text-white">
                            ${(p.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>

                {/* Totals */}
                <Card className="bg-[#141414] border border-[#222]">
                  <CardContent className="space-y-2 pt-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#888]">Subtotal</span>
                      <span className="text-[#888]">${totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#888]">Shipping</span>
                      <span className="text-[#888]">Free</span>
                    </div>
                    <Separator className="bg-[#222]" />
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold text-white">Total</span>
                      <span className="text-xl font-bold text-white">
                        ${totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-between gap-4">
                  <Button
                    variant="ghost"
                    className="border border-[#333] text-[#888] hover:text-white hover:bg-white/5"
                    onClick={() => setStep(1)}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    className="bg-white text-black hover:bg-[#e0e0e0]"
                    disabled={submitting}
                    onClick={handleSubmit}
                  >
                    {submitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Place Order
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center py-12 text-center"
            >
              <div className="mb-6 flex h-20 w-20 items-center justify-center bg-[#141414] border border-[#222]">
                <PartyPopper className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Order Confirmed!
              </h2>
              <p className="mt-2 text-[#888]">
                Thank you for your order. We&apos;ll notify you when it ships.
              </p>
              <div className="mt-6 border border-[#222] bg-[#141414] px-6 py-3">
                <p className="text-sm text-[#888]">Order Number</p>
                <p className="text-xl font-bold text-white">
                  {orderNumber}
                </p>
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  variant="ghost"
                  className="border border-[#333] text-[#888] hover:text-white hover:bg-white/5"
                  onClick={() => navigate('buyer-dashboard')}
                >
                  View My Orders
                </Button>
                <Button
                  className="bg-white text-black hover:bg-[#e0e0e0]"
                  onClick={() => navigate('marketplace')}
                >
                  Continue Shopping
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
