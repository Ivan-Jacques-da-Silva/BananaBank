import { useMemo, useState } from 'react'
import { DollarSign, Plus, Minus, ArrowRight, Calendar, Filter } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Navigation } from '@/components/Navigation'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { useQuery } from '@tanstack/react-query'
import { bankApi } from '@/api/bankApi'
import PixLogo from '@/assets/PixLogo.png'

type PixLogoIconProps = {
  className?: string
  variant?: 'black' | 'white'
}

function PixLogoIcon({ className, variant = 'black' }: PixLogoIconProps) {
  return (
    <img
      src={PixLogo}
      alt=""
      className={[
        "select-none object-contain",
        variant === 'white' ? "brightness-0 invert" : "brightness-0",
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      draggable={false}
    />
  )
}

export function History() {
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: bankApi.getTransactions,
  })

  type TransactionTypeFilter = 'all' | 'deposit' | 'withdrawal' | 'transfer' | 'pix'
  type DirectionFilter = 'all' | 'in' | 'out'

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TransactionTypeFilter>('all')
  const [directionFilter, setDirectionFilter] = useState<DirectionFilter>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return <Plus className="w-5 h-5 text-green-600" />
      case 'withdrawal':
        return <Minus className="w-5 h-5 text-red-600" />
      case 'pix':
        return <PixLogoIcon className="h-5 w-5" variant="black" />
      case 'transfer':
        return <ArrowRight className="w-5 h-5 text-blue-600" />
      default:
        return <DollarSign className="w-5 h-5 text-black/70" />
    }
  }

  const getTransactionColor = (amount: number) => {
    return amount >= 0 ? 'text-green-600' : 'text-red-600'
  }

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'deposit':
        return 'Depósito'
      case 'withdrawal':
        return 'Saque'
      case 'pix':
        return 'Pix'
      case 'transfer':
        return 'Transferência'
      default:
        return 'Transação'
    }
  }

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase()
    const min = minAmount.trim() === '' ? null : Number(minAmount)
    const max = maxAmount.trim() === '' ? null : Number(maxAmount)

    const fromTime = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null
    const toTime = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : null

    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false

      if (directionFilter === 'in' && t.amount <= 0) return false
      if (directionFilter === 'out' && t.amount >= 0) return false

      const absAmount = Math.abs(t.amount)
      if (min !== null && Number.isFinite(min) && absAmount < min) return false
      if (max !== null && Number.isFinite(max) && absAmount > max) return false

      const txTime = new Date(t.date).getTime()
      if (fromTime !== null && txTime < fromTime) return false
      if (toTime !== null && txTime > toTime) return false

      if (q) {
        const hay = `${t.description} ${t.recipient ?? ''} ${t.pixKey ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }

      return true
    })
  }, [dateFrom, dateTo, directionFilter, maxAmount, minAmount, search, transactions, typeFilter])

  const activeFiltersCount =
    (search.trim() ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (directionFilter !== 'all' ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0) +
    (minAmount.trim() ? 1 : 0) +
    (maxAmount.trim() ? 1 : 0)

  const clearFilters = () => {
    setSearch('')
    setTypeFilter('all')
    setDirectionFilter('all')
    setDateFrom('')
    setDateTo('')
    setMinAmount('')
    setMaxAmount('')
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-white text-black">
      <div className="relative z-20">
        <Navigation />
      </div>

      <div className="relative bg-white">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[220px] bg-banana-500 md:h-[260px]">
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute -bottom-px left-0 h-16 w-full md:h-20"
          >
            <path
              d="M0,45 C220,115 480,5 720,45 C960,85 1200,5 1440,50 L1440,120 L0,120 Z"
              fill="#ffffff"
            />
          </svg>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 pb-28 md:pb-8">
        {/* Cabeçalho */}
        <div className="mb-6 md:mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold text-black mb-1.5 md:mb-2">
            Histórico de Transações 🍌
          </h1>
          <p className="text-sm md:text-base text-black/70">
            Visualize todas as suas movimentações
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
          {/* Estatísticas */}
          <div className="lg:col-span-1">
            <Card className="border-banana-200 shadow-lg sticky top-8 animate-slide-up">
              <CardHeader>
                <CardTitle className="text-lg text-black">Resumo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Total de transações</span>
                    <span className="font-semibold text-black">{transactions.length}</span>
                  </div>
                  
                  <div className="border-t border-banana-200 pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">Entradas</span>
                      <span className="text-sm font-semibold text-green-600">
                        {formatCurrency(transactions
                          .filter(t => t.amount > 0)
                          .reduce((sum, t) => sum + t.amount, 0)
                        )}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Saídas</span>
                      <span className="text-sm font-semibold text-red-600">
                        {formatCurrency(Math.abs(transactions
                          .filter(t => t.amount < 0)
                          .reduce((sum, t) => sum + t.amount, 0)
                        ))}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lista de Transações */}
          <div className="lg:col-span-3">
            <Card className="border-banana-200 shadow-lg animate-slide-up">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl text-black">Todas as Transações</CardTitle>
                  <CardDescription>
                    {filteredTransactions.length} transações encontradas
                    {activeFiltersCount > 0 ? ` • ${activeFiltersCount} filtros` : ''}
                  </CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-banana-200 text-black hover:bg-banana-50"
                  type="button"
                  onClick={() => setIsFilterOpen((v) => !v)}
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filtrar{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
                </Button>
              </CardHeader>
              <CardContent>
                {isFilterOpen && (
                  <div className="mb-4 rounded-lg border border-banana-200 bg-banana-50/90 p-3 md:p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="md:col-span-2">
                        <div className="text-xs font-medium text-slate-600 mb-1">Busca</div>
                        <Input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Descrição, destinatário ou chave Pix"
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-600 mb-1">Tipo</div>
                        <select
                          value={typeFilter}
                          onChange={(e) => setTypeFilter(e.target.value as TransactionTypeFilter)}
                          className="h-10 w-full rounded-md border border-banana-200 bg-banana-50 px-3 text-sm text-black outline-none focus:border-banana-500"
                        >
                          <option value="all">Todos</option>
                          <option value="pix">Pix</option>
                          <option value="transfer">Transferência</option>
                          <option value="deposit">Depósito</option>
                          <option value="withdrawal">Saque</option>
                        </select>
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-600 mb-1">Movimento</div>
                        <select
                          value={directionFilter}
                          onChange={(e) => setDirectionFilter(e.target.value as DirectionFilter)}
                          className="h-10 w-full rounded-md border border-banana-200 bg-banana-50 px-3 text-sm text-black outline-none focus:border-banana-500"
                        >
                          <option value="all">Todos</option>
                          <option value="in">Entradas</option>
                          <option value="out">Saídas</option>
                        </select>
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-600 mb-1">De</div>
                        <Input
                          type="date"
                          value={dateFrom}
                          onChange={(e) => setDateFrom(e.target.value)}
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-600 mb-1">Até</div>
                        <Input
                          type="date"
                          value={dateTo}
                          onChange={(e) => setDateTo(e.target.value)}
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-600 mb-1">Valor mínimo</div>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={minAmount}
                          onChange={(e) => setMinAmount(e.target.value)}
                          placeholder="0,00"
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-600 mb-1">Valor máximo</div>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={maxAmount}
                          onChange={(e) => setMaxAmount(e.target.value)}
                          placeholder="10.000,00"
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-black/70 hover:bg-banana-100 hover:text-black"
                        onClick={clearFilters}
                        disabled={activeFiltersCount === 0}
                      >
                        Limpar filtros
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-banana-200 text-black hover:bg-banana-50"
                        onClick={() => setIsFilterOpen(false)}
                      >
                        Fechar
                      </Button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {filteredTransactions.map((transaction) => (
                    <div 
                      key={transaction.id}
                      className="flex items-center justify-between rounded-lg border border-transparent bg-banana-50 p-4 transition-colors duration-200 hover:border-banana-200 hover:bg-banana-100"
                    >
                      <div className="flex items-center space-x-4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                            transaction.type === 'pix' ? 'bg-banana-500' : 'bg-banana-100'
                          }`}
                        >
                          {getTransactionIcon(transaction.type)}
                        </div>
                        <div>
                          <p className="font-medium text-black">
                            {transaction.description}
                          </p>
                          <div className="flex items-center space-x-2 text-xs text-black/60">
                            <span>{getTransactionTypeLabel(transaction.type)}</span>
                            {transaction.type === 'pix' && transaction.pixKey && (
                              <>
                                <span>•</span>
                                <span>Chave: {transaction.pixKey}</span>
                              </>
                            )}
                            {transaction.type !== 'pix' && transaction.recipient && (
                              <>
                                <span>•</span>
                                <span>Para: {transaction.recipient}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className={`font-semibold ${getTransactionColor(transaction.amount)}`}>
                          {formatCurrency(transaction.amount)}
                        </div>
                        <div className="flex items-center text-xs text-black/60">
                          <Calendar className="w-3 h-3 mr-1" />
                          {formatDate(transaction.date)}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {filteredTransactions.length === 0 && (
                    <div className="text-center py-12">
                      <DollarSign className="mx-auto mb-4 h-16 w-16 text-black/30" />
                      <p className="text-slate-500 text-lg">Nenhuma transação encontrada</p>
                      <p className="text-slate-400 text-sm mt-2">{activeFiltersCount > 0 ? 'Tente ajustar os filtros.' : 'Suas transações aparecerão aqui'}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}
