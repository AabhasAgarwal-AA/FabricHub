'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useRouteStore } from '@/stores/routeStore'
import { useAuthStore } from '@/stores/authStore'
import {
  Package,
  CheckCircle,
  Clock,
  AlertTriangle,
  PackageSearch,
  Plus,
  ArrowRight,
  Settings,
  LogOut,
  Scissors,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } },
}

const statusColors: Record<string, string> = {
  pending: 'text-yellow-400',
  accepted: 'text-blue-400',
  preparing: 'text-orange-400',
  ready: 'text-purple-400',
  dispatched: 'text-cyan-400',
  completed: 'text-green-400',
}

interface StatCard {
  label: string
  value: number
  icon: React.ElementType
  bgColor: string
  iconColor: string
}

export default function SupplierDashboard() {
  const navigate = useRouteStore((s) => s.navigate)
  const { user, token, logout } = useAuthStore()
  const [stats, setStats] = useState<StatCard[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    fetchData(token)
  }, [token])

  const fetchData = async (t: string) => {
    setLoading(true)
    try {
      const [productsRes, ordersRes] = await Promise.all([
        fetch(`/api/products?token=${t}&limit=100`),
        fetch(`/api/orders?token=${t}`),
      ])
      const productsData = await productsRes.json()
      const ordersData = await ordersRes.json()

      const products = productsData.products ?? []
      const allOrders = ordersData.orders ?? []
      const recentOrders = allOrders.slice(0, 5)

      const totalProducts = productsData.pagination?.total ?? products.length
      const activeProducts = products.filter((p: any) => p.isAvailable !== false).length
      const pendingOrders = allOrders.filter((o: any) => o.status === 'pending').length
      const lowStock = products.filter((p: any) => (p.stock ?? 0) < 50).length

      setStats([
        {
          label: 'Total Products',
          value: totalProducts,
          icon: Package,
          bgColor: 'bg-[#1a1a1a]',
          iconColor: 'text-[#888]',
        },
        {
          label: 'Active Products',
          value: activeProducts,
          icon: CheckCircle,
          bgColor: 'bg-[#1a1a1a]',
          iconColor: 'text-[#888]',
        },
        {
          label: 'Pending Orders',
          value: pendingOrders,
          icon: Clock,
          bgColor: 'bg-[#1a1a1a]',
          iconColor: 'text-[#888]',
        },
        {
          label: 'Low Stock Alerts',
          value: lowStock,
          icon: AlertTriangle,
          bgColor: 'bg-[#1a1a1a]',
          iconColor: 'text-[#888]',
        },
      ])
      setOrders(recentOrders)
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }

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

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div {...fadeIn}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                Supplier Dashboard
              </h1>
              <p className="mt-1 text-[#888]">
                Welcome back, {user?.name || 'Supplier'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-[#333] text-[#888] hover:text-white hover:bg-white/5"
                onClick={() => navigate('supplier-profile')}
              >
                <Settings className="mr-2 h-4 w-4" />
                Profile
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-[#333] text-[#888] hover:text-white hover:bg-white/5"
                onClick={() => {
                  logout()
                  navigate('landing')
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          {...fadeIn}
          transition={{ delay: 0.1 }}
          className="mt-6 flex flex-wrap gap-3"
        >
          <Button
            className="bg-white text-black hover:bg-[#e0e0e0]"
            onClick={() => navigate('supplier-inventory')}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
          <Button
            variant="outline"
            className="border-[#333] text-[#888] hover:text-white hover:bg-white/5"
            onClick={() => navigate('supplier-inventory')}
          >
            <PackageSearch className="mr-2 h-4 w-4" />
            Manage Inventory
          </Button>
          <Button
            variant="outline"
            className="border-[#333] text-[#888] hover:text-white hover:bg-white/5"
            onClick={() => navigate('supplier-orders')}
          >
            <Package className="mr-2 h-4 w-4" />
            View All Orders
          </Button>
        </motion.div>

        {/* Stat Cards */}
        <motion.div
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          variants={stagger}
          initial="initial"
          animate="animate"
        >
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="bg-[#141414] border border-[#222]">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 bg-[#1a1a1a]" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-24 bg-[#1a1a1a]" />
                        <Skeleton className="h-8 w-16 bg-[#1a1a1a]" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            : stats.map((stat) => {
                const Icon = stat.icon
                return (
                  <motion.div key={stat.label} variants={fadeIn}>
                    <Card className="bg-[#141414] border border-[#222]">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center ${stat.bgColor}`}
                          >
                            <Icon className={`h-6 w-6 ${stat.iconColor}`} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#888]">
                              {stat.label}
                            </p>
                            <p className="text-2xl font-bold text-white">
                              {stat.value.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
        </motion.div>

        {/* Recent Orders */}
        <motion.div {...fadeIn} transition={{ delay: 0.3 }} className="mt-8">
          <Card className="bg-[#141414] border border-[#222]">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="flex items-center gap-2 text-lg text-white">
                <Clock className="h-5 w-5 text-[#888]" />
                Recent Orders
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-[#888] hover:text-white hover:bg-white/5"
                onClick={() => navigate('supplier-orders')}
              >
                View All
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 bg-[#1a1a1a]" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-48 bg-[#1a1a1a]" />
                        <Skeleton className="h-3 w-32 bg-[#1a1a1a]" />
                      </div>
                      <Skeleton className="h-6 w-20 bg-[#1a1a1a]" />
                    </div>
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center py-10">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center bg-[#1a1a1a]">
                    <Package className="h-7 w-7 text-[#666]" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    No orders yet
                  </h3>
                  <p className="mt-1 text-xs text-[#666]">
                    Orders will appear here when buyers purchase your products.
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-b border-[#1a1a1a] hover:bg-transparent">
                          <TableHead className="text-[#888] text-xs uppercase tracking-wide">Order</TableHead>
                          <TableHead className="text-[#888] text-xs uppercase tracking-wide">Buyer</TableHead>
                          <TableHead className="text-[#888] text-xs uppercase tracking-wide">Date</TableHead>
                          <TableHead className="text-[#888] text-xs uppercase tracking-wide">Status</TableHead>
                          <TableHead className="text-[#888] text-xs uppercase tracking-wide text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order) => (
                          <TableRow
                            key={order.id}
                            className="cursor-pointer border-b border-[#1a1a1a] hover:bg-white/5"
                            onClick={() => navigate('supplier-orders')}
                          >
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center bg-[#1a1a1a]">
                                  <Scissors className="h-4 w-4 text-[#666]" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-white">
                                    {order.orderNumber || order.id.slice(0, 8)}
                                  </p>
                                  <p className="text-xs text-[#666]">
                                    {order.items?.length ?? 0} item(s)
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-[#888]">
                                {order.user?.name || 'N/A'}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm text-[#888]">
                              {formatDate(order.createdAt)}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`text-xs font-medium ${
                                  statusColors[order.status] || 'text-[#888]'
                                }`}
                              >
                                {order.status?.charAt(0).toUpperCase() +
                                  order.status?.slice(1)}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-semibold text-white">
                              {formatCurrency(order.totalAmount)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="space-y-3 md:hidden max-h-96 overflow-y-auto">
                    {orders.map((order) => (
                      <Card
                        key={order.id}
                        className="cursor-pointer bg-[#141414] border border-[#222] hover:border-[#333] transition-colors"
                        onClick={() => navigate('supplier-orders')}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center bg-[#1a1a1a]">
                                <Scissors className="h-5 w-5 text-[#666]" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-white">
                                  {order.orderNumber || order.id.slice(0, 8)}
                                </p>
                                <p className="text-xs text-[#666]">
                                  {order.user?.name || 'N/A'} · {formatDate(order.createdAt)}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`text-xs font-medium ${
                                statusColors[order.status] || 'text-[#888]'
                              }`}
                            >
                              {order.status?.charAt(0).toUpperCase() +
                                order.status?.slice(1)}
                            </span>
                          </div>
                          <Separator className="my-3 bg-[#222]" />
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-[#666]">
                              {order.items?.length ?? 0} item(s)
                            </span>
                            <span className="text-sm font-bold text-white">
                              {formatCurrency(order.totalAmount)}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
