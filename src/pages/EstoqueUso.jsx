import { useState } from 'react'
import { useCollection } from '../lib/useCollection'
import { insert, update, remove } from '../lib/db'
import { useAuth } from '../store/auth'
import { useNotify } from '../store/notify'
import {
  Button,
  Card,
  Input,
  Select,
  Field,
  Modal,
  Badge,
  EmptyState,
} from '../components/ui'

const empty = {
  nome: '',
  categoria: '',
  quantidade: '',
  unidade: 'ml',
  nivel_minimo: '',
  fornecedor: '',
}

export default function EstoqueUso() {
  const { user } = useAuth()
  const notify = useNotify()
  const isAdmin = user?.role === 'admin'
  const { data: itens } = useCollection('estoque_uso', {
    order: { column: 'nome', ascending: true },
  })

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)

  function openNew() {
    setForm(empty)
    setEditId(null)
    setOpen(true)
  }
  function openEdit(item) {
    setForm(item)
    setEditId(item.id)
    setOpen(true)
  }

  async function save() {
    if (!form.nome.trim()) return notify.error('Informe o nome.')
    const payload = {
      nome: form.nome,
      categoria: form.categoria,
      quantidade: Number(form.quantidade) || 0,
      unidade: form.unidade,
      nivel_minimo: Number(form.nivel_minimo) || 0,
      fornecedor: form.fornecedor,
      updated_at: new Date().toISOString().slice(0, 10),
    }
    try {
      if (editId) await update('estoque_uso', editId, payload)
      else await insert('estoque_uso', payload)
      notify.success('Produto salvo!')
      setOpen(false)
    } catch {
      notify.error('Erro ao salvar.')
    }
  }

  async function adjust(item, delta) {
    const novo = Math.max(0, Number(item.quantidade) + delta)
    await update('estoque_uso', item.id, {
      quantidade: novo,
      updated_at: new Date().toISOString().slice(0, 10),
    })
  }

  async function del(id) {
    if (!confirm('Excluir este produto?')) return
    await remove('estoque_uso', id)
    notify.success('Produto removido.')
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink">Estoque de uso</h1>
          <p className="text-sm text-ink/50">Produtos consumidos no salão</p>
        </div>
        {isAdmin && <Button onClick={openNew}>+ Produto</Button>}
      </div>

      {itens.length === 0 ? (
        <EmptyState title="Estoque vazio" subtitle="Cadastre os insumos do salão." />
      ) : (
        <div className="space-y-2">
          {itens.map((item) => {
            const baixo =
              Number(item.quantidade) <= Number(item.nivel_minimo)
            return (
              <Card
                key={item.id}
                className={`p-3 ${baixo ? 'border-amber-300 bg-amber-50/60' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-ink">{item.nome}</p>
                      {baixo && <Badge color="yellow">⚠️ Repor</Badge>}
                    </div>
                    <p className="text-xs text-ink/50">
                      {item.categoria || 'Sem categoria'}
                      {item.fornecedor ? ` • ${item.fornecedor}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-ink">
                      {item.quantidade}
                      <span className="text-xs text-ink/40"> {item.unidade}</span>
                    </p>
                    <p className="text-[11px] text-ink/40">
                      mín {item.nivel_minimo}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => adjust(item, -10)}
                      className="rounded-lg bg-black/5 px-2.5 py-1 text-sm hover:bg-black/10"
                    >
                      −10
                    </button>
                    <button
                      onClick={() => adjust(item, -1)}
                      className="rounded-lg bg-black/5 px-2.5 py-1 text-sm hover:bg-black/10"
                    >
                      −1
                    </button>
                    <button
                      onClick={() => adjust(item, 1)}
                      className="rounded-lg bg-primary-light px-2.5 py-1 text-sm text-primary-dark hover:bg-[#f8d4e3]"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => adjust(item, 10)}
                      className="rounded-lg bg-primary-light px-2.5 py-1 text-sm text-primary-dark hover:bg-[#f8d4e3]"
                    >
                      +10
                    </button>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-2 text-sm">
                      <button
                        onClick={() => openEdit(item)}
                        className="text-ink/50 hover:text-primary"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => del(item.id)}
                        className="text-red-400 hover:text-red-600"
                      >
                        Excluir
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? 'Editar produto' : 'Novo produto'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={save}>Salvar</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Nome">
            <Input
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
            />
          </Field>
          <Field label="Categoria">
            <Input
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              placeholder="Ex.: Química, Tratamento…"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quantidade">
              <Input
                type="number"
                value={form.quantidade}
                onChange={(e) =>
                  setForm({ ...form, quantidade: e.target.value })
                }
              />
            </Field>
            <Field label="Unidade">
              <Select
                value={form.unidade}
                onChange={(e) => setForm({ ...form, unidade: e.target.value })}
              >
                <option value="ml">ml</option>
                <option value="g">g</option>
                <option value="un">un</option>
              </Select>
            </Field>
          </div>
          <Field label="Nível mínimo (alerta)">
            <Input
              type="number"
              value={form.nivel_minimo}
              onChange={(e) =>
                setForm({ ...form, nivel_minimo: e.target.value })
              }
            />
          </Field>
          <Field label="Fornecedor">
            <Input
              value={form.fornecedor}
              onChange={(e) =>
                setForm({ ...form, fornecedor: e.target.value })
              }
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
