import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const FRONTEND_CREDENTIALS = {
  username: 'Bananabank',
  password: 'banana@87%',
} as const

export interface User {
  id: string
  name: string
  email: string
  accountNumber: string
  balance: number
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  updateBalance: (amount: number) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        const normalizedUsername = username.trim()
        const normalizedPassword = password.trim()

        if (
          normalizedUsername === FRONTEND_CREDENTIALS.username &&
          normalizedPassword === FRONTEND_CREDENTIALS.password
        ) {
          const user: User = {
            id: '1',
            name: 'Bananabank',
            email: 'bananabank@bananabank.com',
            accountNumber: '12345-6',
            balance: 5000.0,
          }

          set({ user, isAuthenticated: true })
          return true
        }

        return false
      },

      logout: () => {
        set({ user: null, isAuthenticated: false })
      },

      updateBalance: (amount: number) => {
        const { user } = get()
        if (user) {
          set({
            user: {
              ...user,
              balance: user.balance + amount,
            },
          })
        }
      },
    }),
    {
      name: 'bananabank-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
