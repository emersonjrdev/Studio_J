import { useState } from 'react'
import { useCollection } from '../lib/useCollection'
import { insert, update, remove } from '../lib/db'
import { useAuth } from '../store/auth'
import { useNotify } from '../store/notify'
import { fileToDataUrl } from '../lib/image'
import {
  Button,
  Card,
  Input,
  Field,
  Modal,
  Badge,
  EmptyState,
} from '../components/ui'
import { brl } from '../lib/format'

const empty = {
  nome: '',
  categoria: '',
  foto_url: '',
  preco_custo: '',
  preco_venda: '',
  quantidade: '',
}

export default function EstoqueLoja() {
  const { user } = useAuth()
  const notify = useNotify()
  const isAdmin = user?.role === 'admin'

  const { data: produtos } = useCollection('estoque_loja', {
    order: { column: 'nome', ascending: true },
  })

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [sellItem, setSellItem] = useState(null)
  const [sellQty, setSellQty] = useState(1)

  function openNew() {
    setForm(empty)
    setEditId(null)
    setOpen(true)
  }
  function openEdit(p) {
    setForm(p)
    setEditId(p.id)
    setOpen(true)
  }

  async function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await fileToDataUrl(file)
    setForm((f) => ({ ...f, foto_url: url }))
  }

  async function save() {
    if (!form.nome.trim()) return notify.error('Informe o nome.')
    const payload = {
      nome: form.nome,
      categoria: form.categoria,
      foto_url: form.foto_url,
      preco_custo: Number(form.preco_custo) || 0,
      preco_venda: Number(form.preco_venda) || 0,
      quantidade: Number(form.quantidade) || 0,
    }
    try {
      if (editId) await update('estoque_loja', editId, payload)
      else
        await insert('estoque_loja', {
          ...payload,
          created_at: new Date().toISOString().slice(0, 10),
        })
      notify.success('Produto salvo!')
      setOpen(false)
    } catch {
      notify.error('Erro ao salvar.')
    }
  }

  async function confirmSell() {
    const qty = Number(sellQty)
    if (!qty || qty < 1) return notify.error('Quantidade inválida.')
    if (qty > sellItem.quantidade)
      return notify.error('Estoque insuficiente.')
    const total = qty * Number(sellItem.preco_venda)
    try {
      await update('estoque_loja', sellItem.id, {
        quantidade: Number(sellItem.quantidade) - qty,
      })
      const venda = await insert('vendas_loja', {
        produto_id: sellItem.id,
        quantidade: qty,
        valor_total: total,
        funcionaria_id: user?.id,
        created_at: new Date().toISOString().slice(0, 10),
      })
      await insert('transacoes', {
        tipo: 'entrada',
        descricao: `Venda: ${sellItem.nome} (${qty}x)`,
        valor: total,
        categoria: 'produto',
        referencia_id: venda.id,
        created_at: new Date().toISOString().slice(0, 10),
      })
      notify.success(`Venda registrada: ${brl(total)}`)
      setSellItem(null)
      setSellQty(1)
    } catch {
      notify.error('Erro ao registrar venda.')
    }
  }

  async function del(id) {
    if (!confirm('Excluir este produto?')) return
    await remove('estoque_loja', id)
    notify.success('Produto removido.')
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink">Loja</h1>
          <p className="text-sm text-ink/50">Produtos para venda</p>
        </div>
        {isAdmin && <Button onClick={openNew}>+ Produto</Button>}
      </div>

      {produtos.length === 0 ? (
        <EmptyState title="Nenhum produto" subtitle="Cadastre produtos da loja." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {produtos.map((p) => (
            <Card key={p.id} className="overflow-hidden">
              <div className="aspect-square w-full bg-primary-light/40">
                {p.foto_url ? (
                  <img
                    src={p.foto_url}
                    alt={p.nome}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-4xl">
                    🛍️
                  </div>
                )}
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-1">
                  <p className="text-sm font-medium leading-tight text-ink">
                    {p.nome}
                  </p>
                  {Number(p.quantidade) <= 3 && (
                    <Badge color="red">{p.quantidade}</Badge>
                  )}
                </div>
                <p className="text-xs text-ink/45">{p.categoria}</p>
                <p className="mt-1 font-display text-lg text-primary-dark">
                  {brl(p.preco_venda)}
                </p>
                {isAdmin && (
                  <p className="text-[11px] text-ink/40">
                    Custo {brl(p.preco_custo)} • {p.quantidade} un
                  </p>
                )}
                <div className="mt-2 flex gap-1.5">
                  <Button
                    size="sm"
                    className="flex-1"
                    disabled={Number(p.quantidade) < 1}
                    onClick={() => {
                      setSellItem(p)
                      setSellQty(1)
                    }}
                  >
                    Vender
                  </Button>
                  {isAdmin && (
                    <button
                      onClick={() => openEdit(p)}
                      className="rounded-xl border border-black/10 px-2 text-sm text-ink/50 hover:bg-black/5"
                    >
                      ✏️
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal cadastro/edição */}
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
            {editId && (
              <Button variant="danger" onClick={() => del(editId)}>
                Excluir
              </Button>
            )}
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-xl bg-primary-light/50">
              {form.foto_url ? (
                <img
                  src={form.foto_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl">🛍️</span>
              )}
            </div>
            <label className="cursor-pointer text-sm text-primary hover:underline">
              📷 Foto do produto
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhoto}
              />
            </label>
          </div>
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
              placeholder="Bijuteria, Cosmético…"
            />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Custo (R$)">
              <Input
                type="number"
                value={form.preco_custo}
                onChange={(e) =>
                  setForm({ ...form, preco_custo: e.target.value })
                }
              />
            </Field>
            <Field label="Venda (R$)">
              <Input
                type="number"
                value={form.preco_venda}
                onChange={(e) =>
                  setForm({ ...form, preco_venda: e.target.value })
                }
              />
            </Field>
            <Field label="Qtd.">
              <Input
                type="number"
                value={form.quantidade}
                onChange={(e) =>
                  setForm({ ...form, quantidade: e.target.value })
                }
              />
            </Field>
          </div>
        </div>
      </Modal>

      {/* Modal de venda */}
      <Modal
        open={!!sellItem}
        onClose={() => setSellItem(null)}
        title="Registrar venda"
        footer={
          <>
            <Button variant="ghost" onClick={() => setSellItem(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmSell}>Confirmar venda</Button>
          </>
        }
      >
        {sellItem && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-soft p-3">
              <span className="font-medium">{sellItem.nome}</span>
              <span className="text-primary-dark">
                {brl(sellItem.preco_venda)}
              </span>
            </div>
            <Field label="Quantidade" hint={`Em estoque: ${sellItem.quantidade}`}>
              <Input
                type="number"
                min={1}
                max={sellItem.quantidade}
                value={sellQty}
                onChange={(e) => setSellQty(e.target.value)}
              />
            </Field>
            <div className="rounded-xl bg-primary-light/60 p-3 text-center">
              <p className="text-xs text-ink/50">Total</p>
              <p className="font-display text-2xl text-primary-dark">
                {brl((Number(sellQty) || 0) * Number(sellItem.preco_venda))}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
