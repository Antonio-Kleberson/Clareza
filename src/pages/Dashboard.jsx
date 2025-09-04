import React from 'react'
import { Helmet } from 'react-helmet-async'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DollarSign,
  Users,
  TrendingUp,
  AlertCircle,
  FileDown,
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'

const salesData = [
  { name: 'Seg', Vendas: 4000, CMV: 2400 },
  { name: 'Ter', Vendas: 3000, CMV: 1398 },
  { name: 'Qua', Vendas: 2000, CMV: 980 },
  { name: 'Qui', Vendas: 2780, CMV: 3908 },
  { name: 'Sex', Vendas: 1890, CMV: 4800 },
  { name: 'Sáb', Vendas: 2390, CMV: 3800 },
  { name: 'Dom', Vendas: 3490, CMV: 4300 },
]

/**
 * @param {{ title: string; value: string; icon: any; description?: string; iconClassName?: string; }} props
 */
const StatCard = ({ title, value, icon: Icon, description, iconClassName = 'text-gray-400' }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className={`h-4 w-4 ${iconClassName}`} />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
    </CardContent>
  </Card>
)

export default function DashboardPage() {
  const { user, currentEstablishment } = useAuth()
  const firstName = user?.name?.split(' ')[0] || ''
  const estabName = currentEstablishment?.name || ''

  const handleFeatureClick = () => {
    alert('🚧 Recurso em desenvolvimento. Peça no próximo prompt que adicionamos! 🚀')
  }

  return (
    <>
      <Helmet>
        <title>Dashboard - Clareza</title>
        <meta
          name="description"
          content="Visão geral do seu negócio com os principais indicadores."
        />
      </Helmet>

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight">Dashboard</h2>
        <Button onClick={handleFeatureClick}>
          <FileDown className="mr-2 h-4 w-4" /> Exportar
        </Button>
      </div>

      {/* Cards de métricas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Receita (Mês)"
          value="R$ 12.234,56"
          description="+20.1% vs. mês passado"
          icon={DollarSign}
          iconClassName="text-green-600 dark:text-green-400"
        />
        <StatCard
          title="Despesas (Mês)"
          value="R$ 4.589,10"
          description="+1.2% vs. mês passado"
          icon={TrendingUp}
          iconClassName="text-red-600 dark:text-red-400"
        />
        <StatCard
          title="Fiado em Aberto"
          value="R$ 1.876,00"
          description="32 clientes com saldo"
          icon={Users}
          iconClassName="text-yellow-600 dark:text-yellow-400"
        />
        <StatCard
          title="Alertas"
          value="3"
          description="2 estoque baixo, 1 conta vence hoje"
          icon={AlertCircle}
          iconClassName="text-orange-600 dark:text-orange-400"
        />
      </div>

      {/* Gráfico + Ações rápidas */}
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Vendas x CMV</CardTitle>
            <CardDescription>Últimos 7 dias</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={salesData}>
                {/* usa tokens de cor p/ claro/escuro */}
                <CartesianGrid stroke="hsl(var(--muted))" strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `R$ ${(value / 1000).toFixed(1)}k`}
                />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Vendas"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={3}
                  dot={{ r: 3, fill: 'hsl(var(--chart-1))' }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="CMV"
                  stroke="hsl(var(--chart-4))"
                  strokeWidth={3}
                  dot={{ r: 3, fill: 'hsl(var(--chart-4))' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
            <CardDescription>Atalhos para as principais tarefas</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Button onClick={handleFeatureClick}>Lançar Venda Diária</Button>
            <Button onClick={handleFeatureClick} variant="secondary">
              Registrar Despesa
            </Button>
            <Button onClick={handleFeatureClick} variant="secondary">
              Nova Compra
            </Button>
            <Button onClick={handleFeatureClick} variant="secondary">
              Adicionar Produto
            </Button>
            <Button onClick={handleFeatureClick} variant="outline">
              Receber Fiado
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
