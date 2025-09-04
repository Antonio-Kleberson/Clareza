// src/pages/CashFlow.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, TrendingDown, TrendingUp } from 'lucide-react'
import { useToast } from '@/components/ui/toast-host'

export default function CashFlowPage() {
  const { toast } = useToast()

  const handleAction = () => {
    toast({
      title: 'Funcionalidade em desenvolvimento',
      description:
        '🚧 Este recurso ainda não foi implementado. Peça no próximo prompt que adicionamos! 🚀',
    })
  }

  return (
    <div>
      <Helmet>
        <title>Fluxo de Caixa - Clareza</title>
        <meta name="description" content="Acompanhe o fluxo de caixa do seu estabelecimento." />
      </Helmet>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Fluxo de Caixa</h1>
        <div className="flex gap-2">
          <Button onClick={handleAction} variant="outline">Exportar (CSV)</Button>
          <Button onClick={handleAction}>Nova Transação</Button>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Atual</CardTitle>
            <DollarSign className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">R$ 7.645,46</div>
            <p className="text-xs text-gray-500">Atualizado hoje</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entradas (Mês)</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 14.110,56</div>
            <p className="text-xs text-gray-500">Total de vendas e recebimentos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saídas (Mês)</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 6.465,10</div>
            <p className="text-xs text-gray-500">Total de despesas e compras</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Transações</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            A tabela com o histórico de movimentações do caixa será implementada aqui.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
