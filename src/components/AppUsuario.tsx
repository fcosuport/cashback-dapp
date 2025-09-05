'use client'

import { useState } from 'react'
import LoginUsuario from './LoginUsuario'
import DashboardUsuario from './DashboardUsuario'

interface AppUsuarioProps {
  onBack: () => void
}

// Componente não é mais necessário pois cada app tem sua própria página
export default function AppUsuario({ onBack }: AppUsuarioProps) {
  return null
}