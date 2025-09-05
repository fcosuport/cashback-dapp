'use client'

import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center space-y-8">
        <div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Cashback DApp
          </h1>
          <p className="text-xl text-gray-600">
            Sistema de cashback descentralizado
          </p>
        </div>
        
        <div className="space-y-4">
          <Link 
            href="/usuario"
            className="block w-80 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors shadow-lg text-center"
          >
            App do Usuário
          </Link>
          
          <Link 
            href="/comerciante"
            className="block w-80 bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors shadow-lg text-center"
          >
            App do Comerciante
          </Link>

          <Link 
            href="/pdv"
            className="block w-80 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors shadow-lg text-center"
          >
            PDV - Mercadinho Amazonas
          </Link>
        </div>

        <div className="mt-8 text-sm text-gray-500">
          <p>Demonstração para Hackathon Stellar</p>
        </div>
      </div>
    </div>
  )
}