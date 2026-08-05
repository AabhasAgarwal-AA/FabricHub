'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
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
  Package,
  Clock,
  Loader2,
  Scissors,
  Check,
} from 'lucide-react'
import { Label } from '@/components/ui/label'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
}

const statusColors: Record<string, string> = {
  pending: 'text-yellow-400',
  accepted: 'text-blue-400',
  preparing: 'text-orange-400',
  ready: 'text-purple-400',
  dispatched: 'text-cyan-400',
  completed: 'text-fh-status-success',
}

const statusDotColors: Record<string, string> = {
  pending: 'bg-yellow-400',
  accepted: 'bg-blue-400',
  preparing: 'bg-orange-400',
  ready: 'bg-purple-400',
  dispatched: 'bg-cyan-400',
  completed: 'bg-green-400',
}

const statusFlow = [
  'pending',
  'accepted',
  'preparing',
  'ready',
  'dispatched',
  'completed',
]

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready: 'Ready',
  dispatched: 'Dispatched',
  completed: 'Completed',
}

export default function SupplierOrders() {
  const navigate = useRouteStore((s) => s.navigate)
  const { token } = useAuthStore()
  const { toast } = useToast()

  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    if (!token) return
    fetchOrders(token)
  }, [token])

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

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    if (!token) return
    setUpdatingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}?token=${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update order')

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      )
      toast({
        title: 'Order Updated',
        description: `Status changed to ${statusLabels[newStatus]}.`,
      })
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setUpdatingId(null)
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

  const filteredOrders =
    filterStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === filterStatus)

  const statusCounts = statusFlow.reduce(
    (acc, s) => {
      acc[s] = orders.filter((o) => o.status === s).length
      return acc
    },
    {} as Record<string, number>
  )

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
                  Orders
                </h1>
                <p className="mt-1 text-fh-text-secondary">
                  Manage and track incoming orders
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Status Filter Tabs */}
        <motion.div {...fadeIn} transition={{ delay: 0.1 }} className="mt-6">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            <Button
              variant={filterStatus === 'all' ? 'default' : 'outline'}
              size="sm"
              className={`shrink-0 ${filterStatus === 'all'
                  ? 'bg-primary text-primary-foreground hover:opacity-90'
                  : 'border-fh-input-border text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover'
                }`}
              onClick={() => setFilterStatus('all')}
            >
              All
              <span className="ml-1.5 h-5 min-w-5 inline-flex items-center justify-center bg-fh-elevated px-1.5 text-[10px] text-fh-text-secondary">
                {orders.length}
              </span>
            </Button>
            {statusFlow.map((status) => (
              <Button
                key={status}
                variant={filterStatus === status ? 'default' : 'outline'}
                size="sm"
                className={`shrink-0 ${filterStatus === status
                    ? 'bg-primary text-primary-foreground hover:opacity-90'
                    : 'border-fh-input-border text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover'
                  }`}
                onClick={() => setFilterStatus(status)}
              >
                {statusLabels[status]}
                {statusCounts[status] > 0 && (
                  <span className="ml-1.5 h-5 min-w-5 inline-flex items-center justify-center bg-fh-elevated px-1.5 text-[10px] text-fh-text-secondary">
                    {statusCounts[status]}
                  </span>
                )}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Orders List */}
        <motion.div
          className="mt-6 space-y-4"
          variants={stagger}
          initial="initial"
          animate="animate"
        >
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="bg-fh-surface border border-fh-border">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 bg-fh-elevated" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-48 bg-fh-elevated" />
                      <Skeleton className="h-3 w-32 bg-fh-elevated" />
                    </div>
                    <Skeleton className="h-8 w-28 bg-fh-elevated" />
                  </div>
                  <div className="mt-4 space-y-2">
                    <Skeleton className="h-12 w-full bg-fh-elevated" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : filteredOrders.length === 0 ? (
            <motion.div variants={fadeIn}>
              <Card className="bg-fh-surface border border-fh-border">
                <CardContent className="flex flex-col items-center py-16">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center bg-fh-elevated">
                    <Clock className="h-8 w-8 text-fh-text-muted" />
                  </div>
                  <h3 className="text-lg font-semibold text-fh-text">
                    {filterStatus === 'all'
                      ? 'No orders yet'
                      : `No ${filterStatus} orders`}
                  </h3>
                  <p className="mt-1 text-sm text-fh-text-secondary">
                    {filterStatus === 'all'
                      ? 'Orders will appear here when buyers purchase your products.'
                      : `There are no orders with status "${statusLabels[filterStatus]}".`}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            filteredOrders.map((order) => {
              const isUpdating = updatingId === order.id
              return (
                <motion.div key={order.id} variants={fadeIn}>
                  <Card className="bg-fh-surface border border-fh-border hover:border-fh-input-border transition-colors overflow-hidden">
                    <CardContent className="p-0">
                      {/* Order Header */}
                      <div className="p-4 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-fh-elevated">
                              <Scissors className="h-5 w-5 text-fh-text-muted" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-fh-text">
                                {order.orderNumber ||
                                  `ORD-${order.id.slice(0, 8)}`}
                              </h3>
                              <p className="mt-0.5 text-sm text-fh-text-secondary">
                                <span className="mr-3">
                                  {order.user?.name || 'Unknown Buyer'}
                                </span>
                                <span>{formatDate(order.createdAt)}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
                            <span className={`text-xs font-medium ${statusColors[order.status] || 'text-fh-text-secondary'}`}>
                              <span
                                className={`mr-1.5 inline-block h-2 w-2 ${statusDotColors[order.status] || 'bg-[#666]'
                                  }`}
                              />
                              {order.status?.charAt(0).toUpperCase() +
                                order.status?.slice(1)}
                            </span>
                            <p className="text-lg font-bold text-fh-text">
                              {formatCurrency(order.totalAmount)}
                            </p>
                          </div>
                        </div>

                        {/* Status Progress */}
                        <div className="mt-4 hidden sm:block">
                          <div className="flex items-center gap-1">
                            {statusFlow.map((s, idx) => {
                              const isActive =
                                statusFlow.indexOf(order.status) >= idx
                              return (
                                <div key={s} className="flex items-center gap-1">
                                  <div
                                    className={`flex h-6 w-6 items-center justify-center text-xs transition-colors ${isActive
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-fh-elevated text-fh-text-muted'
                                      }`}
                                  >
                                    {isActive ? (
                                      <Check className="h-3.5 w-3.5" />
                                    ) : (
                                      idx + 1
                                    )}
                                  </div>
                                  {idx < statusFlow.length - 1 && (
                                    <div
                                      className={`h-0.5 w-6 sm:w-8 transition-colors ${statusFlow.indexOf(order.status) > idx
                                          ? 'bg-primary'
                                          : 'bg-fh-elevated'
                                        }`}
                                    />
                                  )}
                                </div>
                              )
                            })}
                          </div>
                          <div className="mt-1.5 flex justify-between text-[10px] text-fh-text-muted">
                            {statusFlow.map((s) => (
                              <span key={s}>{statusLabels[s]}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <Separator className="bg-fh-separator" />

                      {/* Items */}
                      <div className="bg-fh-surface px-4 py-3 sm:px-6 sm:py-4">
                        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-fh-text-secondary">
                          Items ({order.items?.length ?? 0})
                        </p>
                        <div className="space-y-2">
                          {(order.items || []).map(
                            (item: any, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 border border-fh-border p-2.5 bg-fh-surface"
                              >
                                <div className="h-10 w-10 shrink-0 overflow-hidden bg-fh-elevated">
                                  {item.product?.images?.[0] ? (
                                    <img
                                      src={item.product.images[0]}
                                      alt={item.productName || item.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center">
                                      <Package className="h-4 w-4 text-fh-text-muted" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-fh-text line-clamp-1">
                                    {item.productName || item.name || 'Product'}
                                  </p>
                                  <p className="text-xs text-fh-text-secondary">
                                    {formatCurrency(item.price)} × {item.quantity}
                                  </p>
                                </div>
                                <span className="shrink-0 text-sm font-semibold text-fh-text">
                                  {formatCurrency(item.price * item.quantity)}
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>

                      {/* Status Update */}
                      <div className="px-4 py-3 sm:px-6 sm:py-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <Label className="text-sm font-medium text-fh-text-secondary">
                            Update Status
                          </Label>
                          <Select
                            value={order.status}
                            onValueChange={(val) =>
                              handleStatusUpdate(order.id, val)
                            }
                            disabled={isUpdating}
                          >
                            <SelectTrigger className="w-full sm:w-48 bg-fh-elevated border-fh-input-border text-fh-text">
                              {isUpdating ? (
                                <span className="flex items-center gap-2">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Updating...
                                </span>
                              ) : (
                                <SelectValue />
                              )}
                            </SelectTrigger>
                            <SelectContent>
                              {statusFlow.map((s) => (
                                <SelectItem key={s} value={s}>
                                  <span className="flex items-center gap-2">
                                    <span
                                      className={`inline-block h-2 w-2 ${statusDotColors[s] || 'bg-[#666]'
                                        }`}
                                    />
                                    {statusLabels[s]}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })
          )}
        </motion.div>
      </div>
    </div>
  )
}
