'use client'

import Link from 'next/link'
import { useState } from 'react'
import LoginComerciante from '@/components/LoginComerciante'
import DashboardComerciante from '@/components/DashboardComerciante'

export default function ComerciantePage() {
  const [cnpj, setCnpj] = useState<string>('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const handleLogin = (cnpjLogin: string) => {
    setCnpj(cnpjLogin)
    setIsLoggedIn(true)
  }

  const handleLogout = () => {
    setCnpj('')
    setIsLoggedIn(false)
  }

  const handleBack = () => {
    window.location.href = '/'
  }

  return (
    <div>
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-xl font-semibold text-gray-900 hover:text-green-600 transition-colors">
                Cashback DApp
              </Link>
              <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded">
                App do Comerciante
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
                className="bg-green-100 text-green-700 px-3 py-2 rounded-md text-sm font-medium"
              >
                App do Comerciante
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
        {!isLoggedIn ? (
          <LoginComerciante onLogin={handleLogin} onBack={handleBack} />
        ) : (
          <DashboardComerciante 
            cnpj={cnpj} 
            onLogout={handleLogout}
            onBack={handleBack}
          />
        )}
      </div>
    </div>
  )
}