import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAuthStore } from '@/stores/authStore'

describe('AuthStore', () => {
  beforeEach(() => {
    // Resetar o store antes de cada teste
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
    })
  })

  it('deve iniciar com usuário não autenticado', () => {
    const { result } = renderHook(() => useAuthStore())
    
    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('deve fazer login com credenciais válidas', async () => {
    const { result } = renderHook(() => useAuthStore())
    
    await act(async () => {
      const success = await result.current.login('test@email.com', '123456')
      expect(success).toBe(true)
    })
    
    expect(result.current.user).toBeTruthy()
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.email).toBe('test@email.com')
    expect(result.current.user?.name).toBe('João Banana')
  })

  it('deve fazer login com nome de usuário', async () => {
    const { result } = renderHook(() => useAuthStore())

    await act(async () => {
      const success = await result.current.login('banana_user', '123456')
      expect(success).toBe(true)
    })

    expect(result.current.user?.email).toBe('banana_user@bananabank.com')
    expect(result.current.user?.name).toBe('banana_user (Banana)')
  })

  it('deve falhar login com credenciais inválidas', async () => {
    const { result } = renderHook(() => useAuthStore())
    
    await act(async () => {
      const success = await result.current.login('', '123')
      expect(success).toBe(false)
    })
    
    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('deve fazer logout corretamente', async () => {
    const { result } = renderHook(() => useAuthStore())
    
    // Primeiro fazer login
    await act(async () => {
      await result.current.login('test@email.com', '123456')
    })
    
    expect(result.current.isAuthenticated).toBe(true)
    
    // Depois fazer logout
    act(() => {
      result.current.logout()
    })
    
    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('deve atualizar saldo corretamente', async () => {
    const { result } = renderHook(() => useAuthStore())
    
    // Fazer login primeiro
    await act(async () => {
      await result.current.login('test@email.com', '123456')
    })
    
    const saldoInicial = result.current.user?.balance || 0
    
    // Atualizar saldo
    act(() => {
      result.current.updateBalance(-100)
    })
    
    expect(result.current.user?.balance).toBe(saldoInicial - 100)
    
    // Adicionar saldo
    act(() => {
      result.current.updateBalance(200)
    })
    
    expect(result.current.user?.balance).toBe(saldoInicial - 100 + 200)
  })
})
