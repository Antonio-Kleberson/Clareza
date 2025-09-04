// src/pages/Products.jsx 
import React from 'react'
import { Helmet } from 'react-helmet-async'
import {
  Card, CardHeader, CardTitle, CardDescription, CardContent,
} from '@/components/ui/card'
import Button from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import InfoTip from '@/components/ui/info-tip'
import PageHeader from '@/components/layout/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FormField from '@/components/ui/FormField'
import { useNavigate } from 'react-router-dom'
import { UNITS, toBase } from '@/lib/units'
import {
  listProducts, saveProduct, deleteProduct,
  computeStock, addUsageDay,
} from '@/services/inventory'
import { Trash2, Edit3 } from 'lucide-react'

/* =========================================================
   Formulário de Produto (edição + criação)
========================================================= */
function ProductForm({ value, setValue, onSave, onCancel, editing }) {
  const form = value
  const setForm = setValue
  const handleChange = (field, val) => setForm({ ...form, [field]: val })
  const onSubmit = (e) => { e.preventDefault(); onSave?.() }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Linha 1: Nome + Marca */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Nome do produto *"
          htmlFor="prod-name"
          hint={
            <>
              Nome para buscas e relatórios (ex.: “Arroz branco”, “Óleo de soja”).<br />
              Unidade/tamanho ficam nos campos abaixo.
            </>
          }
        >
          <input
            id="prod-name"
            type="text"
            placeholder='Ex.: "Arroz branco", "Óleo de soja"...'
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            required
            className="h-10 w-full rounded-md border bg-background px-3"
          />
        </FormField>

        <FormField
          label="Marca"
          htmlFor="prod-brand"
          hint="Opcional. Usado para análise de preço por marca e evitar duplicatas."
        >
          <input
            id="prod-brand"
            type="text"
            placeholder='Ex.: "Tio João", "Coca-Cola"...'
            value={form.brand}
            onChange={(e) => handleChange('brand', e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3"
          />
        </FormField>
      </div>

      {/* Linha 2: Tipo + Unidade base */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Tipo *"
          htmlFor="prod-type"
          hint={
            <>
              <b>Ingrediente</b>: usado em receitas/consumo. <b>Vendável</b>: vendido diretamente (ex.: lata de refrigerante).
            </>
          }
        >
          <select
            id="prod-type"
            value={form.type}
            onChange={(e) => handleChange('type', e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3"
          >
            <option value="ingredient">Ingrediente</option>
            <option value="sellable">Vendável</option>
          </select>
        </FormField>

        <FormField
          label="Unidade base *"
          htmlFor="prod-unit"
          hint={
            <>
              Unidade oficial para CMV/estoque (ex.: arroz em <b>kg</b>, óleo em <b>mL</b>, latas em <b>un</b>).<br />
              Entradas/saídas em outras unidades convertem para a base.
            </>
          }
        >
          <select
            id="prod-unit"
            value={form.unit}
            onChange={(e) => handleChange('unit', e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3"
          >
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </FormField>
      </div>

      {/* Linha 3: SKU + Código de barras */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="SKU"
          htmlFor="prod-sku"
          hint="Opcional. Identificador interno."
        >
          <input
            id="prod-sku"
            type="text"
            value={form.sku}
            onChange={(e) => handleChange('sku', e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3"
            placeholder="Ex.: ARZ-001"
          />
        </FormField>

        <FormField
          label="Código de barras"
          htmlFor="prod-barcode"
          hint="Opcional. Facilita buscas e compras."
        >
          <input
            id="prod-barcode"
            type="text"
            value={form.barcode}
            onChange={(e) => handleChange('barcode', e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3"
            placeholder="EAN/UPC"
          />
        </FormField>
      </div>

      {/* Linha 4: Custo médio + Estoque inicial + Un. estoque */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label="Custo médio (por unidade base)"
          htmlFor="avg-cost"
          hint={
            <>
              Valor médio por <b>1 {form.unit}</b>. Use ponto como separador (ex.: 6.50).<br />
              É recalculado automaticamente por compras futuras.
            </>
          }
        >
          <input
            id="avg-cost"
            type="number"
            step="0.01"
            inputMode="decimal"
            placeholder="ex: 6.50"
            value={form.avgCost}
            onChange={(e) => handleChange('avgCost', e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3"
          />
        </FormField>

        <FormField
          label="Estoque inicial (qtd)"
          htmlFor="opening-qty"
          hint="Quanto você já tem hoje. Ex.: 30 kg → digite 30 e selecione kg ao lado."
        >
          <input
            id="opening-qty"
            type="number"
            step="0.001"
            inputMode="decimal"
            placeholder="ex: 30"
            value={form.opening?.qty}
            onChange={(e) =>
              setForm({ ...form, opening: { ...(form.opening || {}), qty: e.target.value } })
            }
            className="h-10 w-full rounded-md border bg-background px-3"
          />
        </FormField>

        <FormField
          label="Un. do estoque inicial"
          htmlFor="opening-unit"
          hint="Dica: mantenha igual à embalagem para facilitar a conferência."
        >
          <select
            id="opening-unit"
            value={form.opening?.unit || form.unit}
            onChange={(e) =>
              setForm({ ...form, opening: { ...(form.opening || {}), unit: e.target.value } })
            }
            className="h-10 w-full rounded-md border bg-background px-3"
          >
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </FormField>
      </div>

      {/* Linha 5: Embalagem + unidade + checkbox */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <FormField
          label="Embalagem (qtd)"
          htmlFor="pack-qty"
          hint={
            <>
              Tamanho da <b>embalagem padrão</b> (ex.: 30 kg o fardo, 900 mL a garrafa).<br />
              Usado quando marcar “baixar embalagem inteira”.
            </>
          }
        >
          <input
            id="pack-qty"
            type="number"
            step="0.001"
            inputMode="decimal"
            placeholder="ex: 30"
            value={form.packSize?.qty}
            onChange={(e) =>
              setForm({ ...form, packSize: { ...(form.packSize || {}), qty: e.target.value } })
            }
            className="h-10 w-full rounded-md border bg-background px-3"
          />
        </FormField>

        <FormField label="Un. da embalagem" htmlFor="pack-unit">
          <select
            id="pack-unit"
            value={form.packSize?.unit || form.unit}
            onChange={(e) =>
              setForm({ ...form, packSize: { ...(form.packSize || {}), unit: e.target.value } })
            }
            className="h-10 w-full rounded-md border bg-background px-3"
          >
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </FormField>

        <div className="flex items-center gap-2">
          <input
            id="fullPack"
            type="checkbox"
            checked={!!form.fullOnOpen}
            onChange={(e) => setForm({ ...form, fullOnOpen: e.target.checked })}
            className="h-4 w-4"
          />
          <label htmlFor="fullPack" className="text-sm">
            Baixar embalagem inteira ao abrir
          </label>
          <InfoTip side="top" title="Baixar embalagem inteira">
            Ao registrar que abriu uma unidade, o sistema baixa <b>toda a embalagem</b>
            (ex.: 1 garrafa de óleo = 900 mL).
          </InfoTip>
        </div>
      </div>

      {/* Linha 6: Estoque mínimo e máximo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mínimo */}
        <div className="grid grid-cols-12 gap-2 items-end">
          <div className="col-span-7">
            <FormField
              label="Estoque mínimo (qtd)"
              htmlFor="min-qty"
              hint="Quando o saldo ficar abaixo disso, será sinalizado como crítico."
            >
              <input
                id="min-qty"
                type="number"
                step="0.001"
                inputMode="decimal"
                placeholder="ex: 2"
                value={form.minStock?.qty}
                onChange={(e) =>
                  setForm({ ...form, minStock: { ...(form.minStock || {}), qty: e.target.value } })
                }
                className="h-10 w-full rounded-md border bg-background px-3"
              />
            </FormField>
          </div>
          <div className="col-span-5">
            <FormField label="Un." htmlFor="min-unit">
              <select
                id="min-unit"
                value={form.minStock?.unit || form.unit}
                onChange={(e) =>
                  setForm({ ...form, minStock: { ...(form.minStock || {}), unit: e.target.value } })
                }
                className="h-10 w-full rounded-md border bg-background px-3"
              >
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </FormField>
          </div>
        </div>

        {/* Máximo */}
        <div className="grid grid-cols-12 gap-2 items-end">
          <div className="col-span-7">
            <FormField
              label="Estoque máximo (qtd)"
              htmlFor="max-qty"
              hint="Acima disso, será sinalizado como excesso (evita compras desnecessárias)."
            >
              <input
                id="max-qty"
                type="number"
                step="0.001"
                inputMode="decimal"
                placeholder="ex: 10"
                value={form.maxStock?.qty}
                onChange={(e) =>
                  setForm({ ...form, maxStock: { ...(form.maxStock || {}), qty: e.target.value } })
                }
                className="h-10 w-full rounded-md border bg-background px-3"
              />
            </FormField>
          </div>
          <div className="col-span-5">
            <FormField label="Un." htmlFor="max-unit">
              <select
                id="max-unit"
                value={form.maxStock?.unit || form.unit}
                onChange={(e) =>
                  setForm({ ...form, maxStock: { ...(form.maxStock || {}), unit: e.target.value } })
                }
                className="h-10 w-full rounded-md border bg-background px-3"
              >
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </FormField>
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button type="submit" className="sm:w-auto w-full">
          {editing ? 'Salvar alterações' : 'Adicionar item'}
        </Button>
        {editing && (
          <Button type="button" variant="secondary" onClick={onCancel} className="sm:w-auto w-full">
            Cancelar
          </Button>
        )}
      </div>
    </form>
  )
}

/* =========================================================
   Linha do formulário de Consumo
========================================================= */
function ConsumptionRow({ products, value, onChange, onRemove }) {
  const p = products.find(x => x.id === value.productId)

  // UX helpers
  const hasItem = !!value.productId
  const inferredUnit = value.unit || p?.unit || 'kg'
  const isUnitUn = inferredUnit === 'un'
  const step = isUnitUn ? 1 : 0.001
  const qtyDisabled = !hasItem || !!value.fullPack
  const unitDisabled = !hasItem

  return (
    <div className="grid grid-cols-12 gap-2 items-end">
      <div className="col-span-12 sm:col-span-5">
        <FormField
          label={<span className="font-medium">Item</span>}
          htmlFor={`cons-item-${value.id}`}
          hint="Escolha o item do estoque que deseja baixar (consumir)."
        >
          <select
            id={`cons-item-${value.id}`}
            className="w-full border rounded-md px-3 py-2 bg-background"
            value={value.productId || ''}
            onChange={e => onChange({ ...value, productId: e.target.value })}
          >
            <option value="">Selecione…</option>
            {products
              .slice()
              .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt', { sensitivity: 'base' }))
              .map((p2) => (
                <option key={p2.id} value={p2.id}>{p2.name}</option>
              ))}
          </select>
        </FormField>
      </div>

      <div className="col-span-6 sm:col-span-3">
        <FormField
          label={<span className="font-medium">Quantidade</span>}
          htmlFor={`cons-qty-${value.id}`}
          hint={qtyDisabled
            ? (!hasItem ? 'Selecione um item para informar a quantidade.' : 'Marcado como embalagem inteira.')
            : 'Se marcar “Embalagem inteira”, a quantidade é ignorada.'
          }
        >
          <input
            id={`cons-qty-${value.id}`}
            className="w-full border rounded-md px-3 py-2 bg-background disabled:opacity-50"
            type="number"
            step={step}
            min={isUnitUn ? 1 : 0}
            disabled={qtyDisabled}
            value={value.qty ?? ''}
            onChange={e => onChange({
              ...value,
              qty: e.target.value === '' ? '' : (isUnitUn ? Math.max(1, Math.round(Number(e.target.value))) : Number(e.target.value))
            })}
            placeholder={hasItem ? (isUnitUn ? 'ex: 1' : 'ex: 5') : 'selecione um item...'}
            title={!hasItem ? 'Selecione um item primeiro' : (value.fullPack ? 'Quantidade desabilitada (embalagem inteira)' : '')}
          />
        </FormField>
      </div>

      <div className="col-span-6 sm:col-span-2">
        <FormField
          label={<span className="font-medium">Unidade</span>}
          htmlFor={`cons-unit-${value.id}`}
          hint={unitDisabled ? 'Selecione um item primeiro.' : 'Unidade referente à quantidade informada.'}
        >
          <select
            id={`cons-unit-${value.id}`}
            className="w-full border rounded-md px-3 py-2 bg-background disabled:opacity-50"
            disabled={unitDisabled}
            value={inferredUnit}
            onChange={e => onChange({ ...value, unit: e.target.value })}
          >
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </FormField>
      </div>

      <div className="col-span-12 sm:col-span-2">
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!value.fullPack}
            onChange={e => onChange({ ...value, fullPack: e.target.checked })}
          />
          Embalagem inteira
        </label>
        <div className="mt-1">
          <InfoTip title="Emb. inteira (consumo)">
            Use quando você abriu e consumiu uma embalagem completa. O sistema usa o
            tamanho definido no cadastro (ex.: 5kg).
          </InfoTip>
        </div>
        {p?.packSize ? (
          <p className="text-xs text-muted-foreground mt-1">
            Emb.: {p.packSize.qty} {p.packSize.unit}
          </p>
        ) : null}
      </div>

      <div className="col-span-12">
        <Button variant="destructive" onClick={onRemove} className="inline-flex items-center gap-2">
          <Trash2 className="h-4 w-4" /> Remover
        </Button>
      </div>
    </div>
  )
}

/* =========================================================
   Página de Estoque + Consumo
========================================================= */
export default function ProductsPage() {
  const { user, currentEstablishment } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = React.useState('estoque') // 'estoque' | 'consumo'
  const [onlyBelowMin, setOnlyBelowMin] = React.useState(false)

  // dados de estoque
  const [products, setProducts] = React.useState([])
  const [stockMap, setStockMap] = React.useState(new Map())

  const reload = React.useCallback(() => {
    if (!user?.id || !currentEstablishment?.id) {
      setProducts([]); setStockMap(new Map()); return
    }
    const list = listProducts(user.id, currentEstablishment.id)
      .slice()
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt', { sensitivity: 'base' }))
    setProducts(list)
    setStockMap(computeStock(user.id, currentEstablishment.id))
  }, [user, currentEstablishment])

  React.useEffect(() => { reload() }, [reload])

  // ---- CRUD Produto ----
  const emptyProd = React.useMemo(() => ({
    name: '',
    brand: '',
    type: 'ingredient', // 'ingredient' | 'sellable'
    sku: '',
    barcode: '',
    unit: 'kg',
    avgCost: '',
    opening: { qty: '', unit: 'kg' },
    packSize: { qty: '', unit: 'kg' },
    fullOnOpen: false,
    minStock: { qty: '', unit: 'kg' },
    maxStock: { qty: '', unit: 'kg' },
  }), [])
  const [form, setForm] = React.useState(emptyProd)
  const [editingId, setEditingId] = React.useState(null)

  const startEdit = (p) => {
    setForm({
      id: p.id,
      name: p.name || '',
      brand: p.brand || '',
      type: p.type || 'ingredient',
      sku: p.sku || '',
      barcode: p.barcode || '',
      unit: p.unit || 'kg',
      avgCost: p.avgCost ?? '',
      opening: { qty: p.opening?.qty ?? '', unit: p.opening?.unit || p.unit || 'kg' },
      packSize: { qty: p.packSize?.qty ?? '', unit: p.packSize?.unit || p.unit || 'kg' },
      fullOnOpen: !!p.fullOnOpen,
      minStock: { qty: p.minStock?.qty ?? '', unit: p.minStock?.unit || p.unit || 'kg' },
      maxStock: { qty: p.maxStock?.qty ?? '', unit: p.maxStock?.unit || p.unit || 'kg' },
    })
    setEditingId(p.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const cancelEdit = () => { setForm(emptyProd); setEditingId(null) }

  const save = () => {
    if (!user?.id || !currentEstablishment?.id) return
    if (!form.name?.trim()) return alert('Informe o nome do produto')

    // validações rápidas
    const toNum = (v) => (v === '' || v == null ? 0 : Number(v))
    const avg = toNum(form.avgCost)
    const opQty = toNum(form.opening?.qty)
    const packQty = toNum(form.packSize?.qty)
    const minQty = toNum(form.minStock?.qty)
    const maxQty = toNum(form.maxStock?.qty)

    if (avg < 0 || opQty < 0 || packQty < 0) {
      alert('Valores negativos não são permitidos. Ajustei para 0.')
    }
    const safe = (n) => (isNaN(n) || n < 0 ? 0 : n)

    // compara min/max convertendo para unidade base do produto
    const base = form.unit
    const minBase = minQty > 0 ? toBase(minQty, form.minStock?.unit || base, base) : null
    const maxBase = maxQty > 0 ? toBase(maxQty, form.maxStock?.unit || base, base) : null
    if (minBase != null && maxBase != null && minBase > maxBase) {
      alert('O estoque mínimo, convertido para a unidade base, não pode ser maior que o máximo.')
      return
    }

    const payload = {
      id: editingId || undefined,
      name: form.name.trim(),
      brand: form.brand?.trim() || '',
      type: form.type || 'ingredient',
      sku: form.sku?.trim() || '',
      barcode: form.barcode?.trim() || '',
      unit: form.unit,
      avgCost: safe(avg),
      opening: {
        qty: safe(opQty),
        unit: form.opening?.unit || form.unit,
      },
      packSize: (form.packSize?.qty || form.packSize?.qty === 0)
        ? { qty: safe(packQty), unit: form.packSize.unit || form.unit }
        : undefined,
      fullOnOpen: !!form.fullOnOpen,
      minStock: (form.minStock?.qty || form.minStock?.qty === 0)
        ? { qty: safe(minQty), unit: form.minStock?.unit || form.unit } : undefined,
      maxStock: (form.maxStock?.qty || form.maxStock?.qty === 0)
        ? { qty: safe(maxQty), unit: form.maxStock?.unit || form.unit } : undefined,
    }

    // O serviço já faz dedupe (nome+marca+unidade base). Só salvar:
    saveProduct(user.id, currentEstablishment.id, payload)
    cancelEdit()
    reload()
  }

  const remove = (p) => {
    if (!user?.id || !currentEstablishment?.id) return
    if (!confirm(`Excluir o item "${p.name}"?`)) return
    deleteProduct(user.id, currentEstablishment.id, p.id)
    if (editingId === p.id) cancelEdit()
    reload()
  }

  // ---- Consumo diário ----
  const [rows, setRows] = React.useState([
    { id: crypto.randomUUID(), productId: '', qty: '', unit: 'kg', fullPack: false },
  ])
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  const updateRow = (id, patch) => setRows(rs => rs.map(r => r.id === id ? { ...r, ...patch } : r))
  const removeRow = (id) => setRows(rs => rs.filter(r => r.id !== id))
  const addRow = () =>
    setRows(rs => [...rs, { id: crypto.randomUUID(), productId: '', qty: '', unit: 'kg', fullPack: false }])

  const submitConsumption = async (e) => {
    e.preventDefault()
    if (!user?.id || !currentEstablishment?.id) return

    // validação linha a linha
    for (const r of rows) {
      if (!r.productId) continue
      const isFull = !!r.fullPack
      const prod = products.find(p => p.id === r.productId)
      const baseUnit = r.unit || prod?.unit
      const isUn = baseUnit === 'un'
      const q = r.qty === '' ? 0 : Number(r.qty)

      if (!isFull) {
        if (isNaN(q) || q <= 0) {
          alert('Há item com quantidade inválida. Preencha uma quantidade > 0 ou marque "Embalagem inteira".')
          const el = document.getElementById(`cons-qty-${r.id}`)
          el?.focus()
          return
        }
        if (isUn && Math.round(q) !== q) {
          alert('Para unidade "un", a quantidade precisa ser inteira.')
          const el = document.getElementById(`cons-qty-${r.id}`)
          el?.focus()
          return
        }
      }
    }

    const entries = rows
      .map(r => ({ ...r, qty: r.qty === '' ? 0 : Number(r.qty) }))
      .filter(r => r.productId && (r.fullPack || r.qty > 0))
      .map(r => ({ productId: r.productId, qty: r.qty, unit: r.unit, fullPack: !!r.fullPack }))

    if (!entries.length) return alert('Inclua ao menos um item com quantidade.')

    try {
      setSaving(true)
      addUsageDay(user.id, currentEstablishment.id, { date, notes, entries })
      setRows([{ id: crypto.randomUUID(), productId: '', qty: '', unit: 'kg', fullPack: false }])
      setNotes('')
      reload()
      alert('Consumo lançado com sucesso!')
      setTab('estoque')
    } catch (err) {
      console.error(err)
      alert('Falha ao registrar consumo.')
    } finally {
      setSaving(false)
    }
  }

  // helpers UI
  const fmtQty = (q) => {
    if (q == null) return '—'
    if (Math.abs(q) < 1) return Number(q).toFixed(3)
    return Number(q).toLocaleString(undefined, { maximumFractionDigits: 3 })
  }
  const fmtMoney = (v) => `R$ ${Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  // status por produto (usa conversão para unidade base)
  const getStatus = (p, stockEntry) => {
    const unitBase = stockEntry.unitBase || p.unit
    const qty = Number(stockEntry.qtyBase || 0)
    const toBaseSafe = (q, u) => {
      try { return toBase(q, u || unitBase, unitBase) } catch { return Number(q || 0) }
    }
    const min = p.minStock?.qty ? toBaseSafe(p.minStock.qty, p.minStock.unit) : null
    const max = p.maxStock?.qty ? toBaseSafe(p.maxStock.qty, p.maxStock.unit) : null

    if (min != null && qty < min) return { kind: 'low', label: 'Abaixo do mínimo' }
    if (max != null && qty > max) return { kind: 'high', label: 'Acima do máximo' }
    return { kind: 'ok', label: 'OK' }
  }

  // ---------- colunas DataTable ----------
  const columns = [
    {
      key: 'name', header: 'Produto', render: (row) => (
        <>
          <div className="font-medium">{row.name}</div>
          <div className="text-xs text-muted-foreground">
            {row.brand ? <>{row.brand} • </> : null}
            {row.packSize?.qty ? <>Emb.: {row.packSize.qty} {row.packSize.unit} • </> : null}
            {row.fullOnOpen ? 'baixa inteira ao abrir' : null}
          </div>
        </>
      )
    },
    {
      key: 'type', header: 'Tipo', render: (row) => (
        <span className="inline-flex rounded-full px-2 py-0.5 text-xs bg-muted">
          {row.type === 'sellable' ? 'Vendável' : 'Ingrediente'}
        </span>
      )
    },
    { key: 'unit', header: 'Unidade base', render: (row) => (row.unitBase || row.unit) },
    { key: 'saldo', header: 'Saldo', render: (row) => row.saldoFmt },
    { key: 'avgCost', header: 'Custo médio', render: (row) => row.avgCostFmt },
    { key: 'valor', header: 'Valor em estoque', render: (row) => row.valorFmt },
    {
      key: 'status', header: 'Status', render: (row) => (
        <span className={
          row.status.kind === 'low'
            ? 'inline-flex rounded-full px-2 py-0.5 text-xs bg-red-100 text-red-700'
            : row.status.kind === 'high'
              ? 'inline-flex rounded-full px-2 py-0.5 text-xs bg-amber-100 text-amber-700'
              : 'inline-flex rounded-full px-2 py-0.5 text-xs bg-emerald-100 text-emerald-700'
        }>
          {row.status.label}
        </span>
      )
    },
    {
      key: 'actions', header: 'Ações', className: 'w-[340px]', render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigate(`/purchases?productId=${row._raw.id}`)}>
            Comprar
          </Button>
          <Button variant="secondary" onClick={() => startEdit(row._raw)} className="inline-flex items-center gap-2">
            <Edit3 className="h-4 w-4" /> Editar
          </Button>
          <Button variant="destructive" onClick={() => remove(row._raw)} className="inline-flex items-center gap-2">
            <Trash2 className="h-4 w-4" /> Excluir
          </Button>
        </div>
      )
    },
  ]

  const tableData = products.map((p) => {
    const s = stockMap.get(p.id) || { qtyBase: 0, unitBase: p.unit, avgCost: p.avgCost || 0 }
    const valor = (s.qtyBase || 0) * (s.avgCost || 0)
    const status = getStatus(p, s)
    return {
      id: p.id,
      _raw: p,
      name: p.name,
      brand: p.brand,
      type: p.type || 'ingredient',
      unit: p.unit,
      unitBase: s.unitBase,
      saldoFmt: fmtQty(s.qtyBase),
      avgCostFmt: fmtMoney(s.avgCost),
      valorFmt: fmtMoney(valor),
      packSize: p.packSize,
      fullOnOpen: p.fullOnOpen,
      status,
    }
  })

  return (
    <div>
      <Helmet><title>Estoque - Clareza</title></Helmet>

      <PageHeader
        title="Estoque"
        description="Gerencie itens, saldos, unidades e custos médios. Registre o consumo diário para refletir no CMV."
      >
        {/* abas compactas e responsivas */}
        <div className="w-full sm:w-auto">
          <div className="flex gap-1 rounded-xl border bg-muted/30 p-1 sm:inline-flex">
            <button
              className={`flex-1 sm:flex-none rounded-lg px-3 py-1.5 text-xs sm:text-sm transition-colors
                ${tab === 'estoque'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-transparent text-foreground/80 hover:bg-muted'}`}
              onClick={() => setTab('estoque')}
            >
              Itens & Saldos
            </button>

            <button
              className={`flex-1 sm:flex-none rounded-lg px-3 py-1.5 text-xs sm:text-sm transition-colors
                ${tab === 'consumo'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-transparent text-foreground/80 hover:bg-muted'}`}
              onClick={() => setTab('consumo')}
            >
              Registro de consumo
            </button>
          </div>
        </div>
      </PageHeader>

      {tab === 'estoque' ? (
        <>
          <Card className="mb-4">
            <CardHeader>
              <CardTitle>{editingId ? 'Editar produto' : 'Cadastrar novo produto'}</CardTitle>
              <CardDescription>Defina unidade base, marca e (opcional) estoque inicial/custo.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProductForm
                editing={!!editingId}
                value={form}
                setValue={setForm}
                onCancel={cancelEdit}
                onSave={save}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Itens do estoque</CardTitle>
              <CardDescription>Saldos, unidade base e custo médio</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filtros rápidos */}
              <div className="mb-3 flex items-center gap-3">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={onlyBelowMin} onChange={e => setOnlyBelowMin(e.target.checked)} />
                  Apenas abaixo do mínimo
                </label>
              </div>

              <DataTable
                // stickyHeader
                columns={columns}
                data={onlyBelowMin ? tableData.filter(r => r.status.kind === 'low') : tableData}
                rowKey={(row) => row.id}
                empty={{
                  title: 'Nenhum item cadastrado',
                  description: 'Adicione seu primeiro item para começar a controlar o estoque.',
                  action: (
                    <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                      Cadastrar item
                    </Button>
                  ),
                }}
                mobileRender={(row) => (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium">{row.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {row.brand ? <>{row.brand} • </> : null}
                          {row.packSize?.qty ? <>Emb.: {row.packSize.qty} {row.packSize.unit}{' • '}</> : null}
                          {row.fullOnOpen ? 'baixa inteira ao abrir' : ''}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => navigate(`/purchases?productId=${row._raw.id}`)}>
                          Comprar
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => startEdit(row._raw)}>
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => remove(row._raw)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-3 text-xs">
                      <div><span className="text-muted-foreground">Unidade:</span> {row.unitBase || row.unit}</div>
                      <div><span className="text-muted-foreground">Saldo:</span> {row.saldoFmt}</div>
                      <div><span className="text-muted-foreground">Custo:</span> {row.avgCostFmt}</div>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-muted-foreground">Valor estoque:</span> {row.valorFmt}
                      </div>
                      <span className={
                        row.status.kind === 'low'
                          ? 'inline-flex rounded-full px-2 py-0.5 bg-red-100 text-red-700'
                          : row.status.kind === 'high'
                            ? 'inline-flex rounded-full px-2 py-0.5 bg-amber-100 text-amber-700'
                            : 'inline-flex rounded-full px-2 py-0.5 bg-emerald-100 text-emerald-700'
                      }>
                        {row.status.label}
                      </span>
                    </div>
                  </>
                )}
              />
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Registro de consumo diário</CardTitle>
            <CardDescription>Baixa rápida de ingredientes utilizados (impacta CMV)</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={submitConsumption}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FormField
                  label={<span className="font-medium">Data</span>}
                  htmlFor="cons-date"
                  hint="Dia ao qual o consumo se refere (pode lançar dias anteriores)."
                >
                  <input
                    id="cons-date"
                    type="date"
                    className="w-full border rounded-md px-3 py-2 bg-background"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    required
                  />
                </FormField>
                <div className="md:col-span-2">
                  <FormField
                    label={<span className="font-medium">Observações</span>}
                    htmlFor="cons-notes"
                    hint='Opcional. Ex.: “abriu 1 lata de óleo”, “sobrou meia panela de arroz”.'
                  >
                    <input
                      id="cons-notes"
                      className="w-full border rounded-md px-3 py-2 bg-background"
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="Ex.: abriu 1 lata de óleo, sobrou meia panela de arroz…"
                    />
                  </FormField>
                </div>
              </div>

              <div className="space-y-3">
                {rows.map(r => (
                  <ConsumptionRow
                    key={r.id}
                    products={products}
                    value={r}
                    onChange={(v) => updateRow(r.id, v)}
                    onRemove={() => removeRow(r.id)}
                  />
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="button" variant="secondary" onClick={addRow}>
                  Adicionar item
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Salvando…' : 'Salvar consumo'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
