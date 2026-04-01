import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { KeyRound, QrCode, ArrowDownLeft, ArrowUpRight, Copy, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Navigation } from '@/components/Navigation'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bankApi } from '@/api/bankApi'

const pixSchema = z.object({
  pixKey: z.string().min(3, 'Chave Pix deve ter pelo menos 3 caracteres').max(140, 'Chave Pix muito longa'),
  recipient: z.string().max(80, 'Nome muito longo').optional(),
  amount: z.number().positive('Valor deve ser positivo').max(10000, 'Valor máximo de R$ 10.000,00'),
  description: z.string().min(3, 'Descrição deve ter pelo menos 3 caracteres').max(100, 'Descrição muito longa'),
})

type PixFormData = z.infer<typeof pixSchema>

export function Pix() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const pixMutation = useMutation({
    mutationFn: bankApi.pixSend,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['transactions'] })
      await queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })

  const form = useForm<PixFormData>({
    resolver: zodResolver(pixSchema),
    defaultValues: {
      pixKey: '',
      recipient: '',
      amount: 0,
      description: 'Pix',
    },
  })

  const myPixKeys = useMemo(
    () => [
      { label: 'E-mail', value: user?.email || 'usuario@bananabank.com' },
      { label: 'Aleatória', value: 'bb-8f0a2c2b-9e7a-4f1b-9a5a-2a2b7a3c1d9e' },
    ],
    [user?.email],
  )

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Chave copiada')
    } catch {
      toast.error('Não foi possível copiar')
    }
  }

  const onSubmit = async (data: PixFormData) => {
    if (user && data.amount > user.balance) {
      toast.error('Saldo insuficiente para enviar este Pix')
      return
    }

    try {
      await pixMutation.mutateAsync({
        pixKey: data.pixKey,
        recipient: data.recipient?.trim() || undefined,
        amount: data.amount,
        description: data.description,
      })
      toast.success('Pix enviado com sucesso!')
      navigate('/dashboard')
    } catch {
      toast.error('Erro ao enviar Pix')
    }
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
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 pb-28 md:pb-8">
          <div className="mb-6 md:mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold text-black mb-1.5 md:mb-2">Pix 🍌</h1>
          <p className="text-sm md:text-base text-black/70">
            Enviar, receber e gerenciar suas chaves Pix
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4 mb-6 md:mb-8">
          <Card className="border-banana-200 shadow-sm hover:shadow-md transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-black">Enviar</p>
                  <p className="text-xs text-black/60">Chave Pix</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-black" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-banana-200 shadow-sm hover:shadow-md transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-black">Receber</p>
                  <p className="text-xs text-black/60">QR Code</p>
                </div>
                <ArrowDownLeft className="h-5 w-5 text-black" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-banana-200 shadow-sm hover:shadow-md transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-black">Pagar</p>
                  <p className="text-xs text-black/60">QR Code</p>
                </div>
                <QrCode className="h-5 w-5 text-black" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-banana-200 shadow-sm hover:shadow-md transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-black">Minhas chaves</p>
                  <p className="text-xs text-black/60">Gerenciar</p>
                </div>
                <KeyRound className="h-5 w-5 text-black" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 md:gap-6">
          <div className="lg:col-span-3">
            <Card className="border-banana-200 shadow-lg animate-slide-up">
              <CardHeader>
                <CardTitle className="text-xl text-black">Enviar Pix</CardTitle>
                <CardDescription>Use uma chave Pix para transferir</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormItem>
                      <FormLabel className="text-black font-medium">Chave Pix</FormLabel>
                      <FormControl>
                        <Input
                          {...form.register('pixKey')}
                          placeholder="ex: maria@pix ou +55 11 99999-9999"
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </FormControl>
                      {form.formState.errors.pixKey && (
                        <FormMessage>{form.formState.errors.pixKey.message}</FormMessage>
                      )}
                    </FormItem>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormItem>
                        <FormLabel className="text-black font-medium">Nome (opcional)</FormLabel>
                        <FormControl>
                          <Input
                            {...form.register('recipient')}
                            placeholder="Maria Silva"
                            className="border-banana-200 focus:border-banana-500"
                          />
                        </FormControl>
                        {form.formState.errors.recipient && (
                          <FormMessage>{form.formState.errors.recipient.message}</FormMessage>
                        )}
                      </FormItem>

                      <FormItem>
                        <FormLabel className="text-black font-medium">Valor (R$)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            {...form.register('amount', { valueAsNumber: true })}
                            className="border-banana-200 focus:border-banana-500"
                          />
                        </FormControl>
                        {form.formState.errors.amount && (
                          <FormMessage>{form.formState.errors.amount.message}</FormMessage>
                        )}
                      </FormItem>
                    </div>

                    <FormItem>
                      <FormLabel className="text-black font-medium">Descrição</FormLabel>
                      <FormControl>
                        <Input
                          {...form.register('description')}
                          placeholder="Ex: Almoço"
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </FormControl>
                      {form.formState.errors.description && (
                        <FormMessage>{form.formState.errors.description.message}</FormMessage>
                      )}
                    </FormItem>

                    <div className="flex items-start space-x-3 rounded-lg border border-banana-200 bg-banana-100 p-4">
                      <AlertCircle className="mt-0.5 h-5 w-5 text-black/60" />
                      <div className="text-sm text-black/70">
                        Confira a chave e o valor antes de confirmar.
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-banana-500 hover:bg-banana-600 text-black font-semibold py-3"
                      disabled={pixMutation.isPending}
                    >
                      {pixMutation.isPending ? 'Enviando...' : 'Confirmar Pix'}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <Card className="border-banana-200 shadow-lg animate-slide-up">
              <CardHeader>
                <CardTitle className="text-xl text-black">Minhas chaves</CardTitle>
                <CardDescription>Copie e compartilhe</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {myPixKeys.map((k) => (
                  <div
                    key={k.label}
                    className="flex items-center justify-between rounded-lg border border-banana-200 bg-banana-100 p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-black">{k.label}</p>
                      <p className="text-xs text-black/60 truncate">{k.value}</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-banana-200 text-black hover:bg-banana-50"
                      onClick={() => copyToClipboard(k.value)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-banana-200 shadow-lg animate-slide-up">
              <CardHeader>
                <CardTitle className="text-xl text-black">Receber</CardTitle>
                <CardDescription>QR Code (básico)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-banana-200 bg-banana-100 p-4">
                  <div className="mx-auto h-40 w-40 rounded-lg border-2 border-dashed border-banana-200 bg-banana-50 flex items-center justify-center">
                    <QrCode className="h-10 w-10 text-black/60" />
                  </div>
                  <p className="mt-3 text-center text-xs text-black/60">
                    Geração de QR dinâmico pode ser adicionado depois.
                  </p>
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

export default Pix
