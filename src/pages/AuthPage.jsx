// src/pages/AuthPage.jsx
import React, { useMemo, useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import logoFull from '@/assets/logo/image.png'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import {
  Package,
  Mail,
  Lock,
  User,
  Chrome,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  Phone,
} from 'lucide-react'
import { useDraftForm } from '@/hooks/useDraftForm'

export default function AuthPage() {
  const { user, signIn, signUp, hasOnboarded } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // lê ?mode=register|login e ?clear=1
  const [mode, setMode] = useState('login')
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const m = params.get('mode')
    const clear = params.get('clear')
    if (m === 'register' || m === 'login') setMode(m)
    if (clear === '1') {
      // limpa o draft quando solicitado (ex.: ao voltar do onboarding)
      clearReg()
      // remove o clear da URL para evitar limpar novamente
      params.delete('clear')
      navigate({ pathname: '/auth', search: `?${params.toString()}` }, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const title = useMemo(() => (mode === 'login' ? 'Entrar' : 'Criar conta'), [mode])
  const isValidEmail = (v) => /\S+@\S+\.\S+/.test(v)

  // —— máscara telefone BR ——
  const onlyDigits = (s) => (s || '').replace(/\D/g, '')
  const formatPhoneBR = (raw) => {
    const d = onlyDigits(raw).slice(0, 11)
    if (d.length <= 10) {
      const p1 = d.slice(0, 2)
      const p2 = d.slice(2, 6)
      const p3 = d.slice(6, 10)
      if (d.length <= 2) return p1
      if (d.length <= 6) return `(${p1}) ${p2}`
      return `(${p1}) ${p2}-${p3}`
    } else {
      const p1 = d.slice(0, 2)
      const p2 = d.slice(2, 7)
      const p3 = d.slice(7, 11)
      return `(${p1}) ${p2}-${p3}`
    }
  }

  // Draft do cadastro (mantém dados ao voltar do onboarding quando NÃO tem clear=1)
  const { state: reg, setState: setReg, clear: clearReg } = useDraftForm(
    'draft_auth_register',
    { name: '', email: '', phone: '', password: '', confirm: '' },
    { debounceMs: 800, throttleToastMs: 3000 }
  )

  // login local
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  useEffect(() => setError(null), [mode])

  const setModeAndQuery = (m) => {
    const qs = new URLSearchParams(location.search)
    qs.set('mode', m)
    qs.delete('clear')
    navigate({ pathname: '/auth', search: `?${qs.toString()}` }, { replace: true })
    setMode(m)
  }

  const submit = async (e) => {
    e.preventDefault()
    setError(null)

    const formEmail = mode === 'register' ? reg.email : loginEmail
    const formPass = mode === 'register' ? reg.password : loginPassword

    if (!isValidEmail((formEmail || '').trim())) return setError('Informe um e-mail válido')

    if (mode === 'register') {
      // Se já está logado e ainda não fez onboarding, segue para o passo de estabelecimento
      if (user && !hasOnboarded) {
        navigate('/onboarding', { replace: true })
        return
      }

      if (!(reg.name || '').trim()) return setError('Informe seu nome')

      const phoneDigits = onlyDigits(reg.phone)
      if (phoneDigits.length < 10) return setError('Informe um WhatsApp/telefone válido (DDD + número)')

      if ((reg.password || '').length < 6) return setError('A senha deve ter pelo menos 6 caracteres')
      if (reg.password !== reg.confirm) return setError('As senhas não conferem')

      try {
        setLoading(true)
        await signUp({
          name: reg.name.trim(),
          email: formEmail.trim(),
          password: reg.password,
        })
        clearReg() // limpa draft após sucesso de criação de conta
        navigate('/onboarding', { replace: true })
      } catch (err) {
        setError(err?.message || 'Falha na autenticação')
      } finally {
        setLoading(false)
      }
      return
    }

    // login
    if (!formPass) return setError('Informe a senha')
    try {
      setLoading(true)
      await signIn({ email: formEmail.trim(), password: formPass })
      navigate(hasOnboarded ? '/dashboard' : '/onboarding', { replace: true })
    } catch (err) {
      setError(err?.message || 'Falha na autenticação')
    } finally {
      setLoading(false)
    }
  }

  const googleSoon = () => alert('Login com Google será adicionado futuramente 😉')

  // 🔙 Corrigido: não depende do histórico (que podia te mandar de volta ao onboarding).
  // Sempre leva para a tela de login vazia.
  const goBack = () => {
    navigate('/auth?mode=login', { replace: true })
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center p-4"
      style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <Helmet><title>{title} - Clareza</title></Helmet>

      <Card className="w-full max-w-md backdrop-blur bg-white/95 relative">
        {mode === 'register' && (
          <div className="absolute left-3 top-3 z-10">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={goBack}
              aria-label="Voltar"
              className="bg-white"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Voltar
            </Button>
          </div>
        )}

        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex items-center justify-center gap-2">
            <img src={logoFull} alt="Clareza" className="h-20" />
          </div>
          <CardTitle className="text-lg">
            {mode === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}
          </CardTitle>
          <CardDescription>
            {mode === 'login'
              ? 'Acesse para continuar gerenciando seu negócio'
              : 'Leva menos de 1 minuto para começar'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-4" onSubmit={submit} noValidate>
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Nome</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <input
                      className="w-full border rounded-md pl-9 pr-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                      placeholder="Seu nome"
                      value={reg.name}
                      onChange={(e) => setReg({ name: e.target.value })}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">WhatsApp / Telefone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <input
                      className="w-full border rounded-md pl-9 pr-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                      placeholder="(99) 99999-9999"
                      value={reg.phone}
                      onChange={(e) => setReg({ phone: formatPhoneBR(e.target.value) })}
                      inputMode="numeric"
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  className="w-full border rounded-md pl-9 pr-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder="voce@email.com"
                  value={mode === 'register' ? reg.email : loginEmail}
                  onChange={(e) =>
                    mode === 'register'
                      ? setReg({ email: e.target.value })
                      : setLoginEmail(e.target.value)
                  }
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="w-full border rounded-md pl-9 pr-10 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder="••••••••"
                  value={mode === 'register' ? reg.password : loginPassword}
                  onChange={(e) =>
                    mode === 'register'
                      ? setReg({ password: e.target.value })
                      : setLoginPassword(e.target.value)
                  }
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2 top-2.5 p-1 rounded hover:bg-gray-100"
                  aria-label={showPass ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPass ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium mb-1">Confirmar senha</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    className="w-full border rounded-md pl-9 pr-10 py-2 bg-white text-gray-900 placeholder-gray-400"
                    placeholder="••••••••"
                    value={reg.confirm}
                    onChange={(e) => setReg({ confirm: e.target.value })}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-2 top-2.5 p-1 rounded hover:bg-gray-100"
                    aria-label={showConfirm ? 'Ocultar confirmação' : 'Mostrar confirmação'}
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {mode === 'login' ? 'Entrando…' : 'Criando…'}
                </span>
              ) : mode === 'login' ? (
                'Entrar'
              ) : (
                'Criar conta'
              )}
            </Button>

            <Button
              type="button"
              onClick={googleSoon}
              variant="secondary"
              className="w-full bg-white text-gray-900 border"
            >
              <Chrome className="h-4 w-4 mr-2" />
              Entrar com Google (em breve)
            </Button>

            <p className="text-center text-sm text-gray-600">
              {mode === 'login' ? (
                <>
                  Não tem conta?{' '}
                  <button
                    type="button"
                    onClick={() => setModeAndQuery('register')}
                    className="text-blue-600 hover:underline"
                  >
                    Criar conta
                  </button>
                </>
              ) : (
                <>
                  Já tem conta?{' '}
                  <button
                    type="button"
                    onClick={() => setModeAndQuery('login')}
                    className="text-blue-600 hover:underline"
                  >
                    Entrar
                  </button>
                </>
              )}
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
