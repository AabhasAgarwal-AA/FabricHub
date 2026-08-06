import { create } from 'zustand'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  images: string[]
  category: string
  featured?: boolean
  stock: number
  moq: number
  colors: string[]
}

interface Category {
  id: string
  name: string
  slug: string
}

interface MarketplaceState {
  products: Product[]
  categories: Category[]
  featuredProducts: Product[]
  loading: boolean
  search: string
  selectedCategory: string
  sortBy: string
  priceRange: [number, number]
  page: number
  fetchProducts: () => Promise<void>
  fetchCategories: () => Promise<void>
  setSearch: (s: string) => void
  setCategory: (c: string) => void
  setSort: (s: string) => void
  setPage: (p: number) => void
  setPriceRange: (range: [number, number]) => void
  resetFilters: () => void
}

export const useMarketplaceStore = create<MarketplaceState>((set, get) => ({
  products: [],
  categories: [],
  featuredProducts: [],
  loading: false,
  search: '',
  selectedCategory: '',
  sortBy: '',
  priceRange: [0, 0],
  page: 1,

  fetchProducts: async () => {
    set({ loading: true })
    try {
      const { search, selectedCategory, sortBy, priceRange, page } = get()
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (selectedCategory) params.set('category', selectedCategory)
      if (sortBy) params.set('sort', sortBy)
      if (priceRange[0] > 0) params.set('minPrice', String(priceRange[0]))
      if (priceRange[1] > 0) params.set('maxPrice', String(priceRange[1]))
      if (page > 1) params.set('page', String(page))

      const res = await fetch(`/api/products?${params.toString()}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Fetch products failed')
      const raw = data.products ?? []
      const products: Product[] = raw.map((p: Record<string, unknown>) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        images: p.images,
        category: p.categoryName || p.category,
        featured: p.isFeatured ?? p.featured,
        stock: p.stock,
        moq: p.moq,
        colors: p.colors,
      }))
      set({
        products,
        featuredProducts: products.filter((p) => p.featured),
        loading: false,
      })
    } catch (err) {
      set({ loading: false })
    }
  },

  fetchCategories: async () => {
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Fetch categories failed')
      set({ categories: data.categories ?? [] })
    } catch (err) {
      // silently fail
    }
  },

  setSearch: (s) => { set({ search: s, page: 1 }); get().fetchProducts() },
  setCategory: (c) => { set({ selectedCategory: c, page: 1 }); get().fetchProducts() },
  setSort: (s) => { set({ sortBy: s }); get().fetchProducts() },
  setPage: (p) => { set({ page: p }); get().fetchProducts() },
  setPriceRange: (range) => { set({ priceRange: range }); get().fetchProducts() },

  resetFilters: () => {
    set({
      search: '',
      selectedCategory: '',
      sortBy: '',
      priceRange: [0, 0],
      page: 1,
    })
    get().fetchProducts()
  },
}))
