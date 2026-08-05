'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useToast } from '@/hooks/use-toast'
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Package,
  Info,
  Check,
  Scissors,
  Truck,
  ShieldCheck,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
}

export default function ProductDetailPage() {
  const { pageData, navigate, goBack } = useRouteStore()
  const slug = pageData?.slug
  const token = useAuthStore((s) => s.token)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const addItem = useCartStore((s) => s.addItem)
  const { toast } = useToast()

  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedColor, setSelectedColor] = useState('')
  const [adding, setAdding] = useState(false)
  const [imgErrors, setImgErrors] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setError('')
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.product) throw new Error(data.error || data.message || 'Failed to fetch')
        const p = data.product || data
        setProduct(p)
        if (p.colors?.length > 0) setSelectedColor(p.colors[0])
        if (p.moq) setQuantity(p.moq)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [slug])

  const handleAddToCart = async () => {
    if (!isAuthenticated || !token) {
      toast({ title: 'Please log in', description: 'You need to be logged in to add items to cart.' })
      navigate('auth')
      return
    }
    if (adding) return
    setAdding(true)
    try {
      await addItem(token, product.id, quantity)
      toast({ title: 'Added to cart', description: `${product.name} added to your cart.` })
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to add to cart.', variant: 'destructive' })
    } finally {
      setAdding(false)
    }
  }

  const handleImgError = (idx: number) => {
    setImgErrors((prev) => new Set(prev).add(idx))
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="aspect-square w-full bg-fh-elevated" />
            <div className="flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-20 bg-fh-elevated" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/3 bg-fh-elevated" />
            <Skeleton className="h-10 w-3/4 bg-fh-elevated" />
            <Skeleton className="h-6 w-1/4 bg-fh-elevated" />
            <Skeleton className="h-24 w-full bg-fh-elevated" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center bg-fh-surface border border-fh-border">
          <Info className="h-8 w-8 text-fh-status-error" />
        </div>
        <h2 className="text-lg font-semibold text-fh-text">Product not found</h2>
        <p className="mt-1 text-fh-text-secondary">The product you&apos;re looking for doesn&apos;t exist.</p>
        <Button
          variant="ghost"
          className="mt-4 border border-fh-input-border text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
          onClick={goBack}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />Go Back
        </Button>
      </div>
    )
  }

  const specs: Record<string, string> =
    typeof product.specifications === 'string'
      ? JSON.parse(product.specifications || '{}')
      : product.specifications || {}

  const images = product.images?.length > 0 ? product.images : []

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Back Button */}
        <motion.div {...fadeIn}>
          <Button
            variant="ghost"
            className="mb-6 -ml-2 border-0 text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
            onClick={goBack}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Image Gallery */}
          <motion.div {...fadeIn}>
            <div className="relative aspect-square overflow-hidden bg-fh-surface">
              {images.length > 0 && !imgErrors.has(selectedImage) ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                  onError={() => handleImgError(selectedImage)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-fh-surface">
                  <Scissors className="h-20 w-20 text-fh-text-tertiary" />
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto no-scrollbar">
                {images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`h-20 w-20 shrink-0 overflow-hidden border-2 transition-all ${selectedImage === idx
                        ? 'border-foreground'
                        : 'border-fh-input-border hover:border-foreground'
                      }`}
                  >
                    {!imgErrors.has(idx) ? (
                      <img
                        src={img}
                        alt={`${product.name} ${idx + 1}`}
                        className="h-full w-full object-cover"
                        onError={() => handleImgError(idx)}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-fh-elevated">
                        <Scissors className="h-6 w-6 text-fh-text-tertiary" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col"
          >
            <Badge className="mb-3 w-fit bg-fh-elevated text-fh-text-secondary border border-fh-input-border hover:bg-fh-elevated">
              {typeof product.category === 'object' ? product.category?.name : product.category}
            </Badge>
            <h1 className="text-2xl font-bold text-fh-text sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-fh-text">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-sm text-fh-text-secondary">per yard</span>
            </div>

            <Separator className="my-5 bg-fh-separator" />

            {/* Stock & MOQ */}
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-1.5">
                <Package className="h-4 w-4 text-fh-text-muted" />
                <span className="text-sm text-fh-text-secondary">
                  {product.stock > 0 ? (
                    <span className="text-fh-status-success font-medium">
                      {product.stock} yards in stock
                    </span>
                  ) : (
                    <span className="text-fh-status-error font-medium">Out of stock</span>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Info className="h-4 w-4 text-fh-text-muted" />
                <span className="text-sm text-fh-text-secondary">
                  Min. Order: <span className="font-medium text-fh-text">{product.moq} yards</span>
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="mt-5">
              <h3 className="mb-2 text-sm font-semibold text-fh-text">Description</h3>
              <p className="text-sm leading-relaxed text-fh-text-secondary">
                {product.description || 'No description available for this product.'}
              </p>
            </div>

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-2 text-sm font-semibold text-fh-text">Available Colors</h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color: string) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`flex items-center gap-1.5 border-2 px-3 py-1.5 text-xs font-medium transition-all ${selectedColor === color
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-fh-input-border bg-transparent text-fh-text-secondary hover:border-foreground'
                        }`}
                    >
                      <span
                        className="h-3.5 w-3.5 border border-fh-swatch-border"
                        style={{ backgroundColor: color }}
                      />
                      {color}
                      {selectedColor === color && (
                        <Check className="ml-0.5 h-3 w-3" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications */}
            {Object.keys(specs).length > 0 && (
              <div className="mt-5">
                <h3 className="mb-2 text-sm font-semibold text-fh-text">Specifications</h3>
                <Card className="bg-fh-surface border border-fh-border">
                  <CardContent className="p-0">
                    {Object.entries(specs).map(([key, value], idx) => (
                      <div
                        key={key}
                        className={`flex items-center justify-between px-4 py-2.5 text-sm ${idx % 2 === 0 ? 'bg-fh-elevated' : 'bg-transparent'
                          } ${idx !== Object.entries(specs).length - 1
                            ? 'border-b border-border'
                            : ''
                          }`}
                      >
                        <span className="text-fh-text-secondary capitalize">{key}</span>
                        <span className="font-medium text-fh-text">{value}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}

            <Separator className="my-5 bg-fh-separator" />

            {/* Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-fh-text-muted">Quantity (yds):</span>
                <div className="flex items-center gap-0 border border-fh-input-border">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                    onClick={() => setQuantity((q) => Math.max(product.moq, q - 1))}
                    disabled={quantity <= product.moq}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center text-sm font-medium text-fh-text">
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 9999, q + 1))}
                    disabled={quantity >= (product.stock || 9999)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  size="lg"
                  className="flex-1 bg-primary text-primary-foreground hover:opacity-90"
                  disabled={product.stock === 0 || adding}
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {adding ? 'Adding...' : 'Add to Cart'}
                </Button>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-fh-text-muted">
                <span className="flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5" /> Free shipping on orders $500+
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified supplier
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}