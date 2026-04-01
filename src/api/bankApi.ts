import axios, { type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore, type User } from '@/stores/authStore'
import { useTransactionStore, type Transaction } from '@/stores/transactionStore'

type ApiError = {
  message: string
}

type TransferPayload = {
  recipient: string
  accountNumber: string
  amount: number
  description: string
}

type TransferResult = {
  user: User
  transaction: Transaction
}

type PixPayload = {
  pixKey: string
  recipient?: string
  amount: number
  description: string
}

type PixResult = {
  user: User
  transaction: Transaction
}

const ok = <T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> => ({
  data,
  status,
  statusText: 'OK',
  headers: {},
  config,
})

const fail = (config: InternalAxiosRequestConfig, status: number, message: string): AxiosResponse<ApiError> => ({
  data: { message },
  status,
  statusText: status === 400 ? 'Bad Request' : status === 401 ? 'Unauthorized' : 'Error',
  headers: {},
  config,
})

const parseBody = (data: unknown) => {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return null
    }
  }
  return data
}

const mockAdapter: AxiosAdapter = async (config) => {
  const method = (config.method || 'get').toLowerCase()
  const url = (config.url || '').replace(/^\//, '')

  if (method === 'get' && url === 'me') {
    const user = useAuthStore.getState().user
    if (!user) return fail(config, 401, 'Não autenticado')
    return ok(config, user)
  }

  if (method === 'get' && url === 'transactions') {
    const transactions = useTransactionStore.getState().getTransactions()
    return ok(config, transactions)
  }

  if (method === 'post' && url === 'transfer') {
    const user = useAuthStore.getState().user
    if (!user) return fail(config, 401, 'Não autenticado')

    const body = parseBody(config.data) as Partial<TransferPayload> | null
    if (!body) return fail(config, 400, 'Payload inválido')

    const amount = Number(body.amount)
    if (!Number.isFinite(amount) || amount <= 0) return fail(config, 400, 'Valor inválido')
    if (amount > 10000) return fail(config, 400, 'Valor máximo de R$ 10.000,00')
    if (!body.recipient || body.recipient.trim().length < 3) return fail(config, 400, 'Destinatário inválido')
    if (!body.description || body.description.trim().length < 5) return fail(config, 400, 'Descrição inválida')
    if (user.balance < amount) return fail(config, 400, 'Saldo insuficiente')

    const prev = useAuthStore.getState().user
    useAuthStore.getState().updateBalance(-amount)
    useTransactionStore.getState().addTransaction({
      type: 'transfer',
      amount: -amount,
      description: body.description.trim(),
      recipient: body.recipient.trim(),
    })

    const nextUser = useAuthStore.getState().user
    const tx = useTransactionStore.getState().getTransactions()[0]

    if (!prev || !nextUser || !tx) return fail(config, 500, 'Falha ao processar transferência')

    return ok(config, { user: nextUser, transaction: tx } satisfies TransferResult)
  }

  if (method === 'post' && url === 'pix/send') {
    const user = useAuthStore.getState().user
    if (!user) return fail(config, 401, 'Não autenticado')

    const body = parseBody(config.data) as Partial<PixPayload> | null
    if (!body) return fail(config, 400, 'Payload inválido')

    const amount = Number(body.amount)
    if (!Number.isFinite(amount) || amount <= 0) return fail(config, 400, 'Valor inválido')
    if (amount > 10000) return fail(config, 400, 'Valor máximo de R$ 10.000,00')
    if (!body.pixKey || body.pixKey.trim().length < 3) return fail(config, 400, 'Chave Pix inválida')
    if (!body.description || body.description.trim().length < 3) return fail(config, 400, 'Descrição inválida')
    if (user.balance < amount) return fail(config, 400, 'Saldo insuficiente')

    const prev = useAuthStore.getState().user
    useAuthStore.getState().updateBalance(-amount)
    useTransactionStore.getState().addTransaction({
      type: 'pix',
      amount: -amount,
      description: body.description.trim(),
      recipient: body.recipient?.trim() || undefined,
      pixKey: body.pixKey.trim(),
    })

    const nextUser = useAuthStore.getState().user
    const tx = useTransactionStore.getState().getTransactions()[0]

    if (!prev || !nextUser || !tx) return fail(config, 500, 'Falha ao processar Pix')

    return ok(config, { user: nextUser, transaction: tx } satisfies PixResult)
  }

  return fail(config, 404, 'Rota não encontrada')
}

const api = axios.create({
  baseURL: '/api',
  adapter: mockAdapter,
})

export const bankApi = {
  getMe: async () => (await api.get<User>('/me')).data,
  getTransactions: async () => (await api.get<Transaction[]>('/transactions')).data,
  transfer: async (payload: TransferPayload) => (await api.post<TransferResult>('/transfer', payload)).data,
  pixSend: async (payload: PixPayload) => (await api.post<PixResult>('/pix/send', payload)).data,
}
