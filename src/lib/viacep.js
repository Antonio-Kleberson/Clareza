// src/lib/viacep.js
export function normalizeCep(value = '') {
  return (value || '').replace(/\D/g, '').slice(0, 8)
}

export function formatCep(value = '') {
  const only = normalizeCep(value)
  if (only.length <= 5) return only
  return `${only.slice(0, 5)}-${only.slice(5)}`
}

/**
 * Busca endereço no ViaCEP.
 * Retorna { street, district, city, state } ou lança Error.
 */
export async function fetchCepAddress(cepDigits) {
  const cep = normalizeCep(cepDigits)
  if (cep.length !== 8) throw new Error('CEP inválido')

  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
  if (!res.ok) throw new Error('Falha ao consultar CEP')

  const data = await res.json()
  if (data.erro) throw new Error('CEP não encontrado')

  return {
    street: data.logradouro || '',
    district: data.bairro || '',
    city: data.localidade || '',
    state: data.uf || '',
  }
}
