'use client'
import { useEffect } from 'react'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Button,
} from '@/components/ui/button'
import {
  Scissors,
  ShoppingCart,
  User,
  Menu,
  LogOut,
  LayoutDashboard,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import LandingPage from '@/components/buyer/LandingPage'
import MarketplacePage from '@/components/buyer/MarketplacePage'
import ProductDetailPage from '@/components/buyer/ProductDetailPage'
import CartPage from '@/components/buyer/CartPage'
import CheckoutPage from '@/components/buyer/CheckoutPage'
import BuyerDashboard from '@/components/buyer/BuyerDashboard'
import BuyerOnboarding from '@/components/buyer/BuyerOnboarding'
import AuthForms from '@/components/buyer/AuthForms'
import SupplierDashboard from '@/components/supplier/SupplierDashboard'
import SupplierInventory from '@/components/supplier/SupplierInventory'
import SupplierOrders from '@/components/supplier/SupplierOrders'
import SupplierProfile from '@/components/supplier/SupplierProfile'
import SupplierOnboarding from '@/components/supplier/SupplierOnboarding'
import AIChatAssistant from '@/components/shared/AIChatAssistant'
import ThemeToggle from '@/components/shared/ThemeToggle'

function Header() {
  const navigate = useRouteStore((s) => s.navigate)
  const currentPage = useRouteStore((s) => s.currentPage)
  const { isAuthenticated, isBuyer, isSupplier, user, logout, fetchMe } = useAuthStore()
  const { totalItems, fetchCart } = useCartStore()
  const token = useAuthStore((s) => s.token)

  useEffect(() => {
    if (token) {
      fetchMe()
      fetchCart(token)
    }
  }, [token, fetchMe, fetchCart])

  const supplierNavItems = [
    { label: 'Dashboard', page: 'supplier-dashboard' },
    { label: 'Inventory', page: 'supplier-inventory' },
    { label: 'Orders', page: 'supplier-orders' },
    { label: 'Profile', page: 'supplier-profile' },
  ]

  const showHeader = !['auth', 'buyer-onboarding', 'supplier-onboarding'].includes(currentPage)

  if (!showHeader) return null

  const navItems = isSupplier
    ? supplierNavItems
    : [{ label: 'Marketplace', page: 'marketplace' }]

  const handleLogout = () => {
    logout()
    navigate('landing')
  }

  const navContent = (
    <>
      {navItems.map((item) => (
        <Button
          key={item.page}
          variant="ghost"
          size="sm"
          className="text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
          onClick={() => navigate(item.page)}
        >
          {item.label}
        </Button>
      ))}
      <ThemeToggle />
      {isAuthenticated ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
            onClick={() =>
              navigate(
                isBuyer ? 'buyer-dashboard' : 'supplier-dashboard',
              )
            }
          >
            <LayoutDashboard className="mr-1.5 h-4 w-4" />
            Dashboard
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
            onClick={handleLogout}
          >
            <LogOut className="mr-1.5 h-4 w-4" />
            Sign Out
          </Button>
        </>
      ) : (
        <Button
          size="sm"
          className="bg-primary text-primary-foreground hover:bg-fh-hover-strong"
          onClick={() => navigate('auth')}
        >
          Sign In
        </Button>
      )}
    </>
  )

  return (
    <header
      className="sticky top-0 z-30 border-b border-border bg-fh-header backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={() => navigate('landing')}
          className="flex cursor-pointer items-center gap-2"
        >
          <div
            className="flex h-8 w-8 items-center justify-center bg-primary"
          >
            <Scissors
              className="h-4 w-4 text-primary-foreground"
            />
          </div>
          <span
            className="text-lg font-bold text-fh-text"
          >
            FabricHub
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">{navContent}</nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          {/* Cart Button */}
          <Button
            variant="ghost"
            size="icon"
            className="text-fh-text-secondary hover:text-fh-text"
            onClick={() => navigate('cart')}
          >
            <div className="relative">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center bg-fh-badge-bg text-fh-badge-text p-0 text-[10px]">
                  {totalItems > 99 ? '99+' : totalItems}
                </Badge>
              )}
            </div>
          </Button>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-fh-text-secondary hover:text-fh-text"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-fh-surface border-l border-fh-border">
              <div className="mt-8 flex flex-col gap-2">
                {isAuthenticated && user && (
                  <div className="mb-4 flex items-center gap-3 bg-fh-elevated p-3">
                    <div className="flex h-10 w-10 items-center justify-center bg-fh-subtle text-fh-text-secondary">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-fh-text">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-fh-text-tertiary capitalize">
                        {user.role}
                      </p>
                    </div>
                  </div>
                )}
                <Button
                  variant="ghost"
                  className="justify-start text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                  onClick={() => navigate('marketplace')}
                >
                  Marketplace
                </Button>
                <div className="flex justify-start px-3 py-2">
                  <ThemeToggle />
                </div>
                {isAuthenticated && (
                  <>
                    <Button
                      variant="ghost"
                      className="justify-start text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                      onClick={() =>
                        navigate(
                          isBuyer
                            ? 'buyer-dashboard'
                            : 'supplier-dashboard',
                        )
                      }
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Dashboard
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-start text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </>
                )}
                {!isAuthenticated && (
                  <Button
                    className="bg-primary text-primary-foreground hover:bg-fh-hover-strong"
                    onClick={() => navigate('auth')}
                  >
                    Sign In
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop Cart */}
        <div className="hidden md:flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-fh-text-secondary hover:text-fh-text"
            onClick={() => navigate('cart')}
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <Badge className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center bg-fh-badge-bg text-fh-badge-text p-0 text-[10px]">
                {totalItems > 99 ? '99+' : totalItems}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}

function PageRouter() {
  const currentPage = useRouteStore((s) => s.currentPage)

  const pages: Record<string, React.ComponentType> = {
    'landing': LandingPage,
    'marketplace': MarketplacePage,
    'product-detail': ProductDetailPage,
    'cart': CartPage,
    'checkout': CheckoutPage,
    'buyer-dashboard': BuyerDashboard,
    'buyer-onboarding': BuyerOnboarding,
    'auth': AuthForms,
    'supplier-dashboard': SupplierDashboard,
    'supplier-inventory': SupplierInventory,
    'supplier-orders': SupplierOrders,
    'supplier-profile': SupplierProfile,
    'supplier-onboarding': SupplierOnboarding,
  }

  const Component = pages[currentPage]

  if (!Component) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center bg-fh-elevated">
          <Scissors className="h-8 w-8 text-fh-text-secondary" />
        </div>
        <h2 className="text-xl font-semibold text-fh-text">Page Not Found</h2>
        <p className="mt-1 text-fh-text-tertiary">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Button
          className="mt-4 bg-primary text-primary-foreground hover:bg-fh-hover-strong"
          onClick={() => useRouteStore.getState().navigate('landing')}
        >
          Go Home
        </Button>
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentPage}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Component />
      </motion.div>
    </AnimatePresence>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <PageRouter />
      </main>
      <AIChatAssistant />
    </div>
  )
}
