// src/pages/Sales.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'

export default function SalesPage() {
  return (
    <div>
      <Helmet>
        <title>Vendas - Clareza</title>
        <meta
          name="description"
          content="Registre e acompanhe as vendas diárias do seu estabelecimento."
        />
      </Helmet>
      <h1 className="text-3xl font-bold text-gray-900">Vendas</h1>
      <p className="text-gray-600 mt-2">
        Registre o fechamento diário das suas vendas e acompanhe os resultados.
      </p>
    </div>
  )
}
