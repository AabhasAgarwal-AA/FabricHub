import { create } from 'zustand'

interface UIState {
  isMobileMenuOpen: boolean
  isChatOpen: boolean
  toggleMobileMenu: () => void
  toggleChat: () => void
  openChat: () => void
  closeChat: () => void
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  isChatOpen: false,

  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  toggleChat: () =>
    set((state) => ({ isChatOpen: !state.isChatOpen })),

  openChat: () => set({ isChatOpen: true }),

  closeChat: () => set({ isChatOpen: false }),
}))
