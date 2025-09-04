// src/pages/Expenses.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function ExpensesPage() {
  return (
    <div>
      <Helmet>
        <title>Despesas - Clareza</title>
        <meta name="description" content="Controle todas as despesas do seu estabelecimento." />
      </Helmet>

      <h1 className="text-3xl font-bold text-gray-900">Despesas</h1>
      <p className="text-gray-600 mt-2">
        Lance despesas fixas e variáveis, marque como pagas/pendentes e acompanhe por categoria.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Lançamentos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm">
              Em breve: criar/editar despesas, recorrência mensal e anexos (nota, recibo).
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Categorias e Relatórios</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm">
              Em breve: categorias personalizadas e relatórios por período/categoria.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
