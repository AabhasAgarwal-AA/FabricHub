'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from '@/hooks/use-toast'
import {
  ArrowLeft,
  Loader2,
  Save,
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Layers,
  Shirt,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

const businessTypes = [
  'Manufacturer',
  'Wholesaler / Distributor',
  'Retailer',
  'Designer / Brand',
  'Trading Company',
  'Other',
]

const commonFabricTypes = [
  'Cotton', 'Silk', 'Linen', 'Wool', 'Polyester', 'Rayon',
  'Nylon', 'Denim', 'Chiffon', 'Velvet', 'Satin', 'Canvas',
  'Twill', 'Jersey', 'Organza', 'Georgette', 'Crepe', 'Fleece',
]

interface ProfileForm {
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
  productCategories: string
  fabricTypes: string
  minOrderQty: string
  additionalInfo: string
}

const emptyForm: ProfileForm = {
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
  productCategories: '',
  fabricTypes: '',
  minOrderQty: '',
  additionalInfo: '',
}

export default function SupplierProfile() {
  const navigate = useRouteStore((s) => s.navigate)
  const { token, user } = useAuthStore()
  const { toast } = useToast()

  const [form, setForm] = useState<ProfileForm>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!token) return
    fetchProfile(token)
  }, [token])

  const fetchProfile = async (t: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/profile/supplier?token=${t}`)
      if (res.status === 404) {
        setForm({ ...emptyForm, email: user?.email || '' })
        setLoading(false)
        return
      }
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to fetch profile')

      const p = data.profile
      const contact = p.contactInfo || {}
      const address = p.businessAddress || {}

      setForm({
        businessName: p.businessName || '',
        businessType: p.businessType || '',
        phone: contact.phone || '',
        email: contact.email || user?.email || '',
        website: contact.website || '',
        street: address.street || '',
        city: address.city || '',
        state: address.state || '',
        zip: address.zip || '',
        country: address.country || '',
        operatingHours: p.operatingHours || '',
        productCategories: Array.isArray(p.productCategories)
          ? p.productCategories.join(', ')
          : '',
        fabricTypes: Array.isArray(p.fabricTypes)
          ? p.fabricTypes.join(', ')
          : '',
        minOrderQty: p.minOrderQty || '',
        additionalInfo: typeof p.additionalInfo === 'object'
          ? p.additionalInfo.notes || ''
          : '',
      })
    } catch {
      setForm({ ...emptyForm, email: user?.email || '' })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!token) return
    setSaving(true)

    try {
      const payload = {
        businessName: form.businessName,
        businessType: form.businessType,
        contactInfo: {
          phone: form.phone,
          email: form.email,
          website: form.website,
        },
        businessAddress: {
          street: form.street,
          city: form.city,
          state: form.state,
          zip: form.zip,
          country: form.country,
        },
        operatingHours: form.operatingHours,
        productCategories: form.productCategories
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        fabricTypes: form.fabricTypes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        minOrderQty: form.minOrderQty,
        additionalInfo: {
          notes: form.additionalInfo,
        },
      }

      const res = await fetch(`/api/profile/supplier?token=${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save profile')

      toast({
        title: 'Profile Saved',
        description: 'Your supplier profile has been updated successfully.',
      })
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 bg-fh-elevated" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-48 bg-fh-elevated" />
              <Skeleton className="h-4 w-64 bg-fh-elevated" />
            </div>
          </div>
          <div className="mt-8 space-y-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="bg-fh-surface border border-fh-border">
                <CardContent className="space-y-4 p-6">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="space-y-2">
                      <Skeleton className="h-4 w-24 bg-fh-elevated" />
                      <Skeleton className="h-10 w-full bg-fh-elevated" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div {...fadeIn}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                onClick={() => navigate('supplier-dashboard')}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-fh-text sm:text-3xl">
                  Supplier Profile
                </h1>
                <p className="mt-1 text-fh-text-secondary">
                  Manage your business information
                </p>
              </div>
            </div>
            <Button
              className="bg-primary text-primary-foreground hover:opacity-90"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save Changes
            </Button>
          </div>
        </motion.div>

        <div className="mt-8 space-y-6">
          {/* Business Information */}
          <motion.div {...fadeIn} transition={{ delay: 0.1 }}>
            <Card className="bg-fh-surface border border-fh-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-fh-text">
                  <Building2 className="h-5 w-5 text-fh-text-secondary" />
                  Business Information
                </CardTitle>
                <CardDescription>
                  Basic details about your fabric business
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="businessName" className="text-fh-text-secondary">Business Name</Label>
                    <Input
                      id="businessName"
                      placeholder="e.g., Premium Textiles Ltd."
                      value={form.businessName}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('businessName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-fh-text-secondary">Business Type</Label>
                    <Select
                      value={form.businessType}
                      onValueChange={(val) => updateField('businessType', val)}
                    >
                      <SelectTrigger className="bg-fh-elevated border-fh-input-border text-fh-text">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {businessTypes.map((bt) => (
                          <SelectItem key={bt} value={bt}>
                            {bt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="operatingHours" className="text-fh-text-secondary">Operating Hours</Label>
                    <Input
                      id="operatingHours"
                      placeholder="e.g., Mon-Fri 9AM-6PM"
                      value={form.operatingHours}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('operatingHours', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Contact Information */}
          <motion.div {...fadeIn} transition={{ delay: 0.15 }}>
            <Card className="bg-fh-surface border border-fh-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-fh-text">
                  <Phone className="h-5 w-5 text-fh-text-secondary" />
                  Contact Information
                </CardTitle>
                <CardDescription>
                  How buyers and the platform can reach you
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-fh-text-secondary">
                      <Phone className="mr-1.5 inline-block h-3.5 w-3.5" />
                      Phone
                    </Label>
                    <Input
                      id="phone"
                      placeholder="+1 (555) 000-0000"
                      value={form.phone}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('phone', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-fh-text-secondary">
                      <Mail className="mr-1.5 inline-block h-3.5 w-3.5" />
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="contact@business.com"
                      value={form.email}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('email', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="website" className="text-fh-text-secondary">
                      <Globe className="mr-1.5 inline-block h-3.5 w-3.5" />
                      Website
                    </Label>
                    <Input
                      id="website"
                      placeholder="https://www.yourbusiness.com"
                      value={form.website}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('website', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Business Address */}
          <motion.div {...fadeIn} transition={{ delay: 0.2 }}>
            <Card className="bg-fh-surface border border-fh-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-fh-text">
                  <MapPin className="h-5 w-5 text-fh-text-secondary" />
                  Business Address
                </CardTitle>
                <CardDescription>
                  Your physical or mailing address
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="street" className="text-fh-text-secondary">Street Address</Label>
                  <Input
                    id="street"
                    placeholder="123 Fabric Avenue"
                    value={form.street}
                    className="bg-fh-elevated border-fh-input-border text-fh-text"
                    onChange={(e) => updateField('street', e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-fh-text-secondary">City</Label>
                    <Input
                      id="city"
                      placeholder="New York"
                      value={form.city}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('city', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state" className="text-fh-text-secondary">State / Province</Label>
                    <Input
                      id="state"
                      placeholder="NY"
                      value={form.state}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('state', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zip" className="text-fh-text-secondary">ZIP / Postal Code</Label>
                    <Input
                      id="zip"
                      placeholder="10001"
                      value={form.zip}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('zip', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country" className="text-fh-text-secondary">Country</Label>
                    <Input
                      id="country"
                      placeholder="United States"
                      value={form.country}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => updateField('country', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Product Details */}
          <motion.div {...fadeIn} transition={{ delay: 0.25 }}>
            <Card className="bg-fh-surface border border-fh-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-fh-text">
                  <Layers className="h-5 w-5 text-fh-text-secondary" />
                  Product Details
                </CardTitle>
                <CardDescription>
                  Categories and fabric types you supply
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productCategories" className="text-fh-text-secondary">
                    Product Categories{' '}
                    <span className="font-normal text-fh-text-muted">
                      (comma-separated)
                    </span>
                  </Label>
                  <Input
                    id="productCategories"
                    placeholder="Cotton, Silk, Linen, Wool"
                    value={form.productCategories}
                    className="bg-fh-elevated border-fh-input-border text-fh-text"
                    onChange={(e) =>
                      updateField('productCategories', e.target.value)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fabricTypes" className="text-fh-text-secondary">
                    Fabric Types{' '}
                    <span className="font-normal text-fh-text-muted">
                      (comma-separated)
                    </span>
                  </Label>
                  <Input
                    id="fabricTypes"
                    placeholder="Poplin, Twill, Satin, Jersey"
                    value={form.fabricTypes}
                    className="bg-fh-elevated border-fh-input-border text-fh-text"
                    onChange={(e) => updateField('fabricTypes', e.target.value)}
                  />
                  <p className="text-xs text-fh-text-muted">
                    Common types:{' '}
                    {commonFabricTypes.map((ft) => ft).join(', ')}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minOrderQty" className="text-fh-text-secondary">
                    Minimum Order Quantity
                  </Label>
                  <Input
                    id="minOrderQty"
                    placeholder="e.g., 50 yards"
                    value={form.minOrderQty}
                    className="bg-fh-elevated border-fh-input-border text-fh-text"
                    onChange={(e) => updateField('minOrderQty', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Additional Information */}
          <motion.div {...fadeIn} transition={{ delay: 0.3 }}>
            <Card className="bg-fh-surface border border-fh-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-fh-text">
                  <Shirt className="h-5 w-5 text-fh-text-secondary" />
                  Additional Information
                </CardTitle>
                <CardDescription>
                  Any extra details about your business or products
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Textarea
                    placeholder="Tell buyers about your business, specializations, certifications, lead times..."
                    rows={4}
                    value={form.additionalInfo}
                    className="bg-fh-elevated border-fh-input-border text-fh-text"
                    onChange={(e) =>
                      updateField('additionalInfo', e.target.value)
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Bottom Save */}
          <motion.div {...fadeIn} transition={{ delay: 0.35 }}>
            <div className="flex justify-end pb-8">
              <Button
                className="bg-primary text-primary-foreground hover:opacity-90"
                size="lg"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Profile
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
