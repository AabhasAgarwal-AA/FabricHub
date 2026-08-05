import { create } from 'zustand'

interface RouteState {
  currentPage: string
  navigationHistory: string[]
  pageData: any
  navigate: (page: string, data?: any) => void
  goBack: () => void
}

export const useRouteStore = create<RouteState>((set, get) => ({
  currentPage: 'landing',
  navigationHistory: ['landing'],
  pageData: null,

  navigate: (page, data) => {
    const { currentPage, navigationHistory } = get()
    set({
      currentPage: page,
      pageData: data ?? null,
      navigationHistory: [...navigationHistory, page],
    })
  },

  goBack: () => {
    const { navigationHistory } = get()
    if (navigationHistory.length <= 1) return
    const history = navigationHistory.slice(0, -1)
    set({
      currentPage: history[history.length - 1],
      navigationHistory: history,
      pageData: null,
    })
  },
}))
