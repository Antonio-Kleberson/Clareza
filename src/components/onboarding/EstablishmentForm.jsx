import React, { useState } from 'react'
import { findAddressByCEP } from '@/lib/cep'
import { isValidCEP, isValidCPFOrCNPJ } from '@/lib/validators'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function EstablishmentForm({ onSubmit }) {
  const [loadingCep, setLoadingCep] = useState(false)
  const [form, setForm] = useState({
    name: '',
    document: '',
    phone: '',
    email: '',
    cep: '',
    street: '',
    number: '',
    neighborhood: '',
    city: '',
    state: '',
    complement: '',
  })
  const [errors, setErrors] = useState({})

  const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const inputBase =
    'w-full border rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'

  const handleFindCep = async () => {
    const cep = form.cep
    if (!isValidCEP(cep)) {
      setErrors(e => ({ ...e, cep: 'CEP inválido (8 dígitos)' }))
      return
    }
    try {
      setLoadingCep(true)
      const addr = await findAddressByCEP(cep)
      setField('street', addr.street)
      setField('neighborhood', addr.neighborhood)
      setField('city', addr.city)
      setField('state', addr.state)
      setErrors(e => ({ ...e, cep: undefined }))
    } catch (e) {
      setErrors(prev => ({ ...prev, cep: e.message || 'Falha ao buscar CEP' }))
    } finally {
      setLoadingCep(false)
    }
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Informe o nome do estabelecimento'
    if (form.document && !isValidCPFOrCNPJ(form.document)) e.document = 'CNPJ/CPF inválido'
    if (form.cep && !isValidCEP(form.cep)) e.cep = 'CEP inválido'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'E-mail inválido'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (evt) => {
    evt.preventDefault()
    if (!validate()) return
    onSubmit?.({
      name: form.name.trim(),
      document: form.document.replace(/\D/g, '') || null,
      phone: form.phone || null,
      email: form.email || null,
      address: {
        cep: form.cep || null,
        street: form.street || null,
        number: form.number || null,
        neighborhood: form.neighborhood || null,
        city: form.city || null,
        state: form.state || null,
        complement: form.complement || null,
      },
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dados do Estabelecimento</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nome *</label>
            <input
              className={inputBase}
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Ex.: Padaria Bom Sabor"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">CNPJ/CPF (opcional)</label>
              <input
                className={inputBase}
                value={form.document}
                onChange={(e) => setField('document', e.target.value)}
                placeholder="00.000.000/0000-00 ou 000.000.000-00"
              />
              {errors.document && <p className="text-xs text-red-600 mt-1">{errors.document}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Telefone (opcional)</label>
              <input
                className={inputBase}
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                placeholder="(00) 00000-0000"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">E-mail (opcional)</label>
            <input
              className={inputBase}
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="contato@exemplo.com"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-1">
              <label className="block text-sm font-medium mb-1">CEP</label>
              <div className="flex gap-2">
                <input
                  className={inputBase}
                  value={form.cep}
                  onChange={(e) => setField('cep', e.target.value)}
                  placeholder="00000-000"
                />
                <Button type="button" onClick={handleFindCep} disabled={loadingCep}>
                  {loadingCep ? 'Buscando…' : 'Buscar'}
                </Button>
              </div>
              {errors.cep && <p className="text-xs text-red-600 mt-1">{errors.cep}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Rua</label>
              <input
                className={inputBase}
                value={form.street}
                onChange={(e) => setField('street', e.target.value)}
                placeholder="Rua / Avenida"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-1">
              <label className="block text-sm font-medium mb-1">Número</label>
              <input
                className={inputBase}
                value={form.number}
                onChange={(e) => setField('number', e.target.value)}
                placeholder="nº"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Bairro</label>
              <input
                className={inputBase}
                value={form.neighborhood}
                onChange={(e) => setField('neighborhood', e.target.value)}
                placeholder="Bairro"
              />
            </div>
            <div className="md:col-span-1">
              <label className="block text-sm font-medium mb-1">UF</label>
              <input
                className={inputBase}
                value={form.state}
                onChange={(e) => setField('state', e.target.value.toUpperCase().slice(0, 2))}
                placeholder="UF"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Cidade</label>
              <input
                className={inputBase}
                value={form.city}
                onChange={(e) => setField('city', e.target.value)}
                placeholder="Cidade"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Complemento</label>
              <input
                className={inputBase}
                value={form.complement}
                onChange={(e) => setField('complement', e.target.value)}
                placeholder="Sala, bloco… (opcional)"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" className="w-full">Salvar estabelecimento</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
