// src/pages/Reports.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'

export default function ReportsPage() {
  return (
    <div>
      <Helmet>
        <title>Relatórios - Clareza</title>
        <meta
          name="description"
          content="Acesse relatórios detalhados sobre o desempenho do seu negócio."
        />
      </Helmet>
      <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
      <p className="text-gray-600 mt-2">
        Visualize relatórios de CMV, fiado, despesas e muito mais.
      </p>
    </div>
  )
}
