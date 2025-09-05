'use client'

import { useState, useEffect } from 'react'

interface DashboardUsuarioProps {
  celular: string
  onLogout: () => void
  onBack: () => void
}

interface ClienteEmpresa {
  id: string
  nome: string | null
  celular: string
  saldoCashback: string
  empresaCnpj: string
  empresa: {
    nomeFantasia: string
    cnpj: string
  }
}

interface Venda {
  id: string
  numeroVenda: string
  dataVenda: string
  valorVenda: string
  valorCashback: string
  cashbackUsado: string
  empresa: {
    nomeFantasia: string
    cnpj: string
  }
}

export default function DashboardUsuario({ celular, onLogout, onBack }: DashboardUsuarioProps) {
  const [clientes, setClientes] = useState<ClienteEmpresa[]>([])
  const [vendas, setVendas] = useState<Venda[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'saldos' | 'transacoes'>('saldos')

  useEffect(() => {
    carregarDados()
  }, [celular])

  const carregarDados = async () => {
    setIsLoading(true)
    try {
      // Buscar dados do cliente em todas as empresas
      const clientesResponse = await fetch(`/api/clientes?celular=${celular}`)
      const clientesData = await clientesResponse.json()
      
      if (clientesData.success) {
        setClientes(clientesData.data)
      }

      // Buscar todas as vendas do cliente
      const vendasResponse = await fetch(`/api/vendas?clienteCelular=${celular}`)
      const vendasData = await vendasResponse.json()
      
      if (vendasData.success) {
        setVendas(vendasData.data)
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const calcularSaldoTotal = () => {
    return clientes.reduce((total, cliente) => total + parseFloat(cliente.saldoCashback), 0)
  }

  const formatCurrency = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(num)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando seus dados...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header do usuário */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Olá, {clientes[0]?.nome || 'Usuário'}!
              </h2>
              <p className="text-gray-600">Celular: {celular}</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onLogout}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition-colors"
              >
                Sair
              </button>
              <button
                onClick={onBack}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Menu Principal
              </button>
            </div>
          </div>
        </div>

        {/* Saldo total */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-6 mb-8 text-white">
          <div className="text-center">
            <h3 className="text-lg font-medium mb-2">Saldo Total de Cashback</h3>
            <p className="text-4xl font-bold">
              {formatCurrency(calcularSaldoTotal())}
            </p>
            <p className="text-green-100 mt-2">
              Disponível em {clientes.length} empresa(s)
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('saldos')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'saldos'
                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Saldos por Empresa
              </button>
              <button
                onClick={() => setActiveTab('transacoes')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'transacoes'
                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Histórico de Transações
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'saldos' ? (
              <div className="space-y-4">
                {clientes.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Nenhuma empresa encontrada</p>
                  </div>
                ) : (
                  clientes.map((cliente) => (
                    <div key={cliente.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold text-gray-900">{cliente.empresa.nomeFantasia}</h4>
                          <p className="text-sm text-gray-500">CNPJ: {cliente.empresa.cnpj}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            {formatCurrency(cliente.saldoCashback)}
                          </p>
                          <p className="text-xs text-gray-500">Disponível</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {vendas.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Nenhuma transação encontrada</p>
                  </div>
                ) : (
                  vendas.map((venda) => (
                    <div key={venda.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-semibold text-gray-900">
                              Venda #{venda.numeroVenda}
                            </h4>
                            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                              {venda.empresa.nomeFantasia}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mb-2">
                            {formatDate(venda.dataVenda)}
                          </p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Valor da compra:</span>
                              <p className="font-medium">{formatCurrency(venda.valorVenda)}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Cashback ganho:</span>
                              <p className="font-medium text-green-600">+{formatCurrency(venda.valorCashback)}</p>
                            </div>
                            {parseFloat(venda.cashbackUsado) > 0 && (
                              <div className="col-span-2">
                                <span className="text-gray-500">Cashback usado:</span>
                                <p className="font-medium text-red-600">-{formatCurrency(venda.cashbackUsado)}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}