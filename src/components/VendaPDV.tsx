'use client'

import { useState } from 'react'

interface Produto {
  id: string
  nome: string
  valor: number
}

interface ClienteData {
  saldoCashback: number
  nome: string | null
}

export default function VendaPDV() {
  const [nomeProduto, setNomeProduto] = useState('')
  const [valorProduto, setValorProduto] = useState('')
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [celularCliente, setCelularCliente] = useState('')
  const [clienteData, setClienteData] = useState<ClienteData | null>(null)
  const [cashbackUsado, setCashbackUsado] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const EMPRESA_CNPJ = '12345678000100'

  const calcularTotal = () => {
    return produtos.reduce((total, produto) => total + produto.valor, 0)
  }

  const calcularCashback = () => {
    const total = calcularTotal()
    const valorLiquido = total - cashbackUsado // Valor após desconto do cashback usado
    return valorLiquido * 0.02 // 2% sobre o valor líquido
  }

  const gerarNumeroVenda = () => {
    return Math.floor(1000 + Math.random() * 9000).toString()
  }

  const adicionarProduto = () => {
    if (!nomeProduto.trim() || !valorProduto || parseFloat(valorProduto) <= 0) {
      setError('Preencha nome e valor válido do produto')
      return
    }

    const produto: Produto = {
      id: Date.now().toString(),
      nome: nomeProduto.trim(),
      valor: parseFloat(valorProduto)
    }

    setProdutos([...produtos, produto])
    setNomeProduto('')
    setValorProduto('')
    setError('')
  }

  const removerProduto = (id: string) => {
    setProdutos(produtos.filter(p => p.id !== id))
  }

  const buscarCliente = async () => {
    if (celularCliente.length !== 11) {
      setError('Celular deve ter exatamente 11 dígitos')
      return
    }

    setIsLoading(true)
    setError('')
    
    try {
      const response = await fetch(`/api/clientes?empresaCnpj=${EMPRESA_CNPJ}&celular=${celularCliente}`)
      const data = await response.json()

      if (data.success && data.found) {
        setClienteData({
          saldoCashback: parseFloat(data.data.saldoCashback),
          nome: data.data.nome
        })
        setSuccess(`Cliente encontrado: ${data.data.nome || 'Sem nome'}`)
      } else {
        setError('Cliente não encontrado')
        setClienteData(null)
      }
    } catch (error) {
      setError('Erro ao buscar cliente')
      setClienteData(null)
    } finally {
      setIsLoading(false)
    }
  }

  const usarCashback = () => {
    if (!clienteData) {
      setError('Busque o cliente primeiro')
      return
    }

    // Usar máximo 20% do saldo disponível
    const maxUsavel = clienteData.saldoCashback * 0.2
    const valorTotal = calcularTotal()
    
    // Não pode usar mais que o total da compra
    const valorUsado = Math.min(maxUsavel, valorTotal)
    
    setCashbackUsado(valorUsado)
    setError('')
    setSuccess(`Aplicado R$ ${valorUsado.toFixed(2)} de cashback (20% do saldo disponível)`)
  }

  const finalizarVenda = async () => {
    if (produtos.length === 0) {
      setError('Adicione pelo menos um produto')
      return
    }

    if (celularCliente.length !== 11) {
      setError('Informe o celular do cliente')
      return
    }

    if (!clienteData) {
      setError('Busque o cliente primeiro')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const vendaData = {
        numeroVenda: gerarNumeroVenda(),
        valorVenda: calcularTotal(),
        valorCashback: calcularCashback(),
        cashbackUsado: cashbackUsado,
        clienteCelular: celularCliente,
        empresaCnpj: EMPRESA_CNPJ
      }

      const response = await fetch('/api/vendas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(vendaData)
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(`Venda #${vendaData.numeroVenda} finalizada com sucesso!`)
        // Limpar formulário
        setProdutos([])
        setCelularCliente('')
        setClienteData(null)
        setCashbackUsado(0)
      } else {
        setError(data.error || 'Erro ao finalizar venda')
      }
    } catch (error) {
      setError('Erro ao conectar com o servidor')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Realizar Venda</h3>
      
      {/* Adicionar Produto */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-medium text-gray-900 mb-4">Adicionar Produto</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="text"
              value={nomeProduto}
              onChange={(e) => setNomeProduto(e.target.value)}
              placeholder="Nome do produto"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div>
            <input
              type="number"
              step="0.01"
              value={valorProduto}
              onChange={(e) => setValorProduto(e.target.value)}
              placeholder="Valor"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div>
            <button
              type="button"
              onClick={adicionarProduto}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Adicionar
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Produtos */}
      <div className="bg-white border border-gray-200 rounded-lg mb-6">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h4 className="font-medium text-gray-900">Itens da Compra</h4>
        </div>
        <div className="max-h-60 overflow-y-auto">
          {produtos.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500">
              Nenhum produto adicionado
            </div>
          ) : (
            produtos.map((produto) => (
              <div key={produto.id} className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <span className="font-medium">{produto.nome}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-green-600 font-medium">
                    {formatCurrency(produto.valor)}
                  </span>
                  <button
                    onClick={() => removerProduto(produto.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        {produtos.length > 0 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
            <div className="flex justify-between items-center font-semibold text-lg">
              <span>Total:</span>
              <span className="text-green-600">{formatCurrency(calcularTotal())}</span>
            </div>
            <div className="flex justify-between items-center text-sm text-gray-600 mt-1">
              <span>Cashback (2%):</span>
              <span>+{formatCurrency(calcularCashback())}</span>
            </div>
          </div>
        )}
      </div>

      {/* Cliente */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-medium text-gray-900 mb-4">Cliente</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="tel"
              value={celularCliente}
              onChange={(e) => setCelularCliente(e.target.value.replace(/\D/g, '').slice(0, 11))}
              placeholder="Celular do cliente"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div>
            <button
              type="button"
              onClick={buscarCliente}
              disabled={isLoading || celularCliente.length !== 11}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              {isLoading ? 'Buscando...' : 'Buscar Cliente'}
            </button>
          </div>
          <div>
            <button
              type="button"
              onClick={usarCashback}
              disabled={!clienteData || clienteData.saldoCashback === 0}
              className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Usar Cashback (20%)
            </button>
          </div>
        </div>

        {/* Info do Cliente */}
        {clienteData && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Cliente:</span>
                <p className="font-medium">{clienteData.nome || 'Sem nome'}</p>
              </div>
              <div>
                <span className="text-gray-600">Saldo disponível:</span>
                <p className="font-medium text-green-600">{formatCurrency(clienteData.saldoCashback)}</p>
              </div>
              <div>
                <span className="text-gray-600">Cashback sendo usado:</span>
                <p className="font-medium text-orange-600">{formatCurrency(cashbackUsado)}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resumo da Venda */}
      {produtos.length > 0 && clienteData && (
        <div className="bg-white border-2 border-purple-200 rounded-lg p-4 mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">Resumo da Venda</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(calcularTotal())}</span>
            </div>
            <div className="flex justify-between text-orange-600">
              <span>Cashback usado:</span>
              <span>-{formatCurrency(cashbackUsado)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 font-semibold text-lg">
              <span>Total a pagar:</span>
              <span className="text-green-600">{formatCurrency(calcularTotal() - cashbackUsado)}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>Cashback a receber:</span>
              <span>+{formatCurrency(calcularCashback())}</span>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
          {success}
        </div>
      )}

      {/* Finalizar Venda */}
      <button
        onClick={finalizarVenda}
        disabled={isLoading || produtos.length === 0 || !clienteData}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-4 px-4 rounded-lg transition-colors text-lg"
      >
        {isLoading ? 'Finalizando...' : 'Finalizar Venda'}
      </button>
    </div>
  )
}