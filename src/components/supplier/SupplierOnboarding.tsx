'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import { useMarketplaceStore } from '@/stores/marketplaceStore'
import { useToast } from '@/hooks/use-toast'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
  Building2,
  Factory,
  Phone,
  MapPin,
  Clock,
  Layers,
  Shirt,
  Package,
  Scissors,
  Store,
  Truck,
  Palette,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -30 },
  transition: { duration: 0.3 },
}

const businessTypes = [
  { value: 'Manufacturer', label: 'Manufacturer', icon: Factory },
  { value: 'Wholesaler', label: 'Wholesaler / Distributor', icon: Truck },
  { value: 'Retailer', label: 'Retailer', icon: Store },
  { value: 'Designer', label: 'Designer / Brand', icon: Palette },
  { value: 'Trading Company', label: 'Trading Company', icon: Building2 },
  { value: 'Other', label: 'Other', icon: Building2 },
]

const fabricTypes = [
  'Cotton', 'Silk', 'Linen', 'Wool', 'Polyester', 'Rayon',
  'Nylon', 'Denim', 'Chiffon', 'Velvet', 'Satin', 'Canvas',
  'Twill', 'Jersey', 'Organza', 'Georgette', 'Crepe', 'Fleece',
]

const totalSteps = 7

interface OnboardingData {
  businessName: string
  businessType: string
  phone: string
  email: string
  website: string
  street: string
  city: string
  state: string
  zip: string
  country: string
  operatingHours: string
  productCategories: string[]
  fabricTypes: string[]
  minOrderQty: string
}

const emptyData: OnboardingData = {
  businessName: '',
  businessType: '',
  phone: '',
  email: '',
  website: '',
  street: '',
  city: '',
  state: '',
  zip: '',
  country: '',
  operatingHours: '',
  productCategories: [],
  fabricTypes: [],
  minOrderQty: '',
}

export default function SupplierOnboarding() {
  const navigate = useRouteStore((s) => s.navigate)
  const { token, user, fetchMe } = useAuthStore()
  const { categories, fetchCategories } = useMarketplaceStore()
  const { toast } = useToast()

  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [data, setData] = useState<OnboardingData>({
    ...emptyData,
    email: user?.email || '',
  })

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const update = (partial: Partial<OnboardingData>) =>
    setData((prev) => ({ ...prev, ...partial }))

  const toggleArrayItem = (
    field: 'productCategories' | 'fabricTypes',
    value: string,
  ) => {
    const arr = data[field]
    if (arr.includes(value)) {
      update({ [field]: arr.filter((v) => v !== value) })
    } else {
      update({ [field]: [...arr, value] })
    }
  }

  const canNext = () => {
    switch (step) {
      case 1: return !!data.businessName && !!data.businessType
      case 2: return !!data.phone
      case 3: return !!data.city
      case 4: return true
      case 5: return data.productCategories.length > 0
      case 6: return !!data.minOrderQty
      default: return true
    }
  }

  const handleSubmit = async () => {
    if (!token) return
    setSubmitting(true)
    try {
      const payload = {
        businessName: data.businessName,
        businessType: data.businessType,
        contactInfo: {
          phone: data.phone,
          email: data.email,
          website: data.website,
        },
        businessAddress: {
          street: data.street,
          city: data.city,
          state: data.state,
          zip: data.zip,
          country: data.country,
        },
        operatingHours: data.operatingHours,
        productCategories: data.productCategories,
        fabricTypes: data.fabricTypes,
        minOrderQty: data.minOrderQty,
        additionalInfo: {},
      }

      const res = await fetch(`/api/profile/supplier?token=${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Failed to save profile')

      useAuthStore.setState({
        user: { ...user, isOnboarded: true },
      })
      await fetchMe()
      toast({
        title: 'Welcome aboard!',
        description: 'Your supplier profile has been set up successfully.',
      })
      navigate('supplier-dashboard')
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleNext = () => {
    if (step === totalSteps - 1) {
      handleSubmit()
    } else {
      setStep((s) => s + 1)
    }
  }

  const handleBack = () => {
    if (step === 0) {
      navigate('landing')
    } else {
      setStep((s) => s - 1)
    }
  }

  const stepTitles = [
    'Welcome',
    'Business Details',
    'Contact Info',
    'Address',
    'Operating Hours',
    'Categories & Fabrics',
    'Order Quantity',
  ]

  const stepDescriptions: Record<number, string> = {
    0: "Let's set up your supplier profile.",
    1: 'Tell us about your fabric business.',
    2: 'How can buyers reach you?',
    3: 'Where is your business located?',
    4: 'When are you available for orders?',
    5: 'What do you specialize in?',
    6: 'What is your minimum order quantity?',
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-[#888]">
              Step {step + 1} of {totalSteps}
            </span>
            <span className="font-medium text-white">
              {stepTitles[step]}
            </span>
          </div>
          <div className="h-2 overflow-hidden bg-[#1a1a1a]">
            <motion.div
              className="h-full bg-white"
              initial={{ width: 0 }}
              animate={{
                width: `${((step + 1) / totalSteps) * 100}%`,
              }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* Step 0: Welcome */}
          {step === 0 && (
            <motion.div key="welcome" {...fadeIn}>
              <Card className="bg-[#141414] border-[#222]">
                <CardContent className="flex flex-col items-center py-10 text-center">
                  <div className="mb-6 flex h-20 w-20 items-center justify-center bg-[#1a1a1a]">
                    <Sparkles className="h-10 w-10 text-[#888]" />
                  </div>
                  <h2 className="text-2xl font-bold text-white sm:text-3xl">
                    Welcome, {user?.name || 'there'}!
                  </h2>
                  <p className="mt-3 max-w-md text-[#888]">
                    Let&apos;s set up your supplier profile so you can start listing
                    your fabrics and receiving orders. This only takes a couple of minutes.
                  </p>
                  <div className="mt-6 flex items-center gap-3 text-sm text-[#666]">
                    <Scissors className="h-4 w-4" />
                    <span>FabricHub Supplier Portal</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 1: Business Name & Type */}
          {step === 1 && (
            <motion.div key="biz" {...fadeIn}>
              <Card className="bg-[#141414] border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Building2 className="h-5 w-5 text-[#888]" />
                    Business Name & Type
                  </CardTitle>
                  <CardDescription className="text-[#666]">{stepDescriptions[1]}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="ob-businessName" className="text-[#888]">Business Name *</Label>
                    <Input
                      id="ob-businessName"
                      placeholder="e.g., Premium Textiles Ltd."
                      value={data.businessName}
                      className="bg-[#1a1a1a] border-[#333] text-white"
                      onChange={(e) => update({ businessName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#888]">Business Type *</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {businessTypes.map((bt) => {
                        const Icon = bt.icon
                        return (
                          <button
                            key={bt.value}
                            onClick={() => update({ businessType: bt.value })}
                            className={`flex items-center gap-3 border p-4 text-left transition-all ${
                              data.businessType === bt.value
                                ? 'border-white bg-white text-black'
                                : 'border-[#333] text-[#888] hover:border-[#555] hover:bg-white/5'
                            }`}
                          >
                            <Icon
                              className={`h-5 w-5 shrink-0 ${
                                data.businessType === bt.value
                                  ? 'text-black'
                                  : 'text-[#666]'
                              }`}
                            />
                            <span
                              className={`text-sm font-medium ${
                                data.businessType === bt.value
                                  ? 'text-black'
                                  : 'text-[#888]'
                              }`}
                            >
                              {bt.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Contact Information */}
          {step === 2 && (
            <motion.div key="contact" {...fadeIn}>
              <Card className="bg-[#141414] border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Phone className="h-5 w-5 text-[#888]" />
                    Contact Information
                  </CardTitle>
                  <CardDescription className="text-[#666]">{stepDescriptions[2]}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="ob-phone" className="text-[#888]">Phone Number *</Label>
                    <Input
                      id="ob-phone"
                      placeholder="+1 (555) 000-0000"
                      value={data.phone}
                      className="bg-[#1a1a1a] border-[#333] text-white"
                      onChange={(e) => update({ phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ob-email" className="text-[#888]">Email</Label>
                    <Input
                      id="ob-email"
                      type="email"
                      placeholder="contact@business.com"
                      value={data.email}
                      className="bg-[#1a1a1a] border-[#333] text-white"
                      onChange={(e) => update({ email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ob-website" className="text-[#888]">Website</Label>
                    <Input
                      id="ob-website"
                      placeholder="https://www.yourbusiness.com"
                      value={data.website}
                      className="bg-[#1a1a1a] border-[#333] text-white"
                      onChange={(e) => update({ website: e.target.value })}
                    />
                    <p className="text-xs text-[#666]">Optional</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Business Address */}
          {step === 3 && (
            <motion.div key="address" {...fadeIn}>
              <Card className="bg-[#141414] border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <MapPin className="h-5 w-5 text-[#888]" />
                    Business Address
                  </CardTitle>
                  <CardDescription className="text-[#666]">{stepDescriptions[3]}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="ob-street" className="text-[#888]">Street Address</Label>
                    <Input
                      id="ob-street"
                      placeholder="123 Fabric Avenue"
                      value={data.street}
                      className="bg-[#1a1a1a] border-[#333] text-white"
                      onChange={(e) => update({ street: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ob-city" className="text-[#888]">City *</Label>
                      <Input
                        id="ob-city"
                        placeholder="New York"
                        value={data.city}
                        className="bg-[#1a1a1a] border-[#333] text-white"
                        onChange={(e) => update({ city: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ob-state" className="text-[#888]">State / Province</Label>
                      <Input
                        id="ob-state"
                        placeholder="NY"
                        value={data.state}
                        className="bg-[#1a1a1a] border-[#333] text-white"
                        onChange={(e) => update({ state: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ob-zip" className="text-[#888]">ZIP / Postal Code</Label>
                      <Input
                        id="ob-zip"
                        placeholder="10001"
                        value={data.zip}
                        className="bg-[#1a1a1a] border-[#333] text-white"
                        onChange={(e) => update({ zip: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ob-country" className="text-[#888]">Country</Label>
                      <Input
                        id="ob-country"
                        placeholder="United States"
                        value={data.country}
                        className="bg-[#1a1a1a] border-[#333] text-white"
                        onChange={(e) => update({ country: e.target.value })}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-[#666]">
                    Only city is required. The rest helps buyers find you.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 4: Operating Hours */}
          {step === 4 && (
            <motion.div key="hours" {...fadeIn}>
              <Card className="bg-[#141414] border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Clock className="h-5 w-5 text-[#888]" />
                    Operating Hours
                  </CardTitle>
                  <CardDescription className="text-[#666]">{stepDescriptions[4]}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="ob-hours" className="text-[#888]">Business Hours</Label>
                    <Input
                      id="ob-hours"
                      placeholder="Mon-Fri 9:00 AM - 6:00 PM"
                      value={data.operatingHours}
                      className="bg-[#1a1a1a] border-[#333] text-white"
                      onChange={(e) => update({ operatingHours: e.target.value })}
                    />
                    <p className="text-xs text-[#666]">
                      Helps buyers know when to expect responses.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      'Mon-Fri 9AM-6PM',
                      'Mon-Sat 9AM-5PM',
                      '24/7 Operations',
                      'By Appointment',
                    ].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => update({ operatingHours: preset })}
                        className={`border px-3 py-3 text-center text-sm font-medium transition-all ${
                          data.operatingHours === preset
                            ? 'border-white bg-white text-black'
                            : 'border-[#333] text-[#888] hover:border-[#555] hover:bg-white/5'
                        }`}
                      >
                        {data.operatingHours === preset && (
                          <Check className="mb-1 mx-auto h-4 w-4" />
                        )}
                        {preset}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 5: Product Categories & Fabric Types */}
          {step === 5 && (
            <motion.div key="categories" {...fadeIn}>
              <Card className="bg-[#141414] border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Layers className="h-5 w-5 text-[#888]" />
                    Categories & Fabric Types
                  </CardTitle>
                  <CardDescription className="text-[#666]">{stepDescriptions[5]}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Product Categories */}
                  <div>
                    <Label className="mb-3 block text-[#888]">
                      Product Categories *{' '}
                      <span className="font-normal text-[#666]">
                        (select at least one)
                      </span>
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {categories.length > 0
                        ? categories.map((cat) => {
                            const selected = data.productCategories.includes(cat.slug)
                            return (
                              <button
                                key={cat.id}
                                onClick={() =>
                                  toggleArrayItem('productCategories', cat.slug)
                                }
                                className={`border px-4 py-2 text-sm font-medium transition-all ${
                                  selected
                                    ? 'border-white bg-white text-black'
                                    : 'border-[#333] text-[#888] hover:border-[#555] hover:bg-white/5'
                                }`}
                              >
                                {selected && (
                                  <Check className="mr-1.5 inline-block h-3.5 w-3.5" />
                                )}
                                {cat.name}
                              </button>
                            )
                          })
                        : Array.from({ length: 6 }).map((_, i) => {
                            const name = [
                              'Cotton', 'Silk', 'Linen', 'Wool', 'Synthetic', 'Blends',
                            ][i]
                            const selected = data.productCategories.includes(name)
                            return (
                              <button
                                key={name}
                                onClick={() =>
                                  toggleArrayItem('productCategories', name)
                                }
                                className={`border px-4 py-2 text-sm font-medium transition-all ${
                                  selected
                                    ? 'border-white bg-white text-black'
                                    : 'border-[#333] text-[#888] hover:border-[#555] hover:bg-white/5'
                                }`}
                              >
                                {selected && (
                                  <Check className="mr-1.5 inline-block h-3.5 w-3.5" />
                                )}
                                {name}
                              </button>
                            )
                          })}
                    </div>
                  </div>

                  {/* Fabric Types */}
                  <div>
                    <Label className="mb-3 block text-[#888]">
                      <Shirt className="mr-1.5 inline-block h-4 w-4 text-[#888]" />
                      Fabric Types{' '}
                      <span className="font-normal text-[#666]">(optional)</span>
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {fabricTypes.map((ft) => {
                        const selected = data.fabricTypes.includes(ft)
                        return (
                          <button
                            key={ft}
                            onClick={() =>
                              toggleArrayItem('fabricTypes', ft)
                            }
                            className={`border px-4 py-2 text-sm font-medium transition-all ${
                              selected
                                ? 'border-white bg-white text-black'
                                : 'border-[#333] text-[#888] hover:border-[#555] hover:bg-white/5'
                            }`}
                          >
                            {selected && (
                              <Check className="mr-1.5 inline-block h-3.5 w-3.5" />
                            )}
                            {ft}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 6: Minimum Order Quantity */}
          {step === 6 && (
            <motion.div key="moq" {...fadeIn}>
              <Card className="bg-[#141414] border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Package className="h-5 w-5 text-[#888]" />
                    Minimum Order Quantity
                  </CardTitle>
                  <CardDescription className="text-[#666]">{stepDescriptions[6]}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="ob-moq" className="text-[#888]">Min. Order Qty *</Label>
                    <Input
                      id="ob-moq"
                      placeholder="e.g., 50 yards or 100 meters"
                      value={data.minOrderQty}
                      className="bg-[#1a1a1a] border-[#333] text-white"
                      onChange={(e) => update({ minOrderQty: e.target.value })}
                    />
                    <p className="text-xs text-[#666]">
                      The smallest quantity a buyer can order from you.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: '10 yards', label: '10 yards' },
                      { value: '50 yards', label: '50 yards' },
                      { value: '100 yards', label: '100 yards' },
                      { value: '500 yards', label: '500+ yards' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => update({ minOrderQty: opt.value })}
                        className={`border px-4 py-4 text-center text-sm font-medium transition-all ${
                          data.minOrderQty === opt.value
                            ? 'border-white bg-white text-black'
                            : 'border-[#333] text-[#888] hover:border-[#555] hover:bg-white/5'
                        }`}
                      >
                        {data.minOrderQty === opt.value && (
                          <Check className="mb-1 mx-auto h-5 w-5" />
                        )}
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between">
          <Button variant="outline" className="border-[#333] text-[#888] hover:text-white hover:bg-white/5" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {step === 0 ? 'Skip' : 'Back'}
          </Button>
          <Button
            className="bg-white text-black hover:bg-[#e0e0e0]"
            disabled={step > 0 && !canNext()}
            onClick={handleNext}
          >
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {submitting
              ? 'Saving...'
              : step === totalSteps - 1
                ? 'Complete Setup'
                : 'Next'}
            {!submitting && step < totalSteps - 1 && (
              <ArrowRight className="ml-2 h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
