import { create } from 'zustand'

interface AuthState {
  user: any | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  isBuyer: boolean
  isSupplier: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, name: string, password: string, role: string) => Promise<void>
  fetchMe: () => Promise<void>
  logout: () => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  loading: false,
  isAuthenticated: false,
  isBuyer: false,
  isSupplier: false,

  login: async (email, password) => {
    set({ loading: true })
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login failed')
      localStorage.setItem('token', data.token)
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isBuyer: data.user.role === 'buyer',
        isSupplier: data.user.role === 'supplier',
        loading: false,
      })
    } catch (err) {
      set({ loading: false })
      throw err
    }
  },

  register: async (email, name, password, role) => {
    set({ loading: true })
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, password, role }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Registration failed')
      localStorage.setItem('token', data.token)
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isBuyer: data.user.role === 'buyer',
        isSupplier: data.user.role === 'supplier',
        loading: false,
      })
    } catch (err) {
      set({ loading: false })
      throw err
    }
  },

  fetchMe: async () => {
    const { token } = get()
    if (!token) return
    try {
      const res = await fetch(`/api/auth?token=${token}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Fetch failed')
      set({
        user: data.user,
        isAuthenticated: true,
        isBuyer: data.user.role === 'buyer',
        isSupplier: data.user.role === 'supplier',
        loading: false,
      })
    } catch {
      get().logout()
    }
  },

  logout: () => {
    const { token } = get()
    if (token) {
      fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout', token }),
      }).catch(() => {})
    }
    localStorage.removeItem('token')
    set({
      user: null, token: null,
      isAuthenticated: false, isBuyer: false, isSupplier: false,
    })
  },

  setLoading: (loading) => set({ loading }),
}))
