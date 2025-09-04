// src/pages/Customers.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function CustomersPage() {
  return (
    <div>
      <Helmet>
        <title>Clientes & Fiado - Clareza</title>
        <meta name="description" content="Gerencie seus clientes e o sistema de fiado." />
      </Helmet>

      <h1 className="text-3xl font-bold text-gray-900">Clientes & Fiado</h1>
      <p className="text-gray-600 mt-2">
        Ferramentas para gerenciar seus clientes, limites e contas a receber.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Clientes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm">
              Em breve: cadastro, busca, edição e inativação de clientes.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fiado (Contas a Receber)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm">
              Em breve: lançar fiado, registrar recebimentos e extratos por cliente.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
