// src/lib/units.js
export const UNITS = ['kg', 'g', 'L', 'mL', 'un']

export function normalizeUnit(u) {
  const s = String(u || '').trim()
  if (!s) return 'kg'
  // aceita variações comuns
  const m = s.toLowerCase()
  if (m === 'ml' || m === 'mililitro' || m === 'mililitros') return 'mL'
  if (m === 'l' || m === 'litro' || m === 'litros') return 'L'
  if (m === 'g' || m === 'grama' || m === 'gramas') return 'g'
  if (m === 'kg' || m === 'quilo' || m === 'quilos') return 'kg'
  if (m === 'un' || m === 'unid' || m === 'unidade' || m === 'unidades' || m === 'und') return 'un'
  // se já estiver certo, mantém
  if (UNITS.includes(s)) return s
  // fallback conservador
  return s
}

export function toBase(qty, from, base) {
  const n = Number(qty || 0)
  if (!Number.isFinite(n)) return 0
  const f = normalizeUnit(from)
  const b = normalizeUnit(base)
  if (f === b) return n

  // massa
  if (b === 'kg' && f === 'g') return n / 1000
  if (b === 'g'  && f === 'kg') return n * 1000

  // volume
  if (b === 'L'  && f === 'mL') return n / 1000
  if (b === 'mL' && f === 'L')  return n * 1000

  // unidade
  if (b === 'un' && f === 'un') return n

  // famílias diferentes: mantém
  return n
}

export function priceToBase(unitPrice, from, base) {
  const p = Number(unitPrice || 0)
  if (!Number.isFinite(p)) return 0
  const f = normalizeUnit(from)
  const b = normalizeUnit(base)
  if (f === b) return p

  // massa
  if (b === 'kg' && f === 'g') return p * 1000
  if (b === 'g'  && f === 'kg') return p / 1000

  // volume
  if (b === 'L'  && f === 'mL') return p * 1000
  if (b === 'mL' && f === 'L')  return p / 1000

  // unidade
  if (b === 'un' && f === 'un') return p

  // famílias diferentes: conserva
  return p
}
