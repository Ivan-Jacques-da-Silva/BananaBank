import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Transaction {
  id: string
  type: 'deposit' | 'withdrawal' | 'transfer' | 'pix'
  amount: number
  description: string
  date: string
  recipient?: string
  pixKey?: string
}

interface TransactionState {
  transactions: Transaction[]
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void
  getTransactions: () => Transaction[]
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => ({
      transactions: [
        {
          id: '1',
          type: 'deposit',
          amount: 1000.00,
          description: 'Depósito inicial',
          date: new Date(Date.now() - 86400000 * 3).toISOString()
        },
        {
          id: '2',
          type: 'pix',
          amount: -75.90,
          description: 'Pix enviado',
          pixKey: 'maria@pix',
          recipient: 'Maria Silva',
          date: new Date(Date.now() - 86400000 * 2).toISOString()
        },
        {
          id: '3',
          type: 'deposit',
          amount: 500.00,
          description: 'Depósito em dinheiro',
          date: new Date(Date.now() - 86400000).toISOString()
        }
      ],

      addTransaction: (transaction) => {
        const newTransaction: Transaction = {
          ...transaction,
          id: Date.now().toString(),
          date: new Date().toISOString()
        }
        
        set((state) => ({
          transactions: [newTransaction, ...state.transactions]
        }))
      },

      getTransactions: () => {
        return get().transactions.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        )
      }
    }),
    {
      name: 'bananabank-transactions'
    }
  )
)
