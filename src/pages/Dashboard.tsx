import { DollarSign, Plus, Minus, ArrowLeftRight, History, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { Navigation } from '@/components/Navigation'
import { useQuery } from '@tanstack/react-query'
import { bankApi } from '@/api/bankApi'
import { Link } from 'react-router-dom'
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

export function Dashboard() {
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: bankApi.getTransactions,
  })

  const latestTransactions = transactions.slice(0, 5)

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return <Plus className="w-4 h-4 text-green-600" />
      case 'withdrawal':
        return <Minus className="w-4 h-4 text-red-600" />
      case 'pix':
        return <PixLogoIcon className="h-4 w-4" variant="black" />
      case 'transfer':
        return <ArrowRight className="w-4 h-4 text-blue-600" />
      default:
        return <DollarSign className="w-4 h-4 text-black/70" />
    }
  }

  const getTransactionColor = (amount: number) => {
    return amount >= 0 ? 'text-green-600' : 'text-red-600'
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
          <div className="md:hidden mb-5 animate-slide-up">
            <div className="grid grid-cols-3 gap-2.5">
              <Link
                to="/history"
                className="rounded-lg border border-banana-200 bg-banana-50 p-2.5 shadow-sm active:scale-[0.99] transition"
              >
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-banana-100">
                  <History className="h-5 w-5 text-black" />
                </div>
                <div className="text-center text-[11px] font-semibold text-black">Extrato</div>
              </Link>

              <Link
                to="/pix"
                className="rounded-lg border border-banana-200 bg-banana-50 p-2.5 shadow-sm active:scale-[0.99] transition"
              >
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-banana-500 shadow-sm">
                  <PixLogoIcon className="h-6 w-6" variant="black" />
                </div>
                <div className="text-center text-[11px] font-semibold text-black">Pix</div>
              </Link>

              <Link
                to="/transfer"
                className="rounded-lg border border-banana-200 bg-banana-50 p-2.5 shadow-sm active:scale-[0.99] transition"
              >
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-banana-100">
                  <ArrowLeftRight className="h-5 w-5 text-black" />
                </div>
                <div className="text-center text-[11px] font-semibold text-black">Transferir</div>
              </Link>
            </div>
          </div>

        {/* Últimas Transações */}
        <Card className="border-banana-200 shadow-lg animate-slide-up">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl text-black">Últimas Transações</CardTitle>
              <CardDescription>
                Suas movimentações recentes
              </CardDescription>
            </div>
            <Link to="/history">
              <Button 
                variant="outline" 
                size="sm"
                className="border-banana-200 text-black hover:bg-banana-50"
              >
                Ver todas
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {latestTransactions.map((transaction) => (
                <div 
                  key={transaction.id}
                  className="flex items-center justify-between rounded-lg border border-transparent bg-banana-50 p-3 transition-colors duration-200 hover:border-banana-200 hover:bg-banana-100"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
                        transaction.type === 'pix' ? 'bg-banana-500' : 'bg-banana-100'
                      }`}
                    >
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div>
                      <p className="font-medium text-black text-sm">
                        {transaction.description}
                      </p>
                      <p className="text-xs text-black/60">
                        {formatDate(transaction.date)}
                      </p>
                    </div>
                  </div>
                  <div className={`font-semibold ${getTransactionColor(transaction.amount)}`}>
                    {formatCurrency(transaction.amount)}
                  </div>
                </div>
              ))}
              
              {latestTransactions.length === 0 && (
                <div className="text-center py-8">
                  <DollarSign className="mx-auto mb-3 h-12 w-12 text-black/30" />
                  <p className="text-slate-500">Nenhuma transação encontrada</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  )
}
