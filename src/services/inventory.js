// src/services/inventory.js
// Persistência simples por usuário/estabelecimento, via adaptador (memória por padrão).
// Recursos: produtos (dedupe), compras/devoluções (afetam estoque), histórico de preço,
// min/max, fornecedores, edição/remoção de compras/devoluções, variação de preço.

import { toBase, priceToBase, normalizeUnit } from '@/lib/units'
import { getJSON, setJSON } from '@/services/storage'

// ---------- helpers de storage ----------
const K = {
  products:     (u, e) => `inv:${u}:${e}:products`,
  usageDays:    (u, e) => `inv:${u}:${e}:usageDays`,
  purchases:    (u, e) => `inv:${u}:${e}:purchases`,
  returns:      (u, e) => `inv:${u}:${e}:returns`,
  suppliers:    (u, e) => `inv:${u}:${e}:suppliers`,
  priceHistory: (u, e) => `inv:${u}:${e}:priceHistory`,
}

function load(key, def = []) { return getJSON(key, def) }
function save(key, val) { setJSON(key, val) }
function uid() {
  return (crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2))
}

// ---------- normalização / dedupe ----------
function normStr(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}
function productKey(p) {
  // chave de dedupe: nome + marca + unidade base
  return [
    normStr(p.name),
    normStr(p.brand || ''),
    normalizeUnit(p.unit || 'kg'),
  ].join('|')
}

// ========== FORNECEDORES ==========
export function listSuppliers(userId, estId) {
  return load(K.suppliers(userId, estId), [])
}
export function saveSupplier(userId, estId, payload) {
  const items = listSuppliers(userId, estId)
  if (payload.id) {
    const i = items.findIndex(x => x.id === payload.id)
    if (i >= 0) items[i] = { ...items[i], ...payload }
    else items.push({ ...payload })
  } else {
    const nk = normStr(payload.name)
    const exists = items.find(x => normStr(x.name) === nk)
    if (exists) {
      Object.assign(exists, { ...payload, id: exists.id })
    } else {
      items.push({ id: uid(), ...payload })
    }
  }
  save(K.suppliers(userId, estId), items)
  return items
}
export function deleteSupplier(userId, estId, id) {
  save(K.suppliers(userId, estId), listSuppliers(userId, estId).filter(s => s.id !== id))
}

// ========== PRODUTOS ==========
export function listProducts(userId, estId) {
  return load(K.products(userId, estId), [])
}

/**
 * saveProduct com prevenção de duplicatas.
 * - Mescla com existente se a "chave" (nome+marca+unidade base) coincidir.
 * - Suporta campos extras (brand, type, sku/barcode, min/max, etc.)
 */
export function saveProduct(userId, estId, payload) {
  const items = listProducts(userId, estId)
  const nk = productKey(payload)

  if (payload.id) {
    const idx = items.findIndex(x => x.id === payload.id)
    if (idx >= 0) {
      items[idx] = { ...items[idx], ...payload }
    } else {
      const dupIdx = items.findIndex(x => productKey(x) === nk)
      if (dupIdx >= 0) {
        items[dupIdx] = { ...items[dupIdx], ...payload, id: items[dupIdx].id }
      } else {
        items.push({ id: uid(), ...payload })
      }
    }
  } else {
    const dup = items.find(x => productKey(x) === nk)
    if (dup) {
      Object.assign(dup, {
        ...payload,
        id: dup.id,
        name: payload.name || dup.name,
        brand: payload.brand ?? dup.brand,
        unit: payload.unit || dup.unit,
        avgCost: payload.avgCost ?? dup.avgCost ?? 0,
        opening: payload.opening ?? dup.opening,
        packSize: payload.packSize ?? dup.packSize,
        minStock: payload.minStock ?? dup.minStock,
        maxStock: payload.maxStock ?? dup.maxStock,
        type: payload.type ?? dup.type ?? 'ingredient',
        sku: payload.sku ?? dup.sku,
        barcode: payload.barcode ?? dup.barcode,
        lastSupplierId: payload.lastSupplierId ?? dup.lastSupplierId,
      })
    } else {
      items.push({
        id: uid(),
        type: 'ingredient',
        avgCost: 0,
        ...payload,
      })
    }
  }
  save(K.products(userId, estId), items)
  return items
}

export function deleteProduct(userId, estId, id) {
  const items = listProducts(userId, estId).filter(x => x.id !== id)
  save(K.products(userId, estId), items)
}

// ========== USO / CONSUMO DIÁRIO ==========
export function listUsageDays(userId, estId) {
  return load(K.usageDays(userId, estId), [])
}
export function addUsageDay(userId, estId, usageDay /* {date, notes, entries:[{productId, qty, unit, fullPack}]} */) {
  const days = listUsageDays(userId, estId)
  days.push({ id: uid(), createdAt: Date.now(), ...usageDay })
  save(K.usageDays(userId, estId), days)
}

// ========== COMPRAS ==========
export function listPurchases(userId, estId) {
  return load(K.purchases(userId, estId), [])
}

/**
 * purchase: {
 *   date, supplierId?, supplierName?, invoice?, notes?,
 *   items: [{productId, qty, unit, unitPrice?, totalPrice?}]
 * }
 */
export function addPurchase(userId, estId, purchase) {
  const purchases = listPurchases(userId, estId)
  const products = listProducts(userId, estId)
  const map = new Map(products.map(p => [p.id, p]))

  // custo médio ponderado precisa do estoque atual
  const stockNow = computeStock(userId, estId)
  const normalizedItems = []

  for (const raw of (purchase.items || [])) {
    const p = map.get(raw.productId)
    if (!p) continue

    const base = p.unit || 'kg'
    const qtyBase = toBase(raw.qty, raw.unit, base)

    // calcula unitPrice a partir de totalPrice se necessário
    let unitPrice = Number(raw.unitPrice || 0)
    const totalPrice = Number(raw.totalPrice || 0)
    if ((!unitPrice || unitPrice <= 0) && totalPrice > 0 && qtyBase > 0) {
      unitPrice = totalPrice / Number(raw.qty || 1)
    }

    const priceBase = priceToBase(unitPrice, raw.unit, base)

    const s = stockNow.get(p.id) || { qtyBase: 0, avgCost: p.avgCost || 0 }
    const oldQty = Number(s.qtyBase || 0)
    const oldAvg = Number(s.avgCost || p.avgCost || 0)
    const newAvg = (oldQty + qtyBase) > 0
      ? ((oldQty * oldAvg) + (qtyBase * priceBase)) / (oldQty + qtyBase)
      : priceBase

    p.avgCost = Number(newAvg) || 0
    if (purchase.supplierId) p.lastSupplierId = purchase.supplierId

    normalizedItems.push({
      productId: raw.productId,
      qty: Number(raw.qty || 0),
      unit: normalizeUnit(raw.unit || base),
      unitPrice: Number(unitPrice || 0),
      totalPrice: totalPrice > 0 ? totalPrice : undefined,
    })
  }

  save(K.products(userId, estId), Array.from(map.values()))

  const row = {
    id: uid(),
    createdAt: Date.now(),
    ...purchase,
    items: normalizedItems,
  }
  purchases.push(row)
  save(K.purchases(userId, estId), purchases)

  const ph = load(K.priceHistory(userId, estId), [])
  for (const it of normalizedItems) {
    ph.push({
      id: uid(),
      productId: it.productId,
      date: purchase.date,
      supplierId: purchase.supplierId || null,
      supplierName: purchase.supplierName || null,
      unit: it.unit,
      unitPrice: Number(it.unitPrice || 0),
      source: 'purchase',
    })
  }
  save(K.priceHistory(userId, estId), ph)

  return row
}

export function updatePurchase(userId, estId, id, patch) {
  const list = listPurchases(userId, estId)
  const idx = list.findIndex(x => x.id === id)
  if (idx < 0) return null
  const merged = { ...list[idx], ...patch }
  list[idx] = merged
  save(K.purchases(userId, estId), list)

  if (patch.items) {
    const ph = load(K.priceHistory(userId, estId), [])
    for (const it of (patch.items || [])) {
      ph.push({
        id: uid(),
        productId: it.productId,
        date: merged.date,
        supplierId: merged.supplierId || null,
        supplierName: merged.supplierName || null,
        unit: it.unit,
        unitPrice: Number(it.unitPrice || 0),
        source: 'purchase_edit',
      })
    }
    save(K.priceHistory(userId, estId), ph)
  }
  return merged
}
export function deletePurchase(userId, estId, id) {
  const list = listPurchases(userId, estId).filter(x => x.id !== id)
  save(K.purchases(userId, estId), list)
}

// ========== DEVOLUÇÕES ==========
export function listReturns(userId, estId) {
  return load(K.returns(userId, estId), [])
}
/**
 * ret: { date, reason, notes?, items:[{productId, qty, unit}] }
 * - baixa estoque; não altera custo médio
 */
export function addReturn(userId, estId, ret) {
  const returns = listReturns(userId, estId)
  const row = { id: uid(), createdAt: Date.now(), ...ret }
  returns.push(row)
  save(K.returns(userId, estId), returns)
  return row
}
export function updateReturn(userId, estId, id, patch) {
  const list = listReturns(userId, estId)
  const idx = list.findIndex(x => x.id === id)
  if (idx < 0) return null
  const merged = { ...list[idx], ...patch }
  list[idx] = merged
  save(K.returns(userId, estId), list)
  return merged
}
export function deleteReturn(userId, estId, id) {
  const list = listReturns(userId, estId).filter(x => x.id !== id)
  save(K.returns(userId, estId), list)
}

// ========== RELATÓRIO SEMANAL (básico) ==========
export function getWeeklyReport(userId, estId, { start, end }) {
  const products = listProducts(userId, estId)
  const usages = listUsageDays(userId, estId)
  const purchases = listPurchases(userId, estId)

  const inRange = (d) => (!start || d >= start) && (!end || d <= end)

  const byId = new Map(products.map(p => [p.id, {
    product: p, consumoBase: 0, comprasBase: 0, unitBase: p.unit || 'kg'
  }]))

  // consumo
  for (const day of usages) {
    if (!inRange(day.date)) continue
    for (const e of (day.entries || [])) {
      const r = byId.get(e.productId); if (!r) continue
      const p = r.product
      const base = p.unit || 'kg'
      const qtyBase = e.fullPack && p.packSize?.qty
        ? toBase(p.packSize.qty, p.packSize.unit || base, base)
        : toBase(e.qty, e.unit || base, base)
      r.consumoBase += Number(qtyBase || 0)
    }
  }

  // compras
  for (const purch of purchases) {
    if (!inRange(purch.date)) continue
    for (const it of (purch.items || [])) {
      const r = byId.get(it.productId); if (!r) continue
      const base = r.unitBase
      r.comprasBase += toBase(it.qty, it.unit, base)
    }
  }

  // saldo atual e sugestão simples
  const stockMap = computeStock(userId, estId)
  const out = []
  for (const [id, v] of byId) {
    const s = stockMap.get(id) || { qtyBase: 0, unitBase: v.unitBase, avgCost: v.product.avgCost || 0 }
    const maxBase = v.product.maxStock?.qty
      ? toBase(v.product.maxStock.qty, v.product.maxStock.unit || v.unitBase, v.unitBase)
      : null
    const suggestionBase = maxBase != null ? Math.max(0, maxBase - (s.qtyBase || 0)) : 0
    out.push({
      product: v.product,
      unitBase: v.unitBase,
      consumoBase: v.consumoBase,
      comprasBase: v.comprasBase,
      saldoBase: s.qtyBase || 0,
      avgCost: s.avgCost || 0,
      suggestionBase,
    })
  }
  return out
}

// ========== HISTÓRICO DE PREÇO / ANÁLISE ==========
export function listPriceHistory(userId, estId, { productId, supplierId } = {}) {
  const all = load(K.priceHistory(userId, estId), [])
  return all.filter(ph =>
    (!productId || ph.productId === productId) &&
    (!supplierId || ph.supplierId === supplierId)
  )
}
export function getPriceStats(userId, estId, { productId, supplierId } = {}) {
  const rows = listPriceHistory(userId, estId, { productId, supplierId })
  if (!rows.length) return { count: 0, last: null, min: null, max: null, avg: null, variation: null }
  const prices = rows.map(r => Number(r.unitPrice || 0)).filter(n => Number.isFinite(n))
  const last = rows[rows.length - 1]
  const prev = rows.length > 1 ? rows[rows.length - 2] : null
  const variation = prev ? (Number(last.unitPrice) - Number(prev.unitPrice)) : null
  return {
    count: prices.length,
    last,
    min: Math.min(...prices),
    max: Math.max(...prices),
    avg: prices.reduce((s, n) => s + n, 0) / prices.length,
    variation, // R$ (último - penúltimo)
  }
}

// ========== ESTOQUE ATUAL (derivado) ==========
export function computeStock(userId, estId) {
  const products  = listProducts(userId, estId)
  const usages    = listUsageDays(userId, estId)
  const purchases = listPurchases(userId, estId)
  const returns   = listReturns(userId, estId)

  const map = new Map(products.map(p => [p.id, {
    qtyBase: 0,
    unitBase: p.unit || 'kg',
    avgCost: Number(p.avgCost || 0),
    product: p,
  }]))

  // abertura
  for (const p of products) {
    const base = p.unit || 'kg'
    const openingBase = toBase(p.opening?.qty || 0, p.opening?.unit || base, base)
    const entry = map.get(p.id); if (!entry) continue
    entry.qtyBase += openingBase
  }

  // compras (somam)
  for (const purch of purchases) {
    for (const it of (purch.items || [])) {
      const entry = map.get(it.productId); if (!entry) continue
      entry.qtyBase += toBase(it.qty, it.unit, entry.unitBase)
    }
  }

  // devoluções (baixam)
  for (const ret of returns) {
    for (const it of (ret.items || [])) {
      const entry = map.get(it.productId); if (!entry) continue
      entry.qtyBase -= toBase(it.qty, it.unit, entry.unitBase)
    }
  }

  // consumo diário (baixam)
  for (const day of usages) {
    for (const e of (day.entries || [])) {
      const entry = map.get(e.productId); if (!entry) continue
      const p = entry.product
      const base = entry.unitBase
      const qtyBase = e.fullPack && p.packSize?.qty
        ? toBase(p.packSize.qty, p.packSize.unit || base, base)
        : toBase(e.qty, e.unit || base, base)
      entry.qtyBase -= Number(qtyBase || 0)
    }
  }

  // remove referencia a product
  for (const [id, v] of map) {
    delete v.product
    map.set(id, v)
  }
  return map
}
