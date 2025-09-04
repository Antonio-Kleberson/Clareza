// src/pages/OnboardingPage.jsx
import React, { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { Building2, MapPin, Loader2, ArrowLeft, Phone } from 'lucide-react'
import logoFull from '@/assets/logo/image.png'

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { addEstablishment } = useAuth()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // campos básicos
  const [name, setName] = useState('')
  const [cep, setCep] = useState('')
  const [street, setStreet] = useState('')
  const [number, setNumber] = useState('')
  const [noNumber, setNoNumber] = useState(false)
  const [complement, setComplement] = useState('')
  const [district, setDistrict] = useState('')
  const [city, setCity] = useState('')
  const [stateUf, setStateUf] = useState('')

  // documento: CNPJ/CPF
  const [docType, setDocType] = useState('CNPJ') // 'CNPJ' | 'CPF'
  const [docNumber, setDocNumber] = useState('')

  // telefone/whatsapp (opcional)
  const [phone, setPhone] = useState('')

  const [cepLoading, setCepLoading] = useState(false)
  const abortRef = useRef(null)
  const debounceRef = useRef(null)
  const lastResolvedCepRef = useRef('')

  // —— utils/máscaras ——
  const onlyDigits = (s) => (s || '').replace(/\D/g, '')

  const formatCep = (raw) => {
    const digits = onlyDigits(raw).slice(0, 8)
    if (digits.length <= 5) return digits
    return `${digits.slice(0, 5)}-${digits.slice(5)}`
  }

  const formatCnpj = (raw) => {
    const d = onlyDigits(raw).slice(0, 14)
    let out = d
    if (d.length > 2) out = d.slice(0, 2) + '.' + d.slice(2)
    if (d.length > 5) out = out.slice(0, 6) + '.' + d.slice(5)
    if (d.length > 8) out = out.slice(0, 10) + '/' + d.slice(8)
    if (d.length > 12) out = out.slice(0, 15) + '-' + d.slice(12)
    return out
  }

  const formatCpf = (raw) => {
    const d = onlyDigits(raw).slice(0, 11)
    let out = d
    if (d.length > 3) out = d.slice(0, 3) + '.' + d.slice(3)
    if (d.length > 6) out = out.slice(0, 7) + '.' + d.slice(6)
    if (d.length > 9) out = out.slice(0, 11) + '-' + d.slice(9)
    return out
  }

  // (99) 9999-9999  ou  (99) 99999-9999
  const formatPhoneBr = (raw) => {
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

  // —— handlers ——
  const onCepChange = (e) => {
    setError(null)
    const formatted = formatCep(e.target.value)
    setCep(formatted)

    const digits = onlyDigits(formatted)
    if (digits.length < 8) {
      lastResolvedCepRef.current = ''
      if (abortRef.current) abortRef.current.abort()
      if (debounceRef.current) clearTimeout(debounceRef.current)
      setCepLoading(false)
      setStreet('')
      setDistrict('')
      setCity('')
      setStateUf('')
    }
  }

  const onUfChange = (e) => {
    const letters = e.target.value.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2)
    setStateUf(letters)
  }

  const onNumberChange = (e) => {
    if (noNumber) return
    const digits = onlyDigits(e.target.value).slice(0, 6)
    setNumber(digits)
  }

  const onDocTypeChange = (e) => {
    const next = e.target.value === 'CPF' ? 'CPF' : 'CNPJ'
    setDocType(next)
    setDocNumber('') // limpa máscara ao trocar tipo
  }

  const onDocChange = (e) => {
    const v = e.target.value
    setDocNumber(docType === 'CNPJ' ? formatCnpj(v) : formatCpf(v))
  }

  const onPhoneChange = (e) => {
    setPhone(formatPhoneBr(e.target.value))
  }

  // —— busca automática de CEP ——
  useEffect(() => {
    const digits = onlyDigits(cep)

    if (abortRef.current) abortRef.current.abort()
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setCepLoading(false)

    if (digits.length !== 8) return
    if (lastResolvedCepRef.current === digits) return

    debounceRef.current = setTimeout(async () => {
      try {
        setError(null)
        setCepLoading(true)

        abortRef.current = new AbortController()
        const resp = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
          signal: abortRef.current.signal,
        })
        if (!resp.ok) throw new Error('Falha ao consultar CEP')

        const data = await resp.json()
        if (data.erro) throw new Error('CEP não encontrado')

        setStreet(data.logradouro ?? '')
        setDistrict(data.bairro ?? '')
        setCity(data.localidade ?? '')
        setStateUf((data.uf ?? '').toUpperCase())

        lastResolvedCepRef.current = digits
      } catch (e) {
        if (e?.name !== 'AbortError') {
          setError(e.message || 'Não foi possível buscar o CEP')
          lastResolvedCepRef.current = ''
        }
      } finally {
        setCepLoading(false)
      }
    }, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      if (abortRef.current) abortRef.current.abort()
    }
  }, [cep])

  // —— submit ——
  const submit = async (e) => {
    e.preventDefault()
    setError(null)

    const cepDigits = onlyDigits(cep)
    const docDigits = onlyDigits(docNumber)

    if (!name.trim()) return setError('Informe o nome do estabelecimento')
    if (docType === 'CNPJ' && docDigits.length !== 14) return setError('Informe um CNPJ válido (14 dígitos)')
    if (docType === 'CPF' && docDigits.length !== 11) return setError('Informe um CPF válido (11 dígitos)')
    if (cepDigits.length !== 8) return setError('Informe um CEP válido com 8 dígitos')
    if (!street.trim()) return setError('Informe a Av./Rua do endereço')
    if (!city.trim()) return setError('Informe a cidade')
    if (!stateUf.trim() || stateUf.trim().length < 2) return setError('UF deve ter 2 letras')
    if (!noNumber && !number.trim()) return setError('Informe o número ou marque "Sem número"')

    try {
      setLoading(true)
      addEstablishment({
        name: name.trim(),
        taxIdType: docType,
        taxId: docDigits,
        phone: onlyDigits(phone), // guarda apenas dígitos
        address: {
          cep: cepDigits,
          street: street.trim(),
          number: noNumber ? 'S/N' : number.trim(),
          complement: complement.trim(),
          district: district.trim(),
          city: city.trim(),
          state: stateUf.trim().toUpperCase(),
        },
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.message || 'Falha ao criar estabelecimento')
    } finally {
      setLoading(false)
    }
  }

  // 🔙 Voltar SEMPRE para o cadastro de usuário e limpar o draft lá (clear=1)
  const goBackToAuth = () => navigate('/auth?mode=register&clear=1', { replace: true })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center p-4">
      <Helmet>
        <title>Configuração do Estabelecimento - Clareza</title>
      </Helmet>

      <Card className="w-full max-w-2xl backdrop-blur bg-white/95 relative">
        <div className="absolute left-3 top-3 z-10">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={goBackToAuth}
            aria-label="Voltar"
            className="bg-white"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Voltar
          </Button>
        </div>

        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex items-center justify-center gap-2">
            <img src={logoFull} alt="Clareza" className="h-12" />
          </div>
          <CardTitle className="text-lg">Configuração Inicial</CardTitle>
          <CardDescription>Cadastre seu estabelecimento para começar</CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-6" onSubmit={submit}>
            {/* Nome */}
            <div>
              <label className="block text-sm font-medium mb-1">Nome do Estabelecimento *</label>
              <input
                className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                placeholder="Ex.: Padaria Central"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="organization"
              />
            </div>

            {/* Documento + Telefone */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Documento *</label>
                <select
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900"
                  value={docType}
                  onChange={onDocTypeChange}
                >
                  <option value="CNPJ">CNPJ</option>
                  <option value="CPF">CPF (sem CNPJ)</option>
                </select>
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium mb-1">{docType} *</label>
                <input
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder={docType === 'CNPJ' ? '00.000.000/0000-00' : '000.000.000-00'}
                  value={docNumber}
                  onChange={onDocChange}
                  inputMode="numeric"
                  required
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium mb-1">Telefone / WhatsApp</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    className="w-full border rounded-md pl-9 pr-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                    placeholder="(88) 99999-9999"
                    value={phone}
                    onChange={onPhoneChange}
                    inputMode="tel"
                    autoComplete="tel"
                  />
                </div>
              </div>
            </div>

            {/* CEP + Rua */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">CEP *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    className="w-full border rounded-md pl-9 pr-9 py-2 bg-white text-gray-900 placeholder-gray-400"
                    placeholder="00000-000"
                    value={cep}
                    onChange={onCepChange}
                    inputMode="numeric"
                    required
                    autoComplete="postal-code"
                  />
                  {cepLoading && (
                    <Loader2 className="absolute right-2 top-2.5 h-4 w-4 animate-spin text-gray-400" />
                  )}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Av./Rua *</label>
                <input
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder="Rua Exemplo"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  required
                  autoComplete="address-line1"
                />
              </div>
            </div>

            {/* Número + S/N + Complemento */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Número</label>
                <input
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder={noNumber ? 'S/N' : '123'}
                  value={noNumber ? 'S/N' : number}
                  onChange={onNumberChange}
                  inputMode="numeric"
                  disabled={noNumber}
                  maxLength={6}
                  autoComplete="address-line2"
                />
              </div>

              <div className="flex items-center pt-6">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noNumber}
                    onChange={(e) => {
                      const checked = e.target.checked
                      setNoNumber(checked)
                      if (checked) setNumber('')
                    }}
                    className="h-4 w-4"
                  />
                  <span className="text-sm text-gray-800">Sem número (S/N)</span>
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Complemento</label>
                <input
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder="Apto, sala, ponto de referência (opcional)"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                />
              </div>
            </div>

            {/* Bairro, Cidade, UF */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Bairro</label>
                <input
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder="Centro"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  autoComplete="address-level3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Cidade *</label>
                <input
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                  placeholder="Sua cidade"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  autoComplete="address-level2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">UF *</label>
                <input
                  className="w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400 uppercase"
                  placeholder="SP"
                  value={stateUf}
                  onChange={onUfChange}
                  maxLength={2}
                  required
                  autoComplete="address-level1"
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? 'Salvando…' : 'Salvar e continuar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
