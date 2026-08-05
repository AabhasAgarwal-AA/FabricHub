'use client'
import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useRouteStore } from '@/stores/routeStore'
import { useMarketplaceStore } from '@/stores/marketplaceStore'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useToast } from '@/hooks/use-toast'
import {
  Search,
  SlidersHorizontal,
  ShoppingCart,
  X,
  Scissors,
  PackageSearch,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.05 } },
}

export default function MarketplacePage() {
  const navigate = useRouteStore((s) => s.navigate)
  const {
    products,
    categories,
    loading,
    search,
    selectedCategory,
    sortBy,
    fetchProducts,
    fetchCategories,
    setSearch,
    setCategory,
    setSort,
    resetFilters,
  } = useMarketplaceStore()
  const token = useAuthStore((s) => s.token)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const addItem = useCartStore((s) => s.addItem)
  const cartLoading = useCartStore((s) => s.loading)
  const { toast } = useToast()
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set())
  const [addingId, setAddingId] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [fetchProducts, fetchCategories])

  const filteredAndSorted = useMemo(() => {
    let result = [...products]
    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price)
    if (sortBy === 'newest') result.sort((a, b) => (b.id > a.id ? 1 : -1))
    return result
  }, [products, sortBy])

  const handleAddToCart = async (product: (typeof products)[0]) => {
    if (!isAuthenticated || !token) {
      toast({ title: 'Please log in', description: 'You need to be logged in to add items to cart.' })
      navigate('auth')
      return
    }
    if (addingId === product.id) return
    setAddingId(product.id)
    try {
      await addItem(token, product.id, product.moq)
      toast({ title: 'Added to cart', description: `${product.name} added to your cart.` })
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to add to cart.', variant: 'destructive' })
    } finally {
      setAddingId(null)
    }
  }

  const handleImgError = (slug: string) => {
    setImgErrors((prev) => new Set(prev).add(slug))
  }

  const getCatName = (c: any) => typeof c === 'object' ? c?.name : c

  return (
    <div className="min-h-screen bg-background">
      {/* Header Bar */}
      <div className="sticky top-0 z-10 border-b border-border bg-fh-surface">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fh-text-muted" />
              <Input
                placeholder="Search fabrics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 border-border bg-input text-fh-text placeholder:text-fh-text-muted"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-fh-text-muted hover:text-fh-text"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Select value={sortBy} onValueChange={setSort}>
                <SelectTrigger className="w-[180px] border-fh-input-border bg-card text-fh-text">
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="border-fh-input-border bg-card text-fh-text">
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="newest">Newest First</SelectItem>
                </SelectContent>
              </Select>
              {(search || selectedCategory || sortBy) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="text-fh-text-secondary hover:text-fh-text hover:bg-transparent"
                >
                  Clear All
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="border-b border-border bg-fh-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex gap-2 overflow-x-auto py-3">
            <Button
              size="sm"
              variant={!selectedCategory ? 'default' : 'outline'}
              className={
                !selectedCategory
                  ? 'shrink-0 bg-primary text-primary-foreground hover:opacity-90'
                  : 'shrink-0 border border-fh-input-border bg-transparent text-fh-text-secondary hover:bg-fh-hover-strong'
              }
              onClick={() => setCategory('')}
            >
              All
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                variant={selectedCategory === cat.slug ? 'default' : 'outline'}
                className={
                  selectedCategory === cat.slug
                    ? 'shrink-0 bg-primary text-primary-foreground hover:opacity-90'
                    : 'shrink-0 border border-fh-input-border bg-transparent text-fh-text-secondary hover:bg-fh-hover-strong'
                }
                onClick={() => setCategory(selectedCategory === cat.slug ? '' : cat.slug)}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden border border-border bg-card">
                <Skeleton className="h-56 w-full bg-fh-elevated" />
                <CardContent className="p-4">
                  <Skeleton className="mb-2 h-4 w-1/3 bg-fh-elevated" />
                  <Skeleton className="mb-2 h-6 w-3/4 bg-fh-elevated" />
                  <Skeleton className="mb-1 h-4 w-1/2 bg-fh-elevated" />
                  <Skeleton className="h-10 w-full bg-fh-elevated" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="mb-4 flex h-20 w-20 items-center justify-center bg-fh-elevated">
              <PackageSearch className="h-10 w-10 text-fh-text-tertiary" />
            </div>
            <h3 className="text-lg font-semibold text-fh-text">No fabrics found</h3>
            <p className="mt-1 text-fh-text-muted">Try adjusting your search or filters</p>
            <Button
              variant="outline"
              className="mt-4 border-fh-input-border bg-primary text-primary-foreground hover:opacity-90"
              onClick={resetFilters}
            >
              Clear Filters
            </Button>
          </motion.div>
        ) : (
          <>
            <p className="mb-4 text-sm text-fh-text-secondary">
              Showing {filteredAndSorted.length} fabric{filteredAndSorted.length !== 1 ? 's' : ''}
            </p>
            <motion.div
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {filteredAndSorted.map((product) => (
                <motion.div key={product.id} variants={fadeIn}>
                  <Card className="group flex h-full flex-col overflow-hidden border border-border bg-card transition-colors">
                    <div
                      className="relative h-56 cursor-pointer overflow-hidden bg-fh-elevated"
                      onClick={() => navigate('product-detail', { slug: product.slug })}
                    >
                      {!imgErrors.has(product.slug) && product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={() => handleImgError(product.slug)}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-fh-elevated">
                          <Scissors className="h-12 w-12 text-fh-text-tertiary" />
                        </div>
                      )}
                      {product.stock > 0 && product.stock <= 20 && (
                        <Badge
                          className="absolute left-2 top-2 border-none bg-fh-status-error/20 text-fh-status-error"
                        >
                          Low Stock
                        </Badge>
                      )}
                      {product.stock === 0 && (
                        <Badge
                          className="absolute left-2 top-2 border-none bg-fh-elevated text-fh-text-muted"
                        >
                          Out of Stock
                        </Badge>
                      )}
                    </div>
                    <CardContent className="flex flex-1 flex-col p-4">
                      <Badge
                        variant="secondary"
                        className="mb-2 w-fit border border-fh-border bg-fh-elevated text-fh-text-secondary text-xs"
                      >
                        {getCatName(product.category)}
                      </Badge>
                      <h3
                        className="line-clamp-1 cursor-pointer font-semibold text-fh-text hover:text-fh-text-secondary"
                        onClick={() => navigate('product-detail', { slug: product.slug })}
                      >
                        {product.name}
                      </h3>
                      <div className="mt-auto pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-fh-text">
                            ${product.price.toFixed(2)}
                            <span className="ml-1 text-xs font-normal text-fh-text-muted">
                              /yd
                            </span>
                          </span>
                          <span className="text-xs text-fh-text-muted">
                            MOQ: {product.moq} yds
                          </span>
                        </div>
                        <Button
                          size="sm"
                          className="mt-3 w-full bg-primary text-primary-foreground hover:opacity-90"
                          disabled={product.stock === 0 || addingId === product.id}
                          onClick={() => handleAddToCart(product)}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          {addingId === product.id
                            ? 'Adding...'
                            : product.stock === 0
                              ? 'Out of Stock'
                              : 'Add to Cart'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </div>
    </div>
  )
}
