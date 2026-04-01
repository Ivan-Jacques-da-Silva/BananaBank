import { describe, it, expect, vi } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { Login } from '@/pages/Login'

// Mock do react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => vi.fn()
  }
})

// Mock do toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

// Mock do store
vi.mock('@/stores/authStore', () => ({
  useAuthStore: () => ({
    login: vi.fn().mockResolvedValue(true),
    isAuthenticated: false
  })
}))

const renderLogin = () => {
  return render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  )
}

describe('Login Component', () => {
  it('deve renderizar o formulário de login', () => {
    renderLogin()
    
    expect(screen.getByText('BananaBank')).toBeInTheDocument()
    expect(screen.getByText('Seu banco com sabor de banana!')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('joao123 ou seu@email.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /entrar/i })).toBeInTheDocument()
  })

  it('deve mostrar erro para usuário curto', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const usernameInput = screen.getByPlaceholderText('joao123 ou seu@email.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')
    const submitButton = screen.getByRole('button', { name: /entrar/i })
    
    await act(async () => {
      await user.type(usernameInput, 'ab')
      await user.type(passwordInput, '123456')
      await user.click(submitButton)
    })
    
    await waitFor(() => {
      expect(screen.getByText('Usuário deve ter pelo menos 3 caracteres')).toBeInTheDocument()
    })
  })

  it('deve mostrar erro para senha curta', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const usernameInput = screen.getByPlaceholderText('joao123 ou seu@email.com')
    const passwordInput = screen.getByPlaceholderText('••••••••')
    const submitButton = screen.getByRole('button', { name: /entrar/i })
    
    await act(async () => {
      await user.type(usernameInput, 'joao123')
      await user.type(passwordInput, '123')
      await user.click(submitButton)
    })
    
    await waitFor(() => {
      expect(screen.getByText('Senha deve ter pelo menos 6 caracteres')).toBeInTheDocument()
    })
  })

  it('deve alternar visibilidade da senha', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const passwordInput = screen.getByPlaceholderText('••••••••')
    const toggleButton = screen.getByRole('button', { name: '' })
    
    expect(passwordInput).toHaveAttribute('type', 'password')
    
    await act(async () => {
      await user.click(toggleButton)
    })
    expect(passwordInput).toHaveAttribute('type', 'text')
    
    await act(async () => {
      await user.click(toggleButton)
    })
    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  it('deve ter animações e tema banana', () => {
    renderLogin()
    
    // Verificar elementos do tema
    expect(screen.getByRole('heading', { name: /bananabank/i })).toBeInTheDocument()
    
    // Verificar se o botão tem a variante banana
    const submitButton = screen.getByRole('button', { name: /entrar/i })
    expect(submitButton).toHaveClass('bg-banana-500')
  })
})
