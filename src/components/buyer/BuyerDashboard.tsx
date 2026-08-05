'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import {
  User,
  Package,
  Mail,
  Calendar,
  Scissors,
  ShoppingBag,
  ArrowRight,
  LogOut,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

const statusColors: Record<string, string> = {
  pending: 'bg-[#1a1a1a] text-[#888] border-[#333]',
  accepted: 'bg-[#1a1a1a] text-[#888] border-[#333]',
  preparing: 'bg-[#1a1a1a] text-[#888] border-[#333]',
  ready: 'bg-[#1a1a1a] text-[#888] border-[#333]',
  dispatched: 'bg-[#1a1a1a] text-[#888] border-[#333]',
  completed: 'bg-[#1a1a1a] text-[#888] border-[#333]',
}

export default function BuyerDashboard() {
  const navigate = useRouteStore((s) => s.navigate)
  const { user, token, logout } = useAuthStore()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchOrders = async (t: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/orders?token=${t}`)
      const data = await res.json()
      setOrders(data.orders ?? [])
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!token) return
    fetchOrders(token)
  }, [token])

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div {...fadeIn}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                My Dashboard
              </h1>
              <p className="mt-1 text-[#888]">
                Welcome back, {user?.name || 'Buyer'}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="border border-[#333] text-[#888] hover:text-white hover:bg-white/5"
              onClick={() => {
                logout()
                navigate('landing')
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </motion.div>

        <Tabs defaultValue="orders" className="mt-8">
          <TabsList className="w-full bg-transparent border-b border-[#222] p-0 sm:w-auto">
            <TabsTrigger
              value="profile"
              className="flex-1 border-b-2 border-transparent text-[#666] data-[state=active]:border-white data-[state=active]:text-white sm:flex-none"
            >
              <User className="mr-2 h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="flex-1 border-b-2 border-transparent text-[#666] data-[state=active]:border-white data-[state=active]:text-white sm:flex-none"
            >
              <Package className="mr-2 h-4 w-4" />
              Orders
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <motion.div {...fadeIn}>
              <Card className="bg-[#141414] border border-[#222]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <User className="h-5 w-5 text-[#888]" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center bg-[#1a1a1a] border border-[#333] text-white">
                      <span className="text-xl font-bold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'B'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {user?.name || 'N/A'}
                      </h3>
                      <p className="text-sm text-[#666] capitalize">
                        {user?.role || 'buyer'}
                      </p>
                    </div>
                  </div>
                  <Separator className="bg-[#222]" />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-[#666]" />
                      <div>
                        <p className="text-xs text-[#666]">Email</p>
                        <p className="text-sm font-medium text-white">
                          {user?.email || 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-[#666]" />
                      <div>
                        <p className="text-xs text-[#666]">Member Since</p>
                        <p className="text-sm font-medium text-white">
                          {user?.createdAt
                            ? formatDate(user.createdAt)
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button
                      className="bg-white text-black hover:bg-[#e0e0e0]"
                      onClick={() => navigate('marketplace')}
                    >
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      Browse Fabrics
                    </Button>
                    <Button
                      variant="ghost"
                      className="border border-[#333] text-[#888] hover:text-white hover:bg-white/5"
                      onClick={() => navigate('cart')}
                    >
                      View Cart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <motion.div {...fadeIn}>
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="bg-[#141414] border border-[#222]">
                      <CardContent className="p-6">
                        <Skeleton className="mb-3 h-5 w-1/3 bg-[#1a1a1a]" />
                        <Skeleton className="mb-2 h-4 w-1/4 bg-[#1a1a1a]" />
                        <Skeleton className="h-16 w-full bg-[#1a1a1a]" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <Card className="bg-[#141414] border border-[#222]">
                  <CardContent className="flex flex-col items-center py-12">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center bg-[#1a1a1a] border border-[#222]">
                      <Package className="h-8 w-8 text-[#444]" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">
                      No orders yet
                    </h3>
                    <p className="mt-1 text-[#888]">
                      Start shopping to see your orders here.
                    </p>
                    <Button
                      className="mt-4 bg-white text-black hover:bg-[#e0e0e0]"
                      onClick={() => navigate('marketplace')}
                    >
                      Browse Fabrics
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.id} className="bg-[#141414] border border-[#222]">
                      <CardContent className="p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-white">
                                {order.orderNumber || order.id}
                              </h3>
                              <Badge
                                variant="outline"
                                className={
                                  statusColors[order.status] ||
                                  'bg-[#1a1a1a] text-[#888] border-[#333]'
                                }
                              >
                                {order.status?.charAt(0).toUpperCase() +
                                  order.status?.slice(1)}
                              </Badge>
                            </div>
                            <p className="mt-1 text-sm text-[#666]">
                              {order.createdAt
                                ? formatDate(order.createdAt)
                                : 'N/A'}
                            </p>
                          </div>
                          <p className="text-lg font-bold text-white">
                            ${
                              typeof order.total === 'number'
                                ? order.total.toFixed(2)
                                : '0.00'
                            }
                          </p>
                        </div>

                        {order.items && order.items.length > 0 && (
                          <div className="mt-4">
                            <Separator className="mb-4 bg-[#222]" />
                            <div className="space-y-2">
                              {order.items.map(
                                (item: any, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center gap-3 text-sm"
                                  >
                                    <div className="h-8 w-8 shrink-0 overflow-hidden bg-[#1a1a1a]">
                                      {item.product?.images?.[0] ? (
                                        <img
                                          src={item.product.images[0]}
                                          alt={item.product.name}
                                          className="h-full w-full object-cover"
                                        />
                                      ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                          <Scissors className="h-3.5 w-3.5 text-[#444]" />
                                        </div>
                                      )}
                                    </div>
                                    <span className="min-w-0 flex-1 text-white line-clamp-1">
                                      {item.product?.name ||
                                        item.name ||
                                        'Item'}
                                    </span>
                                    <span className="shrink-0 text-[#666]">
                                      x{item.quantity}
                                    </span>
                                    <span className="shrink-0 font-medium text-white">
                                      $
                                      {(
                                        (item.product?.price || item.price ||
                                          0) * item.quantity
                                      ).toFixed(2)}
                                    </span>
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
