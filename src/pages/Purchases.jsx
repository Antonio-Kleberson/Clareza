// src/pages/Purchases.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'
import PageHeader from '@/components/layout/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FormField from '@/components/ui/FormField'
import Button from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { UNITS } from '@/lib/units'
import {
  listProducts, addPurchase, listPurchases,
  addReturn, listReturns, listSuppliers,
  updatePurchase, deletePurchase,
} from '@/services/inventory'
import { Trash2, Plus, Save, Edit3 } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useToast } from '@/components/ui/toast-host'
import ConfirmDialog from '@/components/ui/ConfirmDialog'

function useQuery() {
  const { search } = useLocation()
  return React.useMemo(() => new URLSearchParams(search), [search])
}

// pega último preço para (productId, brand?) a partir do histórico de purchases local
function getLastPrice(purchases, productId, brand) {
  for (let i = purchases.length - 1; i >= 0; i--) {
    const pur = purchases[i]
    const it = (pur.items || []).find(x =>
      x.productId === productId &&
      (brand ? (x.brand || '') === (brand || '') : true) &&
      Number(x.unitPrice) > 0
    )
    if (it) return Number(it.unitPrice)
  }
  return null
}

// lista últimas marcas usadas para um produto (dicas do datalist)
function getBrandSuggestions(purchases, productId) {
  const set = new Set()
  purchases.forEach(p => (p.items || []).forEach(it => {
    if (it.productId === productId && it.brand) set.add(it.brand)
  }))
  return Array.from(set).slice(-8)
}

function PurchaseForm({ products, purchases, onSaved }) {
  const { toast } = useToast()
  const q = useQuery()
  const preId = q.get('productId') || ''

  const suppliers = React.useMemo(() => {
    const u = onSaved?.userId, est = onSaved?.estId
    return (u && est) ? listSuppliers(u, est) : []
  }, [onSaved?.userId, onSaved?.estId])

  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10))
  const [supplier, setSupplier] = React.useState('')
  const [invoice, setInvoice] = React.useState('')
  const [notes, setNotes] = React.useState('')
  const [items, setItems] = React.useState([
    { id: crypto.randomUUID(), productId: preId, brand: '', qty: '', unit: (products.find(p => p.id === preId)?.unit || 'kg'), unitPrice: '' }
  ])
  const [saving, setSaving] = React.useState(false)

  const addRow = () => setItems(v => [
    ...v,
    { id: crypto.randomUUID(), productId: '', brand: '', qty: '', unit: 'kg', unitPrice: '' }
  ])
  const rmRow = (id) => setItems(v => v.length > 1 ? v.filter(r => r.id !== id) : v)

  // atalhos
  React.useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        document.getElementById('purchase-submit-btn')?.click()
      }
      if (e.altKey && (e.key.toLowerCase() === 'n')) {
        e.preventDefault()
        addRow()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const total = items.reduce((sum, r) => sum + (Number(r.qty || 0) * Number(r.unitPrice || 0)), 0)

  const submit = async (e) => {
    e.preventDefault()
    const valid = items
      .map(r => ({
        ...r,
        qty: Number(r.qty || 0),
        unitPrice: Number(r.unitPrice || 0)
      }))
      .filter(r => r.productId && r.qty > 0 && r.unitPrice > 0)

    if (!valid.length) {
      toast({ variant: 'destructive', title: 'Não foi possível salvar', description: 'Inclua ao menos 1 item com quantidade e preço.' })
      return
    }

    try {
      setSaving(true)
      await addPurchase(onSaved.userId, onSaved.estId, {
        date, supplier, invoice, notes, items: valid
      })
      setItems([{ id: crypto.randomUUID(), productId: '', brand: '', qty: '', unit: 'kg', unitPrice: '' }])
      setNotes(''); setSupplier(''); setInvoice('')
      onSaved?.onDone?.()
      toast({ variant: 'success', title: 'Compra registrada', description: `Total R$ ${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` })
    } catch (e2) {
      console.error(e2)
      toast({ variant: 'destructive', title: 'Falha ao salvar compra', description: 'Tente novamente.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <FormField label="Data" htmlFor="p-date">
          <input id="p-date" type="date" className="h-10 w-full rounded-md border bg-background px-3"
            value={date} onChange={e => setDate(e.target.value)} required />
        </FormField>
        <FormField label="Fornecedor" htmlFor="p-supplier">
          <input
            id="p-supplier"
            list="supplier-datalist"
            className="h-10 w-full rounded-md border bg-background px-3"
            value={supplier}
            onChange={e => setSupplier(e.target.value)}
            placeholder="Opcional"
          />
          <datalist id="supplier-datalist">
            {suppliers.map(s => <option key={s.id} value={s.name} />)}
          </datalist>
        </FormField>
        <FormField label="Nº da nota" htmlFor="p-invoice">
          <input id="p-invoice" className="h-10 w-full rounded-md border bg-background px-3"
            value={invoice} onChange={e => setInvoice(e.target.value)} placeholder="Opcional" />
        </FormField>
        <FormField label="Observações" htmlFor="p-notes">
          <input id="p-notes" className="h-10 w-full rounded-md border bg-background px-3"
            value={notes} onChange={e => setNotes(e.target.value)} placeholder="Opcional" />
        </FormField>
      </div>

      <div className="space-y-3">
        {items.map((r) => {
          const product = products.find(p => p.id === r.productId)
          const suggestions = r.productId ? getBrandSuggestions(purchases, r.productId) : []
          const last = r.productId ? getLastPrice(purchases, r.productId, r.brand || undefined) : null
          const priceNow = Number(r.unitPrice || 0)
          const hasLast = last != null && last > 0
          const delta = hasLast && priceNow > 0 ? (priceNow - last) : null
          const deltaPct = hasLast && priceNow > 0 ? ((priceNow - last) / last) * 100 : null

          return (
            <div key={r.id} className="grid grid-cols-12 gap-2 items-end">
              {/* Produto */}
              <div className="col-span-12 md:col-span-4">
                <FormField label="Produto" htmlFor={`pp-${r.id}`}>
                  <select
                    id={`pp-${r.id}`}
                    className="w-full border rounded-md px-3 py-2 bg-background"
                    value={r.productId}
                    onChange={e => {
                      const val = e.target.value
                      setItems(v => v.map(x => {
                        if (x.id !== r.id) return x
                        const prod = products.find(p => p.id === val)
                        const lastBrand = getBrandSuggestions(purchases, val).slice(-1)[0] || ''
                        return { ...x, productId: val, unit: (prod?.unit || x.unit), brand: x.brand || lastBrand }
                      }))
                    }}
                  >
                    <option key="__none" value="">Selecione…</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </FormField>
              </div>

              {/* Marca (opcional) */}
              <div className="col-span-12 md:col-span-2">
                <FormField label="Marca (opcional)" htmlFor={`pb-${r.id}`}>
                  <input
                    id={`pb-${r.id}`}
                    list={`brand-suggest-${r.id}`}
                    className="h-10 w-full rounded-md border bg-background px-3"
                    value={r.brand}
                    onChange={e => setItems(v => v.map(x => x.id === r.id ? { ...x, brand: e.target.value } : x))}
                    placeholder="Ex.: Tio João"
                  />
                  <datalist id={`brand-suggest-${r.id}`}>
                    {suggestions.map((b, i) => <option key={`${r.id}-b-${i}`} value={b} />)}
                  </datalist>
                </FormField>
              </div>

              {/* Quantidade */}
              <div className="col-span-6 md:col-span-2">
                <FormField label="Quantidade" htmlFor={`pq-${r.id}`}>
                  <input
                    id={`pq-${r.id}`}
                    type="number"
                    step={(r.unit || product?.unit || 'kg') === 'un' ? 1 : 0.001}
                    min={(r.unit || product?.unit || 'kg') === 'un' ? 1 : 0}
                    inputMode="decimal"
                    className="h-10 w-full rounded-md border bg-background px-3"
                    value={r.qty}
                    onChange={e => {
                      const raw = e.target.value
                      setItems(v => v.map(x => {
                        if (x.id !== r.id) return x
                        const unit = x.unit || product?.unit || 'kg'
                        if (unit === 'un') {
                          const n = Math.max(1, Math.round(Number(raw || 0)))
                          return { ...x, qty: (raw === '' ? '' : String(n)) }
                        }
                        return { ...x, qty: raw }
                      }))
                    }}
                    placeholder={(r.unit || product?.unit || 'kg') === 'un' ? 'ex: 1' : 'ex: 5'}
                  />
                </FormField>
              </div>

              {/* Unidade */}
              <div className="col-span-6 md:col-span-2">
                <FormField label="Unidade" htmlFor={`pu-${r.id}`}>
                  <select
                    id={`pu-${r.id}`}
                    className="h-10 w-full rounded-md border bg-background px-3"
                    value={r.unit}
                    onChange={e => {
                      const newUnit = e.target.value
                      setItems(v => v.map(x => {
                        if (x.id !== r.id) return x
                        let qty = x.qty
                        if (newUnit === 'un') {
                          const n = Math.max(1, Math.round(Number(x.qty || 1)))
                          qty = String(n)
                        }
                        return { ...x, unit: newUnit, qty }
                      }))
                    }}
                  >
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </FormField>
              </div>

              {/* Preço unitário + variação */}
              <div className="col-span-6 md:col-span-1">
                <FormField label="Preço unit. (R$)" htmlFor={`ppx-${r.id}`}>
                  <input
                    id={`ppx-${r.id}`}
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    className="h-10 w-full rounded-md border bg-background px-3"
                    value={r.unitPrice}
                    onChange={e => setItems(v => v.map(x => x.id === r.id ? { ...x, unitPrice: e.target.value } : x))}
                    placeholder="ex: 6.50"
                  />
                  {hasLast && (
                    <div className={`mt-1 text-xs ${delta > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {delta === null ? null : `${delta > 0 ? '+' : ''}R$ ${delta.toFixed(2)} (${deltaPct > 0 ? '+' : ''}${deltaPct.toFixed(1)}%)`}
                    </div>
                  )}
                </FormField>
              </div>

              <div className="col-span-6 md:col-span-1">
                <Button type="button" variant="destructive" onClick={() => rmRow(r.id)} className="w-full">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button type="button" variant="secondary" onClick={addRow} title="Atalho: Alt+N">
          <Plus className="h-4 w-4 mr-2" /> Adicionar item
        </Button>
        <Button id="purchase-submit-btn" type="submit" disabled={saving} title="Atalho: Ctrl/Cmd+S">
          <Save className="h-4 w-4 mr-2" /> {saving ? 'Salvando…' : `Salvar (Total R$ ${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`}
        </Button>
      </div>
    </form>
  )
}

function ReturnForm({ products, onSaved }) {
  const { toast } = useToast()
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10))
  const [reason, setReason] = React.useState('avaria')
  const [notes, setNotes] = React.useState('')
  const [items, setItems] = React.useState([{ id: crypto.randomUUID(), productId: '', qty: '', unit: 'kg' }])
  const [saving, setSaving] = React.useState(false)

  const addRow = () => setItems(v => [...v, { id: crypto.randomUUID(), productId: '', qty: '', unit: 'kg' }])
  const rmRow = (id) => setItems(v => v.length > 1 ? v.filter(r => r.id !== id) : v)

  const submit = async (e) => {
    e.preventDefault()
    const valid = items
      .map(r => ({ ...r, qty: Number(r.qty || 0) }))
      .filter(r => r.productId && r.qty > 0)

    if (!valid.length) {
      toast({ variant: 'destructive', title: 'Não foi possível salvar', description: 'Inclua ao menos 1 item com quantidade.' })
      return
    }

    try {
      setSaving(true)
      await addReturn(onSaved.userId, onSaved.estId, { date, reason, notes, items: valid })
      setItems([{ id: crypto.randomUUID(), productId: '', qty: '', unit: 'kg' }])
      setNotes('')
      onSaved?.onDone?.()
      toast({ variant: 'success', title: 'Devolução registrada' })
    } catch (e2) {
      console.error(e2)
      toast({ variant: 'destructive', title: 'Falha ao salvar devolução', description: 'Tente novamente.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <FormField label="Data" htmlFor="r-date">
          <input id="r-date" type="date" className="h-10 w-full rounded-md border bg-background px-3"
            value={date} onChange={e => setDate(e.target.value)} required />
        </FormField>
        <FormField label="Motivo" htmlFor="r-reason">
          <select id="r-reason" className="h-10 w-full rounded-md border bg-background px-3"
            value={reason} onChange={e => setReason(e.target.value)}>
            <option key="mot-avaria" value="avaria">Avaria</option>
            <option key="mot-venc" value="vencido">Vencido</option>
            <option key="mot-erro" value="erro_lancamento">Erro de lançamento</option>
            <option key="mot-devolf" value="devolucao_fornecedor">Devolução ao fornecedor</option>
            <option key="mot-perda" value="perda">Perda</option>
          </select>
        </FormField>
        <FormField label="Observações" htmlFor="r-notes">
          <input id="r-notes" className="h-10 w-full rounded-md border bg-background px-3"
            value={notes} onChange={e => setNotes(e.target.value)} placeholder="Opcional" />
        </FormField>
      </div>

      <div className="space-y-3">
        {items.map(r => (
          <div key={r.id} className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-12 md:col-span-6">
              <FormField label="Produto" htmlFor={`rp-${r.id}`}>
                <select id={`rp-${r.id}`} className="w-full border rounded-md px-3 py-2 bg-background"
                  value={r.productId} onChange={e => setItems(v => v.map(x => x.id === r.id ? { ...x, productId: e.target.value } : x))}>
                  <option key="__none" value="">Selecione…</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </FormField>
            </div>
            <div className="col-span-6 md:col-span-3">
              <FormField label="Quantidade" htmlFor={`rq-${r.id}`}>
                <input id={`rq-${r.id}`} type="number" step="0.001" inputMode="decimal"
                  className="h-10 w-full rounded-md border bg-background px-3"
                  value={r.qty} onChange={e => setItems(v => v.map(x => x.id === r.id ? { ...x, qty: e.target.value } : x))}
                  placeholder="ex: 1" />
              </FormField>
            </div>
            <div className="col-span-6 md:col-span-2">
              <FormField label="Unidade" htmlFor={`ru-${r.id}`}>
                <select id={`ru-${r.id}`} className="h-10 w-full rounded-md border bg-background px-3"
                  value={r.unit} onChange={e => setItems(v => v.map(x => x.id === r.id ? { ...x, unit: e.target.value } : x))}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </FormField>
            </div>
            <div className="col-span-6 md:col-span-1">
              <Button type="button" variant="destructive" onClick={() => rmRow(r.id)} className="w-full">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button type="button" variant="secondary" onClick={addRow}>
          <Plus className="h-4 w-4 mr-2" /> Adicionar item
        </Button>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4 mr-2" /> {saving ? 'Salvando…' : 'Salvar devolução'}
        </Button>
      </div>
    </form>
  )
}

/* ======= Dialogo de Edição de Compra (simples) ======= */
function EditPurchaseDialog({ open, onOpenChange, purchase, products, onSave }) {
  const [form, setForm] = React.useState(purchase)
  React.useEffect(() => { setForm(purchase) }, [purchase])

  if (!open || !purchase) return null
  const changeItem = (idx, patch) => {
    setForm(f => {
      const next = { ...f, items: f.items.map((it, i) => i === idx ? { ...it, ...patch } : it) }
      return next
    })
  }

  const handleSave = () => onSave?.(form)

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-black/40" onClick={() => onOpenChange(false)} />
      <div className="absolute inset-x-4 top-[8vh] mx-auto max-w-3xl rounded-lg border bg-background p-4 shadow-xl">
        <h3 className="text-base font-semibold">Editar compra</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-3">
          <FormField label="Data">
            <input type="date" className="h-10 w-full rounded-md border bg-background px-3"
              value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </FormField>
          <FormField label="Fornecedor">
            <input className="h-10 w-full rounded-md border bg-background px-3"
              value={form.supplier || ''} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} />
          </FormField>
          <FormField label="Nota">
            <input className="h-10 w-full rounded-md border bg-background px-3"
              value={form.invoice || ''} onChange={e => setForm(f => ({ ...f, invoice: e.target.value }))} />
          </FormField>
          <FormField label="Observações">
            <input className="h-10 w-full rounded-md border bg-background px-3"
              value={form.notes || ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </FormField>
        </div>

        <div className="mt-4 space-y-3 max-h-[50vh] overflow-auto pr-1">
          {form.items.map((it, idx) => {
            const prod = products.find(p => p.id === it.productId)
            return (
              <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-12 md:col-span-4">
                  <FormField label="Produto">
                    <select
                      className="w-full border rounded-md px-3 py-2 bg-background"
                      value={it.productId}
                      onChange={e => changeItem(idx, { productId: e.target.value })}
                    >
                      {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </FormField>
                </div>
                <div className="col-span-6 md:col-span-2">
                  <FormField label="Qtd">
                    <input type="number" step={(it.unit || prod?.unit || 'kg') === 'un' ? 1 : 0.001}
                      className="h-10 w-full rounded-md border bg-background px-3"
                      value={it.qty}
                      onChange={e => changeItem(idx, { qty: e.target.value })}
                    />
                  </FormField>
                </div>
                <div className="col-span-6 md:col-span-2">
                  <FormField label="Un.">
                    <select
                      className="h-10 w-full rounded-md border bg-background px-3"
                      value={it.unit}
                      onChange={e => changeItem(idx, { unit: e.target.value })}
                    >
                      {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </FormField>
                </div>
                <div className="col-span-6 md:col-span-2">
                  <FormField label="Preço unit. (R$)">
                    <input type="number" step="0.01" className="h-10 w-full rounded-md border bg-background px-3"
                      value={it.unitPrice}
                      onChange={e => changeItem(idx, { unitPrice: e.target.value })}
                    />
                  </FormField>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}><Save className="h-4 w-4 mr-2" /> Salvar</Button>
        </div>
      </div>
    </div>
  )
}

export default function PurchasesPage() {
  const { user, currentEstablishment } = useAuth()
  const { toast } = useToast()
  const [tab, setTab] = React.useState('compras')
  const [products, setProducts] = React.useState([])
  const [purchases, setPurchases] = React.useState([])
  const [returns, setReturns] = React.useState([])

  const [confirmDel, setConfirmDel] = React.useState(null) // purchase id
  const [editOpen, setEditOpen] = React.useState(false)
  const [editing, setEditing] = React.useState(null) // purchase object

  const reload = React.useCallback(() => {
    if (!user?.id || !currentEstablishment?.id) {
      setProducts([]); setPurchases([]); setReturns([]); return
    }
    const list = listProducts(user.id, currentEstablishment.id).slice()
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt', { sensitivity: 'base' }))
    setProducts(list)
    setPurchases(listPurchases(user.id, currentEstablishment.id))
    setReturns(listReturns(user.id, currentEstablishment.id))
  }, [user, currentEstablishment])

  React.useEffect(() => { reload() }, [reload])

  // coluna “Detalhes” com preços unitários e variação em R$
  const PurchaseItemsCell = ({ row }) => {
    return (
      <div className="space-y-1 text-xs">
        {(row.items || []).map((it, idx) => {
          const prod = products.find(p => p.id === it.productId)
          // último preço antes desta compra
          const previous = getLastPrice(
            purchases.filter(p => p.id !== row.id), // ignora a própria
            it.productId,
            it.brand || undefined
          )
          const now = Number(it.unitPrice || 0)
          const hasPrev = previous != null && previous > 0
          const delta = hasPrev ? (now - previous) : null
          return (
            <div key={`${row.id}-${idx}`} className="flex items-center justify-between gap-3">
              <div>
                <div className="font-medium">{prod?.name || '—'}</div>
                <div className="text-muted-foreground">
                  {it.qty} {it.unit} × R$ {now.toFixed(2)}
                  {it.brand ? ` • ${it.brand}` : ''}
                </div>
              </div>
              {hasPrev ? (
                <div className={`shrink-0 ${delta > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {delta > 0 ? '+' : ''}R$ {delta.toFixed(2)}
                </div>
              ) : <div className="shrink-0 text-muted-foreground">—</div>}
            </div>
          )
        })}
      </div>
    )
  }

  const columnsPurch = [
    { key: 'date', header: 'Data' },
    { key: 'supplier', header: 'Fornecedor', render: r => r.supplier || '—' },
    { key: 'invoice', header: 'Nota', render: r => r.invoice || '—' },
    {
      key: 'total', header: 'Total', render: r =>
        'R$ ' + (r.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0)
          .toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { key: 'details', header: 'Itens (preço / variação R$)', render: (r) => <PurchaseItemsCell row={r} /> },
    {
      key: 'actions', header: 'Ações', className: 'w-[220px]', render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { setEditing(row); setEditOpen(true) }} className="inline-flex items-center gap-2">
            <Edit3 className="h-4 w-4" /> Editar
          </Button>
          <Button variant="destructive" onClick={() => setConfirmDel(row)} className="inline-flex items-center gap-2">
            <Trash2 className="h-4 w-4" /> Excluir
          </Button>
        </div>
      )
    },
  ]

  const columnsRet = [
    { key: 'date', header: 'Data' },
    { key: 'reason', header: 'Motivo' },
    { key: 'items', header: 'Itens', render: r => r.items?.length || 0 },
    { key: 'notes', header: 'Obs.', render: r => r.notes || '—' },
  ]

  const handleDelete = async () => {
    if (!confirmDel) return
    try {
      deletePurchase(user.id, currentEstablishment.id, confirmDel.id)
      toast({ variant: 'success', title: 'Compra excluída' })
      setConfirmDel(null)
      reload()
    } catch (e) {
      console.error(e)
      toast({ variant: 'destructive', title: 'Falha ao excluir compra' })
    }
  }

  const handleEditSave = async (patch) => {
    try {
      updatePurchase(user.id, currentEstablishment.id, patch.id, {
        date: patch.date,
        supplier: patch.supplier,
        invoice: patch.invoice,
        notes: patch.notes,
        items: patch.items.map(it => ({
          productId: it.productId,
          qty: Number(it.qty || 0),
          unit: it.unit,
          unitPrice: Number(it.unitPrice || 0),
          brand: it.brand
        })),
      })
      toast({ variant: 'success', title: 'Compra atualizada' })
      setEditOpen(false)
      setEditing(null)
      reload()
    } catch (e) {
      console.error(e)
      toast({ variant: 'destructive', title: 'Falha ao atualizar compra' })
    }
  }

  return (
    <div>
      <Helmet><title>Compras & Devoluções - Clareza</title></Helmet>

      <PageHeader
        title="Compras & Devoluções"
        description="Registre entradas de produtos e devoluções. Compras atualizam o custo médio e o saldo do estoque."
      >
        <div className="flex gap-1 rounded-xl border bg-muted/30 p-1">
          <button
            className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm ${tab === 'compras' ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-muted'}`}
            onClick={() => setTab('compras')}
          >Compras</button>
          <button
            className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm ${tab === 'devolucoes' ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-muted'}`}
            onClick={() => setTab('devolucoes')}
          >Devoluções</button>
        </div>
      </PageHeader>

      {tab === 'compras' ? (
        <>
          <div className="rounded-md border p-4 mb-4">
            <h3 className="font-semibold mb-2">Nova compra</h3>
            <PurchaseForm
              products={products}
              purchases={purchases}
              onSaved={{ userId: user?.id, estId: currentEstablishment?.id, onDone: reload }}
            />
          </div>

          <div className="rounded-md border p-4">
            <h3 className="font-semibold mb-3">Histórico de compras</h3>
            <DataTable
              columns={columnsPurch}
              data={purchases.map(p => ({ ...p, id: p.id }))}
              rowKey={r => r.id}
              empty={{ title: 'Sem compras', description: 'Registre sua primeira compra para ver aqui.' }}
              mobileRender={r => (
                <>
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{r.date}</div>
                    <div className="text-sm">
                      R$ {(r.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0)
                        .toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.supplier || '—'} • Itens: {r.items?.length || 0} • Nota: {r.invoice || '—'}
                  </div>
                  <div className="mt-2"><PurchaseItemsCell row={r} /></div>
                  <div className="mt-2 flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => { setEditing(r); setEditOpen(true) }}>
                      <Edit3 className="h-4 w-4" /> Editar
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => setConfirmDel(r)}>
                      <Trash2 className="h-4 w-4" /> Excluir
                    </Button>
                  </div>
                </>
              )}
            />
          </div>
        </>
      ) : (
        <>
          <div className="rounded-md border p-4 mb-4">
            <h3 className="font-semibold mb-2">Nova devolução</h3>
            <ReturnForm
              products={products}
              onSaved={{ userId: user?.id, estId: currentEstablishment?.id, onDone: reload }}
            />
          </div>

          <div className="rounded-md border p-4">
            <h3 className="font-semibold mb-3">Histórico de devoluções</h3>
            <DataTable
              columns={columnsRet}
              data={returns.map(r => ({ ...r, id: r.id }))}
              rowKey={r => r.id}
              empty={{ title: 'Sem devoluções', description: 'Registre sua primeira devolução para ver aqui.' }}
              mobileRender={r => (
                <>
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{r.date}</div>
                    <div className="text-xs">{r.reason}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Itens: {r.items?.length || 0} • {r.notes || '—'}
                  </div>
                </>
              )}
            />
          </div>
        </>
      )}

      <ConfirmDialog
        open={!!confirmDel}
        onOpenChange={(o) => !o && setConfirmDel(null)}
        title="Excluir compra?"
        description="Esta operação remove a compra do histórico. O estoque será recalculado com base nos demais registros."
        confirmText="Excluir"
        onConfirm={handleDelete}
      />

      <EditPurchaseDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        purchase={editing}
        products={products}
        onSave={handleEditSave}
      />
    </div>
  )
}
