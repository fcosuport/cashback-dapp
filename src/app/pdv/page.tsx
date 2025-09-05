'use client'

import Link from 'next/link'
import { useState } from 'react'
import CadastroCliente from '@/components/CadastroCliente'
import VendaPDV from '@/components/VendaPDV'

export default function PDVPage() {
  const [activeTab, setActiveTab] = useState<'cadastro' | 'venda'>('venda')

  return (
    <div>
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-xl font-semibold text-gray-900 hover:text-purple-600 transition-colors">
                Cashback DApp
              </Link>
              <span className="text-sm text-purple-600 bg-purple-100 px-2 py-1 rounded">
                PDV - Mercadinho Amazonas
              </span>
            </div>
            
            <nav className="flex space-x-4">
              <Link 
                href="/usuario"
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                App do Usuário
              </Link>
              
              <Link 
                href="/comerciante"
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                App do Comerciante
              </Link>

              <span className="bg-purple-100 text-purple-700 px-3 py-2 rounded-md text-sm font-medium">
                PDV
              </span>
            </nav>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Empresa Info */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900">MERCADINHO AMAZONAS</h2>
              <p className="text-gray-600">CNPJ: 12345678000100</p>
              <p className="text-sm text-purple-600 mt-2">Sistema PDV - Cashback DApp</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="border-b border-gray-200">
              <nav className="flex">
                <button
                  onClick={() => setActiveTab('cadastro')}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'cadastro'
                      ? 'border-purple-500 text-purple-600 bg-purple-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Cadastrar Cliente
                </button>
                <button
                  onClick={() => setActiveTab('venda')}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'venda'
                      ? 'border-purple-500 text-purple-600 bg-purple-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Realizar Venda
                </button>
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'cadastro' ? (
                <CadastroCliente />
              ) : (
                <VendaPDV />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}