import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Banana, LogOut, DollarSign, History, ArrowLeftRight, Eye, EyeOff, ChevronLeft, CreditCard, AlignRight, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { formatCurrency } from '@/utils/formatters'
import PixLogo from '@/assets/PixLogo.png'
import { toast } from 'sonner'

type IconProps = {
  className?: string
}

function PixLogoBlackIcon({ className }: IconProps) {
  return (
    <img
      src={PixLogo}
      alt=""
      className={cn("select-none object-contain brightness-0", className)}
      draggable={false}
    />
  )
}

export function Navigation() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [showBalance, setShowBalance] = useState(true)
  const firstName = user?.name?.trim().split(' ')[0] || ''

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const showBack = location.pathname !== '/dashboard'

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      navigate(-1)
      return
    }
    navigate('/dashboard')
  }

  const handleSoon = (label: string) => {
    toast('Em breve', { description: `${label} estará disponível nas próximas versões.` })
  }

  const navItems = [
    { name: 'Conta', href: '/dashboard', icon: DollarSign },
    { name: 'Pix', href: '/pix', icon: PixLogoBlackIcon },
    { name: 'Transferir', href: '/transfer', icon: ArrowLeftRight },
    { name: 'Extrato', href: '/history', icon: History },
  ]

  return (
    <>
      <nav className="bg-white shadow-lg border-b-2 border-banana-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14 md:h-16">
            <div className="flex items-center gap-2">
              {showBack && (
                <Button
                  type="button"
                  onClick={handleBack}
                  variant="ghost"
                  size="sm"
                  className="md:hidden -ml-2 text-black"
                  aria-label="Voltar"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
              )}

              <Link to="/dashboard" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-banana-500 rounded-full flex items-center justify-center">
                  <Banana className="w-5 h-5 text-black" />
                </div>
                <span className="text-lg md:text-xl font-bold text-black hidden sm:inline">
                  BananaBank
                </span>
              </Link>
            </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    location.pathname === item.href
                      ? "text-black bg-white"
                      : "text-black hover:text-black hover:bg-white"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </div>

          {/* User Info & Logout */}
          <div className="hidden md:flex items-center space-x-4">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-auto border-banana-200 bg-white py-2 text-black hover:bg-white"
                >
                  <div className="text-left leading-tight">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-black/60">Conta: {user?.accountNumber}</p>
                  </div>
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 min-w-[220px] rounded-md border border-banana-200 bg-white p-1 shadow-lg"
                >
                  <DropdownMenu.Label className="px-2 py-1.5 text-xs text-black/60">
                    BananaBank
                  </DropdownMenu.Label>
                  <DropdownMenu.Separator className="my-1 h-px bg-banana-100" />
                  <DropdownMenu.Item
                    onSelect={(event) => {
                      event.preventDefault()
                      handleLogout()
                    }}
                    className="flex cursor-pointer select-none items-center rounded-sm px-2 py-2 text-sm text-black outline-none focus:bg-slate-100"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>

          <div className="md:hidden flex items-center">
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="text-black"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
      </nav>

      {user && (
        <div className="bg-white border-b border-banana-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-2 md:py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex w-14 flex-col items-center">
                  <div className="h-10 w-10 rounded-full border border-banana-200 bg-white flex items-center justify-center">
                    <User className="h-5 w-5 text-black" />
                  </div>
                  <div className="mt-1 max-w-[56px] truncate text-[11px] font-semibold text-black">
                    {firstName}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="text-[11px] md:text-xs font-medium text-slate-500">Saldo disponível</div>
                  <div className="text-base md:text-lg font-bold text-black">
                    {showBalance ? formatCurrency(user.balance) : '••••••'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">Conta</div>
                  <div className="text-xs md:text-sm font-semibold text-black">{user.accountNumber}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowBalance((v) => !v)}
                  className="text-black hover:bg-slate-100 hover:text-black"
                  aria-label={showBalance ? 'Ocultar saldo' : 'Mostrar saldo'}
                >
                  {showBalance ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-banana-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4">
          <div className="relative grid grid-cols-5 items-end pt-3 pb-2">
            <Link
              to="/history"
              className={cn(
                "col-start-1 flex w-full flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors",
                "text-black"
              )}
              aria-label="Extrato"
            >
              <History className="h-5 w-5 text-black" />
              <span>Extrato</span>
            </Link>

            <Link
              to="/transfer"
              className={cn(
                "col-start-2 flex w-full flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors",
                "text-black"
              )}
              aria-label="Pagamentos"
            >
              <DollarSign className="h-5 w-5 text-black" />
              <span>Pagamentos</span>
            </Link>

            <div className="col-start-3" aria-hidden="true" />

            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-2 h-8 w-20 rounded-t-full border-x border-t border-banana-200 bg-white/95 backdrop-blur shadow-sm" />

            <Link
              to="/pix"
              className="absolute left-1/2 -translate-x-1/2 -top-4"
              aria-label="Pix"
            >
              <div className="relative">
                <div className="pointer-events-none absolute inset-0 -m-2 rounded-full bg-banana-100/70 blur-[2px]" />
                <div
                  className={cn(
                    "relative h-14 w-14 rounded-full border border-banana-300 bg-banana-500 ring-1 ring-black/10 transition-all duration-200 shadow-[inset_0_2px_4px_rgba(255,255,255,0.35),inset_0_-4px_8px_rgba(179,163,0,0.28),0_10px_18px_rgba(0,0,0,0.12),0_0_0_6px_rgba(255,235,0,0.18)]",
                    location.pathname === '/pix'
                      ? "shadow-[inset_0_2px_4px_rgba(255,255,255,0.32),inset_0_-4px_8px_rgba(179,163,0,0.32),0_8px_16px_rgba(0,0,0,0.14),0_0_0_6px_rgba(255,235,0,0.2)]"
                      : "hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.38),inset_0_-4px_8px_rgba(179,163,0,0.3),0_12px_22px_rgba(0,0,0,0.14),0_0_0_7px_rgba(255,235,0,0.2)]"
                  )}
                >
                  <div className="flex h-full w-full items-center justify-center">
                    <PixLogoBlackIcon className="h-7 w-7" />
                  </div>
                </div>
              </div>
              <div className="mt-0.5 text-center text-[11px] font-semibold text-black">
                Pix
              </div>
            </Link>

            <button
              type="button"
              onClick={() => handleSoon('Cartões')}
              className="col-start-4 flex w-full flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium text-black transition-colors"
              aria-label="Cartões"
            >
              <CreditCard className="h-5 w-5 text-black" />
              <span>Cartões</span>
            </button>

            <button
              type="button"
              onClick={() => handleSoon('Menu')}
              className="col-start-5 flex w-full flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium text-black transition-colors"
              aria-label="Menu"
            >
              <AlignRight className="h-5 w-5 text-black" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
