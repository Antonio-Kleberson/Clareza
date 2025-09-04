// src/pages/Suppliers.jsx
import React from 'react'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '@/contexts/AuthContext'
import PageHeader from '@/components/layout/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FormField from '@/components/ui/FormField'
import Button from '@/components/ui/button'
import { listSuppliers, saveSupplier, deleteSupplier } from '@/services/inventory'
import { Trash2, Edit3, Save, Plus } from 'lucide-react'

export default function SuppliersPage() {
  const { user, currentEstablishment } = useAuth()
  const [suppliers, setSuppliers] = React.useState([])
  const [editing, setEditing] = React.useState(null) // supplier obj
  const [form, setForm] = React.useState({ name: '', cnpj: '', phone: '', email: '', notes: '' })

  const reload = React.useCallback(() => {
    if (!user?.id || !currentEstablishment?.id) {
      setSuppliers([]); return
    }
    const list = listSuppliers(user.id, currentEstablishment.id)
      .slice()
      .sort((a,b) => (a.name||'').localeCompare(b.name||'', 'pt', { sensitivity:'base' }))
    setSuppliers(list)
  }, [user, currentEstablishment])

  React.useEffect(() => { reload() }, [reload])

  const startNew = () => { setEditing(null); setForm({ name:'', cnpj:'', phone:'', email:'', notes:'' }) }
  const startEdit = (s) => { setEditing(s); setForm({ name: s.name||'', cnpj: s.cnpj||'', phone: s.phone||'', email: s.email||'', notes: s.notes||'' }) }
  const remove = (s) => {
    if (!user?.id || !currentEstablishment?.id) return
    if (!confirm(`Excluir fornecedor "${s.name}"?`)) return
    deleteSupplier(user.id, currentEstablishment.id, s.id)
    if (editing?.id === s.id) startNew()
    reload()
  }

  const save = (e) => {
    e?.preventDefault?.()
    if (!user?.id || !currentEstablishment?.id) return
    if (!form.name.trim()) return alert('Informe o nome do fornecedor')

    const payload = { id: editing?.id, ...form, name: form.name.trim() }
    saveSupplier(user.id, currentEstablishment.id, payload)
    startNew()
    reload()
  }

  const columns = [
    { key: 'name', header: 'Fornecedor' },
    { key: 'cnpj', header: 'CNPJ', render: r => r.cnpj || '—' },
    { key: 'phone', header: 'Telefone', render: r => r.phone || '—' },
    { key: 'email', header: 'E-mail', render: r => r.email || '—' },
    { key: 'notes', header: 'Obs.', render: r => r.notes || '—' },
    { key: 'actions', header: 'Ações', className:'w-[220px]', render: (row) => (
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => startEdit(row)} className="inline-flex items-center gap-2">
          <Edit3 className="h-4 w-4" /> Editar
        </Button>
        <Button variant="destructive" onClick={() => remove(row)} className="inline-flex items-center gap-2">
          <Trash2 className="h-4 w-4" /> Excluir
        </Button>
      </div>
    )},
  ]

  return (
    <div>
      <Helmet><title>Fornecedores - Clareza</title></Helmet>

      <PageHeader
        title="Fornecedores"
        description="Cadastre e gerencie seus fornecedores para agilizar as compras e análises de preço."
      />

      <div className="rounded-md border p-4 mb-4">
        <h3 className="font-semibold mb-2">{editing ? 'Editar fornecedor' : 'Novo fornecedor'}</h3>
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Nome *" htmlFor="sup-name">
            <input id="sup-name" className="h-10 w-full rounded-md border bg-background px-3"
                   value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required />
          </FormField>
          <FormField label="CNPJ" htmlFor="sup-cnpj">
            <input id="sup-cnpj" className="h-10 w-full rounded-md border bg-background px-3"
                   value={form.cnpj} onChange={e=>setForm(f=>({...f,cnpj:e.target.value}))} placeholder="Opcional" />
          </FormField>
          <FormField label="Telefone" htmlFor="sup-phone">
            <input id="sup-phone" className="h-10 w-full rounded-md border bg-background px-3"
                   value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="(xx) xxxxx-xxxx" />
          </FormField>
          <FormField label="E-mail" htmlFor="sup-email">
            <input id="sup-email" type="email" className="h-10 w-full rounded-md border bg-background px-3"
                   value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="contato@..." />
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Observações" htmlFor="sup-notes">
              <input id="sup-notes" className="h-10 w-full rounded-md border bg-background px-3"
                     value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="Opcional" />
            </FormField>
          </div>

          <div className="md:col-span-2 flex flex-col sm:flex-row gap-2">
            <Button type="submit">
              <Save className="h-4 w-4 mr-2" /> {editing ? 'Salvar alterações' : 'Adicionar'}
            </Button>
            {editing && (
              <Button type="button" variant="secondary" onClick={startNew}>
                <Plus className="h-4 w-4 mr-2" /> Novo
              </Button>
            )}
          </div>
        </form>
      </div>

      <div className="rounded-md border p-4">
        <h3 className="font-semibold mb-3">Fornecedores cadastrados</h3>
        <DataTable
          columns={columns}
          data={suppliers.map(s => ({ ...s, id: s.id }))}
          rowKey={r => r.id}
          empty={{ title:'Sem fornecedores', description:'Cadastre seu primeiro fornecedor.' }}
          mobileRender={(r) => (
            <>
              <div className="flex items-center justify-between">
                <div className="font-medium">{r.name}</div>
                <div className="text-xs">{r.cnpj || '—'}</div>
              </div>
              <div className="text-xs text-muted-foreground">
                {r.phone || '—'} • {r.email || '—'}
              </div>
              <div className="mt-1 text-xs">{r.notes || '—'}</div>
              <div className="mt-2 flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => startEdit(r)}>
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="sm" onClick={() => remove(r)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        />
      </div>
    </div>
  )
}
