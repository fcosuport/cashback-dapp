'use client'

import { useState } from 'react'
import LoginComerciante from './LoginComerciante'
import DashboardComerciante from './DashboardComerciante'

interface AppComercianteProps {
  onBack: () => void
}

// Componente não é mais necessário pois cada app tem sua própria página
export default function AppComerciante({ onBack }: AppComercianteProps) {
  return null
}