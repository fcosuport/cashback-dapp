'use client'

import { useState } from 'react'

interface LoginComercianteProps {
  onLogin: (cnpj: string) => void
  onBack: () => void
}

export default function LoginComerciante({ onLogin, onBack }: LoginComercianteProps) {
  const [cnpj, setCnpj] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (cnpj.length !== 14) {
      setError('CNPJ deve ter exatamente 14 dígitos')
      return
    }

    if (!/^[0-9]{14}$/.test(cnpj)) {
      setError('CNPJ deve conter apenas números')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      // Verificar se empresa existe
      const response = await fetch('/api/empresas')
      const data = await response.json()

      if (data.success) {
        const empresaExiste = data.data.find((empresa: any) => empresa.cnpj === cnpj)
        
        if (empresaExiste) {
          onLogin(cnpj)
        } else {
          setError('Empresa não encontrada com este CNPJ')
        }
      } else {
        setError('Erro ao verificar empresa')
      }
    } catch (error) {
      setError('Erro ao conectar com o servidor')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCnpj = (value: string) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '')
    // Limita a 14 dígitos
    return numbers.slice(0, 14)
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            App do Comerciante
          </h2>
          <p className="text-gray-600">
            Digite o CNPJ da sua empresa
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="cnpj" className="block text-sm font-medium text-gray-700 mb-2">
              CNPJ
            </label>
            <input
              type="text"
              id="cnpj"
              value={cnpj}
              onChange={(e) => setCnpj(formatCnpj(e.target.value))}
              placeholder="Ex: 12345678000195"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              14 dígitos sem pontos ou barras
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
              disabled={isLoading || cnpj.length !== 14}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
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