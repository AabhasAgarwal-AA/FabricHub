import { create } from 'zustand'

interface CartItem {
  id: string
  productId: string
  quantity: number
  product: any
}

interface CartState {
  items: CartItem[]
  loading: boolean
  totalItems: number
  totalPrice: number
  fetchCart: (token: string) => Promise<void>
  addItem: (token: string, productId: string, quantity: number) => Promise<void>
  updateQuantity: (token: string, cartItemId: string, quantity: number) => Promise<void>
  removeItem: (token: string, cartItemId: string) => Promise<void>
  clearCart: () => void
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  loading: false,
  totalItems: 0,
  totalPrice: 0,

  fetchCart: async (token) => {
    set({ loading: true })
    try {
      const res = await fetch(`/api/cart?token=${token}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Fetch cart failed')
      const items: CartItem[] = data.items ?? []
      set({
        items,
        totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
        totalPrice: items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
        loading: false,
      })
    } catch {
      set({ loading: false })
    }
  },

  addItem: async (token, productId, quantity) => {
    set({ loading: true })
    try {
      const res = await fetch(`/api/cart?token=${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Add to cart failed')
      await get().fetchCart(token)
    } catch (err) {
      set({ loading: false })
      throw err
    }
  },

  updateQuantity: async (token, cartItemId, quantity) => {
    try {
      const res = await fetch(`/api/cart?token=${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartItemId, quantity }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Update cart failed')
      await get().fetchCart(token)
    } catch (err) {
      throw err
    }
  },

  removeItem: async (token, cartItemId) => {
    try {
      const res = await fetch(`/api/cart?token=${token}&cartItemId=${cartItemId}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Remove item failed')
      await get().fetchCart(token)
    } catch (err) {
      throw err
    }
  },

  clearCart: () => {
    set({ items: [], totalItems: 0, totalPrice: 0 })
  },
}))
