'use client'

import { useState } from 'react'

interface LoginUsuarioProps {
  onLogin: (celular: string) => void
  onBack: () => void
}

export default function LoginUsuario({ onLogin, onBack }: LoginUsuarioProps) {
  const [celular, setCelular] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (celular.length !== 11) {
      setError('Celular deve ter exatamente 11 dígitos')
      return
    }

    if (!/^[0-9]{11}$/.test(celular)) {
      setError('Celular deve conter apenas números')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      // Verificar se cliente existe em alguma empresa
      const response = await fetch(`/api/clientes?celular=${celular}`)
      const data = await response.json()

      if (data.success && data.total > 0) {
        onLogin(celular)
      } else {
        setError('Nenhum cliente encontrado com este celular')
      }
    } catch (error) {
      setError('Erro ao conectar com o servidor')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCelular = (value: string) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '')
    // Limita a 11 dígitos
    return numbers.slice(0, 11)
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            App do Usuário
          </h2>
          <p className="text-gray-600">
            Digite seu celular para acessar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="celular" className="block text-sm font-medium text-gray-700 mb-2">
              Celular
            </label>
            <input
              type="tel"
              id="celular"
              value={celular}
              onChange={(e) => setCelular(formatCelular(e.target.value))}
              placeholder="Ex: 92991512364"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              11 dígitos sem espaços ou símbolos
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="submit"
              disabled={isLoading || celular.length !== 11}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              {isLoading ? 'Carregando...' : 'Entrar'}
            </button>

            <button
              type="button"
              onClick={onBack}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              Voltar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}