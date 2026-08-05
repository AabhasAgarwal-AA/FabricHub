'use client'
import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
  Plus,
  Pencil,
  Trash2,
  Package,
  ArrowLeft,
  Loader2,
  ImageOff,
  PlusCircle,
  X,
  Scissors,
} from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
}

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  categoryId: string
  categoryName: string
  images: string[]
  colors: string[]
  specifications: Record<string, string>
  stock: number
  moq: number
  isAvailable: boolean
  isFeatured: boolean
  createdAt: string
}

interface Category {
  id: string
  name: string
  slug: string
}

interface SpecEntry {
  key: string
  value: string
}

const emptyForm = {
  name: '',
  slug: '',
  description: '',
  price: '',
  categoryId: '',
  images: '',
  colors: '',
  stock: '',
  moq: '1',
  isAvailable: true,
  specifications: [] as SpecEntry[],
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function SupplierInventory() {
  const navigate = useRouteStore((s) => s.navigate)
  const { token } = useAuthStore()
  const { toast } = useToast()

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSlug, setEditingSlug] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const fetchData = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch(`/api/products?token=${token}&limit=100`),
        fetch('/api/categories'),
      ])
      const productsData = await productsRes.json()
      const categoriesData = await categoriesRes.json()
      setProducts(productsData.products ?? [])
      setCategories(categoriesData.categories ?? [])
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openNewDialog = () => {
    setEditingSlug(null)
    setForm({ ...emptyForm, specifications: [{ key: '', value: '' }] })
    setDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingSlug(product.slug)
    const specs = Object.entries(product.specifications || {}).map(
      ([key, value]) => ({ key, value })
    )
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      price: String(product.price),
      categoryId: product.categoryId,
      images: (product.images || []).join(', '),
      colors: (product.colors || []).join(', '),
      stock: String(product.stock),
      moq: String(product.moq),
      isAvailable: product.isAvailable !== false,
      specifications: specs.length > 0 ? specs : [{ key: '', value: '' }],
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!token || !form.name || !form.price || !form.categoryId) {
      toast({
        title: 'Validation Error',
        description: 'Name, price, and category are required.',
        variant: 'destructive',
      })
      return
    }

    const slug = editingSlug || generateSlug(form.name)
    const images = form.images
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const colors = form.colors
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const specifications: Record<string, string> = {}
    form.specifications.forEach((s) => {
      if (s.key.trim()) specifications[s.key.trim()] = s.value.trim()
    })

    setSaving(true)
    try {
      let res: Response
      if (editingSlug) {
        res = await fetch(`/api/products/${editingSlug}?token=${token}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            price: form.price,
            categoryId: form.categoryId,
            images,
            colors,
            specifications,
            stock: form.stock || '0',
            moq: form.moq || '1',
            isAvailable: form.isAvailable,
          }),
        })
      } else {
        res = await fetch(`/api/products?token=${token}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name,
            slug,
            description: form.description,
            price: form.price,
            categoryId: form.categoryId,
            images,
            colors,
            specifications,
            stock: form.stock || '0',
            moq: form.moq || '1',
          }),
        })
      }

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save product')

      toast({
        title: editingSlug ? 'Product Updated' : 'Product Created',
        description: `${form.name} has been ${editingSlug ? 'updated' : 'created'} successfully.`,
      })
      setDialogOpen(false)
      fetchData()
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

  const handleDelete = async (slug: string, name: string) => {
    if (!token || !confirm(`Delete "${name}"? This action cannot be undone.`)) return

    setDeleting(slug)
    try {
      const res = await fetch(`/api/products/${slug}?token=${token}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete')

      toast({
        title: 'Product Deleted',
        description: `${name} has been deleted.`,
      })
      fetchData()
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setDeleting(null)
    }
  }

  const updateSpec = (index: number, field: 'key' | 'value', val: string) => {
    setForm((prev) => {
      const specs = [...prev.specifications]
      specs[index] = { ...specs[index], [field]: val }
      return { ...prev, specifications: specs }
    })
  }

  const addSpec = () => {
    setForm((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { key: '', value: '' }],
    }))
  }

  const removeSpec = (index: number) => {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }))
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
                  Inventory
                </h1>
                <p className="mt-1 text-fh-text-secondary">
                  Manage your fabric products
                </p>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  className="bg-primary text-primary-foreground hover:opacity-90"
                  onClick={openNewDialog}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-fh-surface border-fh-border max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-fh-text">
                    {editingSlug ? 'Edit Product' : 'Add New Product'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  {/* Name */}
                  <div className="space-y-2">
                    <Label htmlFor="prod-name" className="text-fh-text-secondary">Product Name *</Label>
                    <Input
                      id="prod-name"
                      placeholder="e.g., Premium Cotton Poplin"
                      value={form.name}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                          slug: editingSlug
                            ? prev.slug
                            : generateSlug(e.target.value),
                        }))
                      }}
                    />
                  </div>

                  {/* Slug */}
                  <div className="space-y-2">
                    <Label htmlFor="prod-slug" className="text-fh-text-secondary">Slug</Label>
                    <Input
                      id="prod-slug"
                      placeholder="auto-generated-from-name"
                      value={form.slug}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, slug: e.target.value }))
                      }
                    />
                    <p className="text-xs text-fh-text-muted">
                      Auto-generated from name. Edit only if needed.
                    </p>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="prod-desc" className="text-fh-text-secondary">Description</Label>
                    <Textarea
                      id="prod-desc"
                      placeholder="Describe your fabric..."
                      rows={3}
                      value={form.description}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Price */}
                    <div className="space-y-2">
                      <Label htmlFor="prod-price" className="text-fh-text-secondary">Price per Yard ($) *</Label>
                      <Input
                        id="prod-price"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={form.price}
                        className="bg-fh-elevated border-fh-input-border text-fh-text"
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, price: e.target.value }))
                        }
                      />
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                      <Label className="text-fh-text-secondary">Category *</Label>
                      <Select
                        value={form.categoryId}
                        onValueChange={(val) =>
                          setForm((prev) => ({ ...prev, categoryId: val }))
                        }
                      >
                        <SelectTrigger className="bg-fh-elevated border-fh-input-border text-fh-text">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Stock */}
                    <div className="space-y-2">
                      <Label htmlFor="prod-stock" className="text-fh-text-secondary">Stock (yards)</Label>
                      <Input
                        id="prod-stock"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={form.stock}
                        className="bg-fh-elevated border-fh-input-border text-fh-text"
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, stock: e.target.value }))
                        }
                      />
                    </div>

                    {/* MOQ */}
                    <div className="space-y-2">
                      <Label htmlFor="prod-moq" className="text-fh-text-secondary">Min. Order Qty (yards)</Label>
                      <Input
                        id="prod-moq"
                        type="number"
                        min="1"
                        placeholder="1"
                        value={form.moq}
                        className="bg-fh-elevated border-fh-input-border text-fh-text"
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, moq: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  {/* Images */}
                  <div className="space-y-2">
                    <Label htmlFor="prod-images" className="text-fh-text-secondary">
                      Image URLs{' '}
                      <span className="font-normal text-fh-text-muted">
                        (comma-separated)
                      </span>
                    </Label>
                    <Input
                      id="prod-images"
                      placeholder="https://example.com/image1.jpg, https://..."
                      value={form.images}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, images: e.target.value }))
                      }
                    />
                  </div>

                  {/* Colors */}
                  <div className="space-y-2">
                    <Label htmlFor="prod-colors" className="text-fh-text-secondary">
                      Colors{' '}
                      <span className="font-normal text-fh-text-muted">
                        (comma-separated)
                      </span>
                    </Label>
                    <Input
                      id="prod-colors"
                      placeholder="Red, Blue, Green"
                      value={form.colors}
                      className="bg-fh-elevated border-fh-input-border text-fh-text"
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, colors: e.target.value }))
                      }
                    />
                  </div>

                  {/* Specifications */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-fh-text-secondary">Specifications</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                        onClick={addSpec}
                      >
                        <PlusCircle className="mr-1 h-3.5 w-3.5" />
                        Add
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {form.specifications.map((spec, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Input
                            placeholder="Key (e.g., Width)"
                            value={spec.key}
                            onChange={(e) =>
                              updateSpec(idx, 'key', e.target.value)
                            }
                            className="flex-1 bg-fh-elevated border-fh-input-border text-fh-text"
                          />
                          <Input
                            placeholder="Value (e.g., 58 inches)"
                            value={spec.value}
                            onChange={(e) =>
                              updateSpec(idx, 'value', e.target.value)
                            }
                            className="flex-1 bg-fh-elevated border-fh-input-border text-fh-text"
                          />
                          {form.specifications.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 shrink-0 text-fh-text-muted hover:text-fh-status-error hover:bg-fh-hover"
                              onClick={() => removeSpec(idx)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Available Switch */}
                  <div className="flex items-center justify-between border border-fh-input-border p-4">
                    <div>
                      <Label className="text-sm font-medium text-fh-text">
                        Available
                      </Label>
                      <p className="text-xs text-fh-text-muted">
                        Product will be visible to buyers
                      </p>
                    </div>
                    <Switch
                      checked={form.isAvailable}
                      onCheckedChange={(checked) =>
                        setForm((prev) => ({ ...prev, isAvailable: checked }))
                      }
                    />
                  </div>

                  <Separator className="bg-fh-separator" />

                  {/* Actions */}
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      className="border-fh-input-border text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                      onClick={() => setDialogOpen(false)}
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="bg-primary text-primary-foreground hover:opacity-90"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {editingSlug ? 'Update Product' : 'Create Product'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Product List */}
        <motion.div
          className="mt-8"
          variants={stagger}
          initial="initial"
          animate="animate"
        >
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Card key={i} className="bg-fh-surface border border-fh-border">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-16 w-16 bg-fh-elevated" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-48 bg-fh-elevated" />
                        <Skeleton className="h-3 w-32 bg-fh-elevated" />
                      </div>
                      <Skeleton className="h-8 w-24 bg-fh-elevated" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length === 0 ? (
            <motion.div variants={fadeIn}>
              <Card className="bg-fh-surface border border-fh-border">
                <CardContent className="flex flex-col items-center py-16">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center bg-fh-elevated">
                    <Package className="h-8 w-8 text-fh-text-muted" />
                  </div>
                  <h3 className="text-lg font-semibold text-fh-text">
                    No products yet
                  </h3>
                  <p className="mt-1 text-sm text-fh-text-secondary">
                    Add your first fabric product to get started.
                  </p>
                  <Button
                    className="mt-4 bg-primary text-primary-foreground hover:opacity-90"
                    onClick={openNewDialog}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <Card className="bg-fh-surface border border-fh-border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-fh-elevated hover:bg-fh-elevated border-b border-border">
                        <TableHead className="text-fh-text-secondary text-xs uppercase tracking-wide">Image</TableHead>
                        <TableHead className="text-fh-text-secondary text-xs uppercase tracking-wide">Name</TableHead>
                        <TableHead className="text-fh-text-secondary text-xs uppercase tracking-wide">Category</TableHead>
                        <TableHead className="text-fh-text-secondary text-xs uppercase tracking-wide text-right">Price</TableHead>
                        <TableHead className="text-fh-text-secondary text-xs uppercase tracking-wide text-right">Stock</TableHead>
                        <TableHead className="text-fh-text-secondary text-xs uppercase tracking-wide">Status</TableHead>
                        <TableHead className="text-fh-text-secondary text-xs uppercase tracking-wide text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map((product) => (
                        <TableRow
                          key={product.id}
                          className="border-b border-border hover:bg-fh-hover"
                        >
                          <TableCell>
                            <div className="h-12 w-12 overflow-hidden bg-fh-elevated">
                              {product.images?.[0] ? (
                                <img
                                  src={product.images[0]}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <Scissors className="h-5 w-5 text-fh-text-muted" />
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium text-fh-text line-clamp-1">
                                {product.name}
                              </p>
                              <p className="text-xs text-fh-text-muted line-clamp-1">
                                {product.slug}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-fh-text-secondary">
                            {product.categoryName || 'N/A'}
                          </TableCell>
                          <TableCell className="text-right font-medium text-fh-text">
                            {formatCurrency(product.price)}
                          </TableCell>
                          <TableCell
                            className={`text-right text-sm font-medium ${(product.stock ?? 0) < 50
                                ? 'text-fh-status-error'
                                : 'text-fh-text'
                              }`}
                          >
                            {product.stock ?? 0}
                          </TableCell>
                          <TableCell>
                            {product.isAvailable !== false ? (
                              <span className="text-xs font-medium text-fh-status-success">Available</span>
                            ) : (
                              <span className="text-xs font-medium text-fh-text-muted">Out of Stock</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-fh-text-muted hover:text-fh-text hover:bg-fh-hover"
                                onClick={() => openEditDialog(product)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-fh-text-muted hover:text-fh-status-error hover:bg-fh-hover"
                                disabled={deleting === product.slug}
                                onClick={() =>
                                  handleDelete(product.slug, product.name)
                                }
                              >
                                {deleting === product.slug ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </div>

              {/* Mobile Card List */}
              <div className="space-y-3 md:hidden">
                {products.map((product) => (
                  <motion.div key={product.id} variants={fadeIn}>
                    <Card className="bg-fh-surface border border-fh-border hover:border-fh-input-border transition-colors">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <div className="h-20 w-20 shrink-0 overflow-hidden bg-fh-elevated">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <ImageOff className="h-6 w-6 text-fh-text-muted" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="font-semibold text-fh-text line-clamp-1">
                                  {product.name}
                                </h3>
                                <p className="text-xs text-fh-text-muted mt-0.5">
                                  {product.categoryName || 'Uncategorized'}
                                </p>
                              </div>
                              {product.isAvailable !== false ? (
                                <span className="shrink-0 text-[10px] font-medium text-fh-status-success">Available</span>
                              ) : (
                                <span className="shrink-0 text-[10px] font-medium text-fh-text-muted">Out of Stock</span>
                              )}
                            </div>
                            <div className="mt-2 flex items-center gap-3">
                              <span className="text-sm font-bold text-fh-text">
                                {formatCurrency(product.price)}
                              </span>
                              <span className="text-xs text-fh-text-muted">
                                Stock: {product.stock ?? 0}
                              </span>
                              <span className="text-xs text-fh-text-muted">
                                MOQ: {product.moq ?? 1}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Separator className="my-3 bg-fh-separator" />
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs border-fh-input-border text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                            onClick={() => openEditDialog(product)}
                          >
                            <Pencil className="mr-1.5 h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs border-fh-status-error/30 text-fh-status-error hover:bg-fh-status-error/30"
                            disabled={deleting === product.slug}
                            onClick={() =>
                              handleDelete(product.slug, product.name)
                            }
                          >
                            {deleting === product.slug ? (
                              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                            )}
                            Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}
