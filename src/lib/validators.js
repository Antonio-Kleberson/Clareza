export const onlyDigits = (v) => String(v || '').replace(/\D/g, '')

export function isValidCEP(v) {
  return onlyDigits(v).length === 8
}

// validações mínimas (sem dígito verificador avançado)
export function isValidCPFOrCNPJ(v) {
  const d = onlyDigits(v)
  return d.length === 11 || d.length === 14
}
