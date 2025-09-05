'use client'

import { useState, useEffect } from 'react'

interface DashboardComercianteProps {
  cnpj: string
  onLogout: () => void
  onBack: () => void
}

interface Empresa {
  id: string
  razaoSocial: string
  nomeFantasia: string
  cnpj: string
}

interface ClienteEmpresa {
  id: string
  nome: string | null
  celular: string
  saldoCashback: string
  empresaCnpj: string
}

interface Venda {
  id: string
  numeroVenda: string
  dataVenda: string
  valorVenda: string
  valorCashback: string
  cashbackUsado: string
  clienteCelular: string
  cliente: {
    nome: string | null
    celular: string
  }
}

export default function DashboardComerciante({ cnpj, onLogout, onBack }: DashboardComercianteProps) {
  const [empresa, setEmpresa] = useState<Empresa | null>(null)
  const [clientes, setClientes] = useState<ClienteEmpresa[]>([])
  const [vendas, setVendas] = useState<Venda[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'clientes' | 'vendas'>('clientes')

  useEffect(() => {
    carregarDados()
  }, [cnpj])

  const carregarDados = async () => {
    setIsLoading(true)
    try {
      // Buscar dados da empresa
      const empresasResponse = await fetch('/api/empresas')
      const empresasData = await empresasResponse.json()
      
      if (empresasData.success) {
        const empresaEncontrada = empresasData.data.find((emp: Empresa) => emp.cnpj === cnpj)
        setEmpresa(empresaEncontrada)
      }

      // Buscar clientes da empresa
      const clientesResponse = await fetch(`/api/clientes?empresaCnpj=${cnpj}`)
      const clientesData = await clientesResponse.json()
      
      if (clientesData.success) {
        setClientes(clientesData.data)
      }

      // Buscar vendas da empresa
      const vendasResponse = await fetch(`/api/vendas?empresaCnpj=${cnpj}`)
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

  const calcularTotalCashback = () => {
    return clientes.reduce((total, cliente) => total + parseFloat(cliente.saldoCashback), 0)
  }

  const calcularCashbackUsado = () => {
    return vendas.reduce((total, venda) => total + parseFloat(venda.cashbackUsado), 0)
  }

  const calcularCashbackGerado = () => {
    return vendas.reduce((total, venda) => total + parseFloat(venda.valorCashback), 0)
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados da empresa...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header da empresa */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {empresa?.nomeFantasia || 'Empresa'}
              </h2>
              <p className="text-gray-600">{empresa?.razaoSocial}</p>
              <p className="text-sm text-gray-500">CNPJ: {cnpj}</p>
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
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Menu Principal
              </button>
            </div>
          </div>
        </div>

        {/* Cards de estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-700 mb-2">Clientes Ativos</h3>
              <p className="text-3xl font-bold text-blue-600">{clientes.length}</p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-700 mb-2">Cashback Total em Circulação</h3>
              <p className="text-3xl font-bold text-green-600">
                {formatCurrency(calcularTotalCashback())}
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-700 mb-2">Cashback Utilizado</h3>
              <p className="text-3xl font-bold text-orange-600">
                {formatCurrency(calcularCashbackUsado())}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('clientes')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'clientes'
                    ? 'border-green-500 text-green-600 bg-green-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Clientes ({clientes.length})
              </button>
              <button
                onClick={() => setActiveTab('vendas')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'vendas'
                    ? 'border-green-500 text-green-600 bg-green-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Histórico de Vendas ({vendas.length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'clientes' ? (
              <div className="space-y-4">
                {clientes.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Nenhum cliente cadastrado</p>
                  </div>
                ) : (
                  clientes.map((cliente) => (
                    <div key={cliente.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {cliente.nome || 'Cliente sem nome'}
                          </h4>
                          <p className="text-sm text-gray-500">Celular: {cliente.celular}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600">
                            {formatCurrency(cliente.saldoCashback)}
                          </p>
                          <p className="text-xs text-gray-500">Saldo disponível</p>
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
                    <p className="text-gray-500">Nenhuma venda registrada</p>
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
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            Cliente: {venda.cliente.nome || 'Sem nome'} ({venda.cliente.celular})
                          </p>
                          <p className="text-sm text-gray-500 mb-3">
                            {formatDate(venda.dataVenda)}
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500 block">Valor da venda:</span>
                              <p className="font-medium">{formatCurrency(venda.valorVenda)}</p>
                            </div>
                            <div>
                              <span className="text-gray-500 block">Cashback gerado:</span>
                              <p className="font-medium text-green-600">+{formatCurrency(venda.valorCashback)}</p>
                            </div>
                            {parseFloat(venda.cashbackUsado) > 0 && (
                              <div>
                                <span className="text-gray-500 block">Cashback usado:</span>
                                <p className="font-medium text-red-600">-{formatCurrency(venda.cashbackUsado)}</p>
                              </div>
                            )}
                            <div>
                              <span className="text-gray-500 block">Líquido:</span>
                              <p className="font-medium text-blue-600">
                                {formatCurrency(parseFloat(venda.valorCashback) - parseFloat(venda.cashbackUsado))}
                              </p>
                            </div>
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

        {/* Resumo geral */}
        <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo Geral</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-500">Total Cashback Gerado</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(calcularCashbackGerado())}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Total Cashback Usado</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(calcularCashbackUsado())}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Cashback em Circulação</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(calcularTotalCashback())}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}