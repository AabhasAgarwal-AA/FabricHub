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

function Header() {
  const navigate = useRouteStore((s) => s.navigate)
  const currentPage = useRouteStore((s) => s.currentPage)
  const { isAuthenticated, isBuyer, isSupplier, user, logout, fetchMe } = useAuthStore()
  const { totalItems, fetchCart } = useCartStore()
  const token = useAuthStore((s) => s.token)
  const isLanding = currentPage === 'landing'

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
          className="text-[#888] hover:text-white hover:bg-white/5"
          onClick={() => navigate(item.page)}
        >
          {item.label}
        </Button>
      ))}
      {isAuthenticated ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="text-[#888] hover:text-white hover:bg-white/5"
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
            className="text-[#888] hover:text-white hover:bg-white/5"
            onClick={handleLogout}
          >
            <LogOut className="mr-1.5 h-4 w-4" />
            Sign Out
          </Button>
        </>
      ) : (
        <Button
          size="sm"
          className="bg-white text-black hover:bg-[#e0e0e0]"
          onClick={() => navigate('auth')}
        >
          Sign In
        </Button>
      )}
    </>
  )

  return (
    <header
      className="sticky top-0 z-30 bg-[#0a0a0a]/90 border-b border-[#1a1a1a]"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={() => navigate('landing')}
          className="flex items-center gap-2"
        >
          <div
            className="flex h-8 w-8 items-center justify-center bg-white"
          >
            <Scissors
              className="h-4 w-4 text-black"
            />
          </div>
          <span
            className="text-lg font-bold text-white"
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
            className="text-[#888] hover:text-white"
            onClick={() => navigate('cart')}
          >
            <div className="relative">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center bg-white text-black p-0 text-[10px]">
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
                className="text-[#888] hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-[#111] border-l border-[#222]">
              <div className="mt-8 flex flex-col gap-2">
                {isAuthenticated && user && (
                  <div className="mb-4 flex items-center gap-3 bg-[#1a1a1a] p-3">
                    <div className="flex h-10 w-10 items-center justify-center bg-[#222] text-[#888]">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[#666] capitalize">
                        {user.role}
                      </p>
                    </div>
                  </div>
                )}
                <Button
                  variant="ghost"
                  className="justify-start"
                  onClick={() => navigate('marketplace')}
                >
                  Marketplace
                </Button>
                {isAuthenticated && (
                  <>
                    <Button
                      variant="ghost"
                      className="justify-start"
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
                      className="justify-start"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </>
                )}
                {!isAuthenticated && (
                  <Button
                    className="bg-white text-black hover:bg-[#e0e0e0]"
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
        <div className="hidden md:block">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-[#888] hover:text-white"
            onClick={() => navigate('cart')}
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <Badge className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center bg-white text-black p-0 text-[10px]">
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
        <div className="mb-4 flex h-16 w-16 items-center justify-center bg-[#1a1a1a]">
          <Scissors className="h-8 w-8 text-[#888]" />
        </div>
        <h2 className="text-xl font-semibold text-white">Page Not Found</h2>
        <p className="mt-1 text-[#666]">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Button
          className="mt-4 bg-white text-black hover:bg-[#e0e0e0]"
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
