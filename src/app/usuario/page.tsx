'use client'

import Link from 'next/link'
import { useState } from 'react'
import LoginUsuario from '@/components/LoginUsuario'
import DashboardUsuario from '@/components/DashboardUsuario'

export default function UsuarioPage() {
  const [celular, setCelular] = useState<string>('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const handleLogin = (celularLogin: string) => {
    setCelular(celularLogin)
    setIsLoggedIn(true)
  }

  const handleLogout = () => {
    setCelular('')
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
              <Link href="/" className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                Cashback DApp
              </Link>
              <span className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
                App do Usuário
              </span>
            </div>
            
            <nav className="flex space-x-4">
              <Link 
                href="/usuario"
                className="bg-blue-100 text-blue-700 px-3 py-2 rounded-md text-sm font-medium"
              >
                App do Usuário
              </Link>
              
              <Link 
                href="/comerciante"
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                App do Comerciante
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100">
        {!isLoggedIn ? (
          <LoginUsuario onLogin={handleLogin} onBack={handleBack} />
        ) : (
          <DashboardUsuario 
            celular={celular} 
            onLogout={handleLogout}
            onBack={handleBack}
          />
        )}
      </div>
    </div>
  )
}