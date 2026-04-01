import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Send, User, DollarSign, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { useAuth } from '@/hooks/useAuth'
import { Navigation } from '@/components/Navigation'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bankApi } from '@/api/bankApi'

const transferSchema = z.object({
  recipient: z.string().min(3, 'Nome do destinatário deve ter pelo menos 3 caracteres'),
  accountNumber: z.string().regex(/^\d{5}-\d{1}$/, 'Número da conta deve estar no formato 12345-6'),
  amount: z.number().positive('Valor deve ser positivo').max(10000, 'Valor máximo de R$ 10.000,00'),
  description: z.string().min(5, 'Descrição deve ter pelo menos 5 caracteres').max(100, 'Descrição muito longa')
})

type TransferFormData = z.infer<typeof transferSchema>

export function Transfer() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const transferMutation = useMutation({
    mutationFn: bankApi.transfer,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['transactions'] })
      await queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })

  const form = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      recipient: '',
      accountNumber: '',
      amount: 0,
      description: ''
    }
  })

  const onSubmit = async (data: TransferFormData) => {
    if (user && data.amount > user.balance) {
      toast.error('Saldo insuficiente para realizar esta transferência')
      return
    }

    try {
      await transferMutation.mutateAsync({
        recipient: data.recipient,
        accountNumber: data.accountNumber,
        amount: data.amount,
        description: data.description,
      })

      toast.success('Transferência realizada com sucesso!')
      navigate('/dashboard')
    } catch {
      toast.error('Erro ao realizar transferência')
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
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 pb-28 md:pb-8">
          <div className="mb-6 md:mb-8 animate-fade-in">
            <h1 className="text-2xl md:text-3xl font-bold text-black mb-1.5 md:mb-2">
              Transferência 🍌
            </h1>
            <p className="text-sm md:text-base text-black/70">
              Envie dinheiro para outras contas de forma rápida e segura
            </p>
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário de Transferência */}
          <div className="lg:col-span-2">
            <Card className="border-banana-200 shadow-lg animate-slide-up">
              <CardHeader>
                <CardTitle className="text-xl text-black">Dados da Transferência</CardTitle>
                <CardDescription>
                  Preencha os dados do destinatário e o valor a ser transferido
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormItem>
                      <FormLabel className="text-black font-medium">Nome do Destinatário</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-black/50" />
                          <Input
                            {...form.register('recipient')}
                            placeholder="João da Silva"
                            className="pl-10 border-banana-200 focus:border-banana-500"
                          />
                        </div>
                      </FormControl>
                      {form.formState.errors.recipient && (
                        <FormMessage>{form.formState.errors.recipient.message}</FormMessage>
                      )}
                    </FormItem>

                    <FormItem>
                      <FormLabel className="text-black font-medium">Número da Conta</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-black/50" />
                          <Input
                            {...form.register('accountNumber')}
                            placeholder="12345-6"
                            className="pl-10 border-banana-200 focus:border-banana-500"
                          />
                        </div>
                      </FormControl>
                      {form.formState.errors.accountNumber && (
                        <FormMessage>{form.formState.errors.accountNumber.message}</FormMessage>
                      )}
                    </FormItem>

                    <FormItem>
                      <FormLabel className="text-black font-medium">Valor (R$)</FormLabel>
                      <FormControl>
                        <Input
                          {...form.register('amount', { valueAsNumber: true })}
                          type="number"
                          step="0.01"
                          min="0.01"
                          max="10000"
                          placeholder="100,00"
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </FormControl>
                      {form.formState.errors.amount && (
                        <FormMessage>{form.formState.errors.amount.message}</FormMessage>
                      )}
                    </FormItem>

                    <FormItem>
                      <FormLabel className="text-black font-medium">Descrição</FormLabel>
                      <FormControl>
                        <Input
                          {...form.register('description')}
                          placeholder="Pagamento de serviço"
                          className="border-banana-200 focus:border-banana-500"
                        />
                      </FormControl>
                      {form.formState.errors.description && (
                        <FormMessage>{form.formState.errors.description.message}</FormMessage>
                      )}
                    </FormItem>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      variant="banana"
                      disabled={transferMutation.isPending}
                    >
                      {transferMutation.isPending ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                          <span>Transferindo...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Send className="w-4 h-4" />
                          <span>Transferir</span>
                        </div>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Informações da Conta */}
          <div>
            <Card className="border-banana-200 shadow-lg sticky top-8 animate-slide-up">
              <CardHeader>
                <CardTitle className="text-lg text-black">Informações</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 text-black/60" />
                    <div className="text-xs text-black/70">
                      <p className="font-medium mb-1">Importante:</p>
                      <ul className="space-y-1">
                        <li>• Valor máximo: R$ 10.000,00</li>
                        <li>• Transferências imediatas</li>
                        <li>• Sem taxas adicionais</li>
                      </ul>
                    </div>
                  </div>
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
