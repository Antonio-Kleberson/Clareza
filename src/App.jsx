// src/App.jsx
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

// páginas e layout
import AuthPage from '@/pages/AuthPage'
import OnboardingPage from '@/pages/OnboardingPage'
import DashboardLayout from '@/components/layout/DashboardLayout'
import Dashboard from '@/pages/Dashboard'
import Sales from '@/pages/Sales'
import Products from '@/pages/Products'
import Customers from '@/pages/Customers'
import Purchases from '@/pages/Purchases'
import Expenses from '@/pages/Expenses'
import Reports from '@/pages/Reports'
import Settings from '@/pages/Settings'
import CashFlow from '@/pages/CashFlow'
import Suppliers from '@/pages/Suppliers'          // 👈 NOVO
import { ToastHost } from '@/components/ui/toast-host'

import { useAuth } from '@/contexts/AuthContext'

export default function App() {
  const { booting, user, hasOnboarded } = useAuth()

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <ToastHost>
      <Helmet>
        <title>Clareza - Gestão para Food Service</title>
        <meta name="description" content="Sistema de gestão simplificado para restaurantes, bares e padarias." />
      </Helmet>

      <Routes future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Route
          path="/"
          element={
            !user ? <Navigate to="/auth" /> : !hasOnboarded ? <Navigate to="/onboarding" /> : <Navigate to="/dashboard" />
          }
        />

        <Route
          path="/auth"
          element={user && hasOnboarded ? <Navigate to="/" /> : <AuthPage />}
        />

        <Route path="/onboarding" element={user ? <OnboardingPage /> : <Navigate to="/auth" />} />

        <Route element={user && hasOnboarded ? <DashboardLayout /> : <Navigate to="/" />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/products" element={<Products />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/purchases" element={<Purchases />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/cash-flow" element={<CashFlow />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/suppliers" element={<Suppliers />} /> {/* 👈 NOVA ROTA */}
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastHost>
  )
}
