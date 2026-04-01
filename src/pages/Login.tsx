import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Banana, Lock, Mail, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

const loginSchema = z.object({
  username: z.string()
    .min(3, 'Usuário deve ter pelo menos 3 caracteres')
    .max(50, 'Usuário deve ter no máximo 50 caracteres'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
})

type LoginFormData = z.infer<typeof loginSchema>

export function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: ''
    }
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      const success = await login(data.username, data.password)
      if (success) {
        toast.success('Login realizado com sucesso!')
        navigate('/dashboard')
      } else {
        toast.error('Erro ao fazer login')
      }
    } catch {
      toast.error('Erro ao fazer login')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-banana-100 via-white to-banana-50 flex items-center justify-center p-4">
      {/* Animação de fundo com bananas */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-4 -left-4 w-20 h-20 bg-banana-200 rounded-full opacity-20 animate-bounce-gentle"></div>
        <div className="absolute top-20 right-10 w-16 h-16 bg-banana-300 rounded-full opacity-15 animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-banana-200 rounded-full opacity-10 animate-bounce-gentle"></div>
        <div className="absolute bottom-10 right-1/4 w-12 h-12 bg-banana-400 rounded-full opacity-20 animate-pulse-slow"></div>
      </div>

      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-banana-500 rounded-full mb-4 shadow-lg">
            <Banana className="w-10 h-10 text-black" />
          </div>
          <h1 className="text-4xl font-bold text-black mb-2">BananaBank</h1>
          <p className="text-slate-600">Seu banco com sabor de banana!</p>
        </div>

        {/* Card de Login */}
        <Card className="border-banana-200 shadow-2xl backdrop-blur-sm bg-white/95 animate-slide-up">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-black">Bem-vindo de volta</CardTitle>
            <CardDescription className="text-slate-600">
              Entre na sua conta para acessar seu dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormItem>
                  <FormLabel className="text-black font-medium">Usuário ou Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input
                        {...form.register('username')}
                        type="text"
                        placeholder="joao123 ou seu@email.com"
                        className="pl-10 border-banana-200 focus:border-banana-500"
                      />
                    </div>
                  </FormControl>
                  {form.formState.errors.username && (
                    <FormMessage>{form.formState.errors.username.message}</FormMessage>
                  )}
                </FormItem>

                <FormItem>
                  <FormLabel className="text-black font-medium">Senha</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input
                        {...form.register('password')}
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="pl-10 pr-10 border-banana-200 focus:border-banana-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </FormControl>
                  {form.formState.errors.password && (
                    <FormMessage>{form.formState.errors.password.message}</FormMessage>
                  )}
                </FormItem>

                <Button 
                  type="submit" 
                  className="w-full" 
                  variant="banana"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                      <span>Entrando...</span>
                    </div>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-500">
                Demo: Use qualquer usuário/email e senha com 6+ caracteres
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Rodapé */}
        <div className="text-center mt-6 animate-slide-up">
          <p className="text-slate-500 text-sm">
            © 2026 BananaBank - Feito com 🍌
          </p>
        </div>
      </div>
    </div>
  )
}
