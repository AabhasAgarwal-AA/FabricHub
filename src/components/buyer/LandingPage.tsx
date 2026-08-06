'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useRouteStore } from '@/stores/routeStore'
import { useMarketplaceStore } from '@/stores/marketplaceStore'
import { useAuthStore } from '@/stores/authStore'
import {
  ArrowRight,
  Search,
  Shield,
  Truck,
  Star,
  Scissors,
  Palette,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

export default function LandingPage() {
  const navigate = useRouteStore((s) => s.navigate)
  const { featuredProducts, categories, loading, fetchProducts, fetchCategories } =
    useMarketplaceStore()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [fetchProducts, fetchCategories])

  const handleImgError = (slug: string) => {
    setImgErrors((prev) => new Set(prev).add(slug))
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background">
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center"
          >
            <Badge className="mb-4 border-fh-input-border bg-fh-surface px-4 py-1.5 text-fh-text-secondary hover:bg-fh-elevated">
              <Scissors className="mr-1.5 h-3.5 w-3.5" />
              Premium Fabric Marketplace
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-fh-text sm:text-5xl lg:text-6xl">
              Discover Premium Fabrics
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-fh-text-secondary sm:text-xl">
              Your trusted marketplace for sourcing quality textiles from verified
              suppliers
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="rounded-none bg-primary px-8 text-primary-foreground hover:bg-fh-hover-strong"
                onClick={() => navigate('marketplace')}
              >
                Browse Fabrics
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              {!isAuthenticated && (
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-none border-fh-input-border bg-transparent px-8 text-fh-text hover:bg-fh-hover-strong hover:text-fh-text"
                  onClick={() => navigate('auth')}
                >
                  Get Started
                </Button>
              )}
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-16 grid grid-cols-2 gap-8 sm:grid-cols-4"
          >
            {[
              { icon: Shield, label: 'Verified Suppliers', value: '500+' },
              { icon: Palette, label: 'Fabric Types', value: '10,000+' },
              { icon: Truck, label: 'Orders Delivered', value: '50,000+' },
              { icon: Star, label: 'Happy Buyers', value: '15,000+' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="mx-auto mb-2 h-8 w-8 text-fh-text-secondary" />
                <div className="text-2xl font-bold text-fh-text">{stat.value}</div>
                <div className="text-sm text-fh-text-muted">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeIn}>
          <div className="mb-10 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-fh-text">Featured Fabrics</h2>
              <p className="mt-2 text-fh-text-secondary">
                Hand-picked premium selections from our top suppliers
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate('marketplace')}
              className="hidden rounded-none border-fh-input-border bg-transparent text-fh-text hover:bg-fh-hover-strong hover:text-fh-text sm:flex"
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="overflow-hidden border-fh-border bg-fh-surface">
                <Skeleton className="h-48 w-full bg-fh-elevated" />
                <CardContent className="p-4">
                  <Skeleton className="mb-2 h-5 w-3/4 bg-fh-elevated" />
                  <Skeleton className="mb-1 h-4 w-1/2 bg-fh-elevated" />
                  <Skeleton className="h-4 w-1/3 bg-fh-elevated" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {featuredProducts.slice(0, 4).map((product) => (
              <motion.div key={product.id} variants={fadeIn}>
                <Card
                  className="group cursor-pointer overflow-hidden border-fh-border bg-fh-surface transition-colors hover:border-fh-input-border"
                  onClick={() => navigate('product-detail', { slug: product.slug })}
                >
                  <div className="relative h-48 overflow-hidden bg-fh-elevated">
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
                    {product.featured && (
                      <Badge className="absolute left-2 top-2 rounded-none bg-primary text-primary-foreground hover:opacity-90">
                        <Star className="mr-1 h-3 w-3" />
                        Featured
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <Badge variant="secondary" className="mb-2 rounded-none border-fh-input-border bg-fh-elevated text-xs text-fh-text-secondary">
                      {/* {typeof product.category === 'object' ? product.category?.name : product.category} */}
                      {product.category}
                    </Badge>
                    <h3 className="font-semibold text-fh-text line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-lg font-bold text-fh-text">
                        ${product.price.toFixed(2)}
                      </span>
                      <span className="text-xs text-fh-text-muted">
                        MOQ: {product.moq} yds
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Button
            variant="outline"
            onClick={() => navigate('marketplace')}
            className="rounded-none border-fh-input-border bg-transparent text-fh-text hover:bg-fh-hover-strong hover:text-fh-text"
          >
            View All Fabrics
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeIn} className="text-center">
            <h2 className="text-3xl font-bold text-fh-text">
              Browse by Category
            </h2>
            <p className="mt-2 text-fh-text-secondary">
              Find exactly what you need for your next project
            </p>
          </motion.div>

          {categories.length > 0 && (
            <motion.div
              className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
            >
              {categories.map((cat) => (
                <motion.div key={cat.id} variants={fadeIn}>
                  <Card
                    className="group cursor-pointer border-fh-border bg-fh-surface transition-colors hover:border-fh-input-border"
                    onClick={() => {
                      useMarketplaceStore.getState().setCategory(cat.slug)
                      navigate('marketplace')
                    }}
                  >
                    <CardHeader className="p-6 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center bg-fh-elevated text-fh-text-secondary transition-colors group-hover:bg-fh-subtle group-hover:text-fh-text">
                        <Search className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-sm font-medium text-fh-text-secondary">
                        {cat.name}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="overflow-hidden border-fh-border bg-fh-surface"
        >
          <div className="px-6 py-12 sm:px-12 sm:py-16 text-center">
            <h2 className="text-3xl font-bold text-fh-text sm:text-4xl">
              Ready to Source Quality Fabrics?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-fh-text-secondary">
              Join thousands of buyers and suppliers on our trusted marketplace.
              Start sourcing or selling today.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="rounded-none bg-primary px-8 text-primary-foreground hover:bg-fh-hover-strong"
                onClick={() => navigate('auth', { defaultRole: 'buyer' })}
              >
                Register as Buyer
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-none border-fh-input-border bg-transparent px-8 text-fh-text hover:bg-fh-hover-strong hover:text-fh-text"
                onClick={() => navigate('auth', { defaultRole: 'supplier' })}
              >
                Register as Supplier
              </Button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
