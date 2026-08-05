'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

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
  Shirt,
  Layers,
  Package,
  DollarSign,
  Handshake,
  Scissors,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -30 },
  transition: { duration: 0.3 },
}

interface OnboardingData {
  businessType: string
  industry: string
  preferredCategories: string[]
  preferredFabricTypes: string[]
  typicalOrderQuantity: string
  budgetRange: string
}

const businessTypes = [
  { value: 'manufacturer', label: 'Manufacturer', icon: Factory },
  { value: 'wholesaler', label: 'Wholesaler / Distributor', icon: Building2 },
  { value: 'retailer', label: 'Retailer / Boutique', icon: Shirt },
  { value: 'designer', label: 'Designer / Fashion Brand', icon: Sparkles },
  { value: 'tailor', label: 'Tailor / Custom Shop', icon: Scissors },
  { value: 'other', label: 'Other', icon: Building2 },
]

const industries = [
  'Fashion & Apparel',
  'Home Textiles',
  'Upholstery & Furniture',
  'Automotive',
  'Industrial',
  'Crafts & DIY',
  'Sports & Outdoor',
  'Medical & Healthcare',
  'Other',
]

const fabricTypes = [
  'Cotton',
  'Silk',
  'Linen',
  'Wool',
  'Polyester',
  'Rayon',
  'Nylon',
  'Denim',
  'Chiffon',
  'Velvet',
  'Satin',
  'Canvas',
  'Twill',
  'Jersey',
  'Organza',
]

const orderQuantities = [
  { value: '1-50', label: '1 - 50 yards' },
  { value: '50-200', label: '50 - 200 yards' },
  { value: '200-1000', label: '200 - 1,000 yards' },
  { value: '1000+', label: '1,000+ yards' },
]

const budgetRanges = [
  { value: '500', label: 'Under $500' },
  { value: '500-2000', label: '$500 - $2,000' },
  { value: '2000-10000', label: '$2,000 - $10,000' },
  { value: '10000+', label: '$10,000+' },
]

const totalSteps = 7

export default function BuyerOnboarding() {
  const navigate = useRouteStore((s) => s.navigate)
  const { token, user, fetchMe } = useAuthStore()
  const { categories, fetchCategories } = useMarketplaceStore()
  const { toast } = useToast()

  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [data, setData] = useState<OnboardingData>({
    businessType: '',
    industry: '',
    preferredCategories: [],
    preferredFabricTypes: [],
    typicalOrderQuantity: '',
    budgetRange: '',
  })

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const update = (partial: Partial<OnboardingData>) =>
    setData((prev) => ({ ...prev, ...partial }))

  const toggleItem = (field: 'preferredCategories' | 'preferredFabricTypes', value: string) => {
    const arr = data[field]
    if (arr.includes(value)) {
      update({ [field]: arr.filter((v) => v !== value) })
    } else {
      update({ [field]: [...arr, value] })
    }
  }

  const canNext = () => {
    switch (step) {
      case 1: return !!data.businessType
      case 2: return !!data.industry
      case 3: return data.preferredCategories.length > 0
      case 4: return data.preferredFabricTypes.length > 0
      case 5: return !!data.typicalOrderQuantity
      case 6: return !!data.budgetRange
      default: return true
    }
  }

  const handleSubmit = async () => {
    if (!token) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/profile/buyer?token=${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Failed to save profile')
      // Mark as onboarded locally
      useAuthStore.setState({
        user: { ...user, isOnboarded: true },
      })
      await fetchMe()
      toast({ title: 'Profile complete!', description: 'Your buyer profile has been set up.' })
      navigate('marketplace')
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
    'Business Type',
    'Industry',
    'Preferred Categories',
    'Fabric Types',
    'Order Quantity',
    'Budget Range',
  ]

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] px-4 py-8">
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-[#666]">
              Step {step + 1} of {totalSteps}
            </span>
            <span className="font-medium text-white">
              {stepTitles[step]}
            </span>
          </div>
          <div className="h-2 bg-[#1a1a1a]">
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
              <Card className="bg-[#141414] border border-[#222]">
                <CardContent className="flex flex-col items-center py-10 text-center">
                  <div className="mb-6 flex h-20 w-20 items-center justify-center bg-[#141414] border border-[#222]">
                    <Handshake className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white sm:text-3xl">
                    Welcome, {user?.name || 'there'}!
                  </h2>
                  <p className="mt-3 max-w-md text-[#888]">
                    Let&apos;s set up your buyer profile so we can personalize your fabric
                    sourcing experience.
                  </p>
                  <p className="mt-2 text-sm text-[#666]">
                    This only takes a minute.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 1: Business Type */}
          {step === 1 && (
            <motion.div key="biz-type" {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Building2 className="h-5 w-5 text-[#888]" />
                    What type of business do you run?
                  </CardTitle>
                  <CardDescription className="text-[#666]">
                    This helps us match you with the right suppliers.
                  </CardDescription>
                </CardHeader>
                <CardContent>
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
                              : 'border-[#333] text-[#888] hover:border-[#555]'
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
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Industry */}
          {step === 2 && (
            <motion.div key="industry" {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Factory className="h-5 w-5 text-[#888]" />
                    Which industry do you primarily serve?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {industries.map((ind) => (
                      <button
                        key={ind}
                        onClick={() => update({ industry: ind })}
                        className={`border px-4 py-3 text-left text-sm font-medium transition-all ${
                          data.industry === ind
                            ? 'border-white bg-white text-black'
                            : 'border-[#333] text-[#888] hover:border-[#555]'
                        }`}
                      >
                        {data.industry === ind && (
                          <Check className="mr-2 inline-block h-4 w-4" />
                        )}
                        {ind}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Preferred Categories */}
          {step === 3 && (
            <motion.div key="categories" {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Layers className="h-5 w-5 text-[#888]" />
                    Which categories interest you?
                  </CardTitle>
                  <CardDescription className="text-[#666]">
                    Select all that apply. We&apos;ll show relevant products first.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {categories.length > 0
                      ? categories.map((cat) => {
                          const selected = data.preferredCategories.includes(cat.slug)
                          return (
                            <button
                              key={cat.id}
                              onClick={() =>
                                toggleItem('preferredCategories', cat.slug)
                              }
                              className={`border px-4 py-2 text-sm font-medium transition-all ${
                                selected
                                  ? 'border-white bg-white text-black'
                                  : 'border-[#333] text-[#888] hover:border-[#555]'
                              }`}
                            >
                              {selected && <Check className="mr-1.5 inline-block h-3.5 w-3.5" />}
                              {cat.name}
                            </button>
                          )
                        })
                      : Array.from({ length: 6 }).map((_, i) => {
                          const name = [
                            'Cotton', 'Silk', 'Linen', 'Wool', 'Synthetic', 'Blends',
                          ][i]
                          const selected = data.preferredCategories.includes(name)
                          return (
                            <button
                              key={name}
                              onClick={() =>
                                toggleItem('preferredCategories', name)
                              }
                              className={`border px-4 py-2 text-sm font-medium transition-all ${
                                selected
                                  ? 'border-white bg-white text-black'
                                  : 'border-[#333] text-[#888] hover:border-[#555]'
                              }`}
                            >
                              {selected && <Check className="mr-1.5 inline-block h-3.5 w-3.5" />}
                              {name}
                            </button>
                          )
                        })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 4: Fabric Types */}
          {step === 4 && (
            <motion.div key="fabrics" {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Shirt className="h-5 w-5 text-[#888]" />
                    What fabric types do you work with?
                  </CardTitle>
                  <CardDescription className="text-[#666]">Select all that apply.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {fabricTypes.map((ft) => {
                      const selected = data.preferredFabricTypes.includes(ft)
                      return (
                        <button
                          key={ft}
                          onClick={() =>
                            toggleItem('preferredFabricTypes', ft)
                          }
                          className={`border px-4 py-2 text-sm font-medium transition-all ${
                            selected
                              ? 'border-white bg-white text-black'
                              : 'border-[#333] text-[#888] hover:border-[#555]'
                          }`}
                        >
                          {selected && <Check className="mr-1.5 inline-block h-3.5 w-3.5" />}
                          {ft}
                        </button>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 5: Typical Order Quantity */}
          {step === 5 && (
            <motion.div key="qty" {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Package className="h-5 w-5 text-[#888]" />
                    What&apos;s your typical order quantity?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {orderQuantities.map((oq) => (
                      <button
                        key={oq.value}
                        onClick={() =>
                          update({ typicalOrderQuantity: oq.value })
                        }
                        className={`border px-4 py-4 text-center text-sm font-medium transition-all ${
                          data.typicalOrderQuantity === oq.value
                            ? 'border-white bg-white text-black'
                            : 'border-[#333] text-[#888] hover:border-[#555]'
                        }`}
                      >
                        {data.typicalOrderQuantity === oq.value && (
                          <Check className="mb-1 mx-auto h-5 w-5" />
                        )}
                        {oq.label}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 6: Budget Range */}
          {step === 6 && (
            <motion.div key="budget" {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <DollarSign className="h-5 w-5 text-[#888]" />
                    What&apos;s your typical budget range per order?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {budgetRanges.map((br) => (
                      <button
                        key={br.value}
                        onClick={() => update({ budgetRange: br.value })}
                        className={`border px-4 py-4 text-center text-sm font-medium transition-all ${
                          data.budgetRange === br.value
                            ? 'border-white bg-white text-black'
                            : 'border-[#333] text-[#888] hover:border-[#555]'
                        }`}
                      >
                        {data.budgetRange === br.value && (
                          <Check className="mb-1 mx-auto h-5 w-5" />
                        )}
                        {br.label}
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
          <Button
            variant="ghost"
            className="border border-[#333] text-[#888] hover:text-white hover:bg-white/5"
            onClick={handleBack}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {step === 0 ? 'Skip' : 'Back'}
          </Button>
          <Button
            className="bg-white text-black hover:bg-[#e0e0e0]"
            disabled={step > 0 && !canNext()}
            onClick={handleNext}
          >
            {submitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : step === totalSteps - 1 ? null : null}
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
