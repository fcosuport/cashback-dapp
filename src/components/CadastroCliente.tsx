'use client'

import { useState } from 'react'

interface CodigoConfirmacao {
  isOpen: boolean
  codigo: string
}

export default function CadastroCliente() {
  const [nome, setNome] = useState('')
  const [celular, setCelular] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [confirmacao, setConfirmacao] = useState<CodigoConfirmacao>({
    isOpen: false,
    codigo: ''
  })

  const EMPRESA_CNPJ = '12345678000100'
  const CODIGO_CONFIRMACAO = '5161'

  const formatCelular = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    return numbers.slice(0, 11)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!nome.trim()) {
      setError('Nome é obrigatório')
      return
    }

    if (celular.length !== 11) {
      setError('Celular deve ter exatamente 11 dígitos')
      return
    }

    if (!/^[0-9]{11}$/.test(celular)) {
      setError('Celular deve conter apenas números')
      return
    }

    setError('')
    setSuccess('')
    
    // Simular envio de SMS
    setConfirmacao({ isOpen: true, codigo: '' })
  }

  const handleConfirmarCodigo = async () => {
    if (confirmacao.codigo !== CODIGO_CONFIRMACAO) {
      setError('Código de confirmação inválido')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/clientes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nome: nome.trim(),
          celular: celular,
          empresaCnpj: EMPRESA_CNPJ,
          saldoCashback: 0
        })
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(`Cliente ${nome} cadastrado com sucesso!`)
        setNome('')
        setCelular('')
        setConfirmacao({ isOpen: false, codigo: '' })
      } else {
        setError(data.error || 'Erro ao cadastrar cliente')
      }
    } catch (error) {
      setError('Erro ao conectar com o servidor')
    } finally {
      setIsLoading(false)
    }
  }

  const closeConfirmacao = () => {
    setConfirmacao({ isOpen: false, codigo: '' })
    setError('')
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Cadastrar Novo Cliente</h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
            Nome Completo *
          </label>
          <input
            type="text"
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: João Silva"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
            required
          />
        </div>

        <div>
          <label htmlFor="celular" className="block text-sm font-medium text-gray-700 mb-2">
            Celular *
          </label>
          <input
            type="tel"
            id="celular"
            value={celular}
            onChange={(e) => setCelular(formatCelular(e.target.value))}
            placeholder="Ex: 92991512364"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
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

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !nome.trim() || celular.length !== 11}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
        >
          {isLoading ? 'Cadastrando...' : 'Cadastrar Cliente'}
        </button>
      </form>

      {/* Modal de Confirmação de Código */}
      {confirmacao.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                SMS Enviado!
              </h3>
              <p className="text-gray-600 text-sm">
                Código de confirmação enviado para <strong>{celular}</strong>
              </p>
              <p className="text-xs text-gray-500 mt-2">
                (Para demonstração, o código sempre será: <strong>5161</strong>)
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="codigo" className="block text-sm font-medium text-gray-700 mb-2">
                  Código de Confirmação
                </label>
                <input
                  type="text"
                  id="codigo"
                  value={confirmacao.codigo}
                  onChange={(e) => setConfirmacao({ ...confirmacao, codigo: e.target.value })}
                  placeholder="Digite o código de 4 dígitos"
                  maxLength={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-center text-lg font-mono"
                  autoFocus
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={closeConfirmacao}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmarCodigo}
                  disabled={isLoading || confirmacao.codigo.length !== 4}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  {isLoading ? 'Confirmando...' : 'Confirmar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}