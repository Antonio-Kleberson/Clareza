// src/pages/Settings.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const doLogout = async () => {
    try {
      await signOut()
      navigate('/auth', { replace: true })
    } catch (e) {
      console.error(e)
      // aqui você pode disparar um toast se quiser
      alert('Erro ao sair. Tente novamente.')
    }
  }

  return (
    <div>
      <Helmet>
        <title>Configurações - Clareza</title>
      </Helmet>

      <h1 className="text-3xl font-bold tracking-tight mb-4">Configurações</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Minha conta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-sm">
              <div><span className="text-gray-500">Nome:</span> {user?.name || '—'}</div>
              <div><span className="text-gray-500">E-mail:</span> {user?.email || '—'}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sessão</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">Encerrar sua sessão com segurança.</p>
            <Button variant="destructive" onClick={doLogout}>Sair da conta</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
