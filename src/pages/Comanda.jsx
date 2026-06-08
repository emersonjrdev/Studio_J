import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getById, update, remove, insert, list } from '../lib/db'
import { useCollection } from '../lib/useCollection'
import { fileToDataUrl } from '../lib/image'
import { useNotify } from '../store/notify'
import { useAuth } from '../store/auth'
import {
  Button,
  Card,
  Input,
  Textarea,
  Field,
  Select,
  Modal,
  Spinner,
  Badge,
  EmptyState,
} from '../components/ui'
import Avatar from '../components/Avatar'
import { brl, fmtDate, fmtDateTime, isBirthdayToday } from '../lib/format'

export default function Comanda() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const { user } = useAuth()

  const [cliente, setCliente] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(null)
  const [addOpen, setAddOpen] = useState(false)

  const { data: funcionarias } = useCollection('users')
  const { data: atendimentos, reload: reloadAtend } = useCollection(
    'atendimentos',
    { filters: { cliente_id: id }, order: { column: 'data', ascending: false } },
  )

  async function load() {
    const c = await getById('clientes', id)
    setCliente(c)
    setForm(c)
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function saveCliente() {
    try {
      const updated = await update('clientes', id, {
        nome: form.nome,
        telefone: form.telefone,
        observacoes: form.observacoes,
        data_aniversario: form.data_aniversario,
        proximo_agendamento: form.proximo_agendamento,
        foto_url: form.foto_url,
      })
      setCliente(updated)
      setEditing(false)
      notify.success('Ficha atualizada!')
    } catch {
      notify.error('Erro ao atualizar.')
    }
  }

  async function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await fileToDataUrl(file)
    setForm((f) => ({ ...f, foto_url: url }))
  }

  async function deleteCliente() {
    if (!confirm('Excluir esta cliente? Esta ação não pode ser desfeita.'))
      return
    await remove('clientes', id)
    notify.success('Cliente removida.')
    navigate('/clientes')
  }

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (!cliente) {
    return (
      <EmptyState
        title="Cliente não encontrada"
        action={<Button onClick={() => navigate('/clientes')}>Voltar</Button>}
      />
    )
  }

  const funcMap = Object.fromEntries(funcionarias.map((f) => [f.id, f.nome]))
  const totalGasto = atendimentos
    .filter((a) => a.status === 'concluido')
    .reduce((s, a) => s + Number(a.valor || 0), 0)

  return (
    <div className="space-y-5">
      <button
        onClick={() => navigate('/clientes')}
        className="text-sm text-ink/50 hover:text-primary"
      >
        ‹ Voltar para clientes
      </button>

      {/* Ficha — fundo rosa claro */}
      <Card className="overflow-hidden">
        <div className="bg-primary-light/60 p-5">
          <div className="flex items-start gap-4">
            <Avatar nome={cliente.nome} foto={cliente.foto_url} size={72} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl text-ink">
                  {cliente.nome}
                </h1>
                {isBirthdayToday(cliente.data_aniversario) && (
                  <Badge color="pink">🎂 Aniversário hoje!</Badge>
                )}
              </div>
              <p className="text-sm text-ink/60">
                {cliente.telefone || 'Sem telefone'}
              </p>
              {cliente.telefone && (
                <a
                  href={`https://wa.me/55${cliente.telefone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-sm text-emerald-600 hover:underline"
                >
                  💬 Chamar no WhatsApp
                </a>
              )}
            </div>
            <Button variant="soft" size="sm" onClick={() => setEditing(true)}>
              ✏️ Editar
            </Button>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Aniversário */}
            <div
              className={`rounded-xl border p-3 ${
                isBirthdayToday(cliente.data_aniversario)
                  ? 'border-primary/30 bg-gradient-to-br from-[#fce4ec] to-[#f8bbd0]'
                  : 'border-primary/10 bg-white'
              }`}
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink/40">
                Aniversário
              </p>
              <p className="mt-0.5 text-sm font-medium text-ink">
                {fmtDate(cliente.data_aniversario)}
                {isBirthdayToday(cliente.data_aniversario) && ' 🎂 hoje!'}
              </p>
            </div>

            {/* Próximo agendamento */}
            <div className="rounded-xl border border-primary/10 bg-primary-light/50 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink/40">
                Próximo agendamento
              </p>
              <p className="mt-0.5 text-sm font-medium text-ink">
                {cliente.proximo_agendamento
                  ? fmtDateTime(cliente.proximo_agendamento)
                  : 'Nenhum agendado'}
              </p>
            </div>
          </div>

          {/* Observações */}
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-ink/40">
              Observações
            </p>
            <p className="mt-1 whitespace-pre-wrap rounded-xl bg-primary-light/50 p-3 text-sm text-ink/80">
              {cliente.observacoes || 'Nenhuma observação registrada.'}
            </p>
          </div>
        </div>
      </Card>

      {/* Histórico */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg text-ink">
              Histórico de atendimentos
            </h2>
            {user?.role === 'admin' && (
              <p className="text-xs text-ink/45">
                Total gasto: {brl(totalGasto)}
              </p>
            )}
          </div>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            + Atendimento
          </Button>
        </div>

        <div className="mt-4 space-y-3">
          {atendimentos.length === 0 && (
            <p className="py-6 text-center text-sm text-ink/40">
              Nenhum atendimento registrado ainda.
            </p>
          )}
          {atendimentos.map((a) => (
            <div
              key={a.id}
              className="relative border-l-2 border-primary/30 pl-4"
            >
              <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-primary" />
              <div className="flex items-center justify-between">
                <p className="font-medium text-ink">{a.servico}</p>
                {user?.role === 'admin' && (
                  <span className="text-sm font-semibold text-primary-dark">
                    {brl(a.valor)}
                  </span>
                )}
              </div>
              <p className="text-xs text-ink/50">
                {fmtDate(a.data)} • {funcMap[a.funcionaria_id] || 'Funcionária'}
              </p>
              {a.observacoes && (
                <p className="mt-0.5 text-sm text-ink/60">{a.observacoes}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      <button
        onClick={deleteCliente}
        className="text-sm text-red-400 hover:text-red-600"
      >
        Excluir cliente
      </button>

      {/* Modal editar */}
      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Editar ficha"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
            <Button onClick={saveCliente}>Salvar</Button>
          </>
        }
      >
        {form && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar nome={form.nome} foto={form.foto_url} size={64} />
              <label className="cursor-pointer text-sm text-primary hover:underline">
                📷 Trocar foto
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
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
            <Field label="Telefone">
              <Input
                value={form.telefone || ''}
                onChange={(e) =>
                  setForm({ ...form, telefone: e.target.value })
                }
              />
            </Field>
            <Field label="Aniversário">
              <Input
                type="date"
                value={form.data_aniversario || ''}
                onChange={(e) =>
                  setForm({ ...form, data_aniversario: e.target.value })
                }
              />
            </Field>
            <Field label="Observações">
              <Textarea
                value={form.observacoes || ''}
                onChange={(e) =>
                  setForm({ ...form, observacoes: e.target.value })
                }
              />
            </Field>
          </div>
        )}
      </Modal>

      <AddAtendimento
        open={addOpen}
        onClose={() => setAddOpen(false)}
        clienteId={id}
        funcionarias={funcionarias}
        onSaved={reloadAtend}
      />
    </div>
  )
}

function AddAtendimento({ open, onClose, clienteId, funcionarias, onSaved }) {
  const notify = useNotify()
  const [f, setF] = useState({
    servico: '',
    valor: '',
    funcionaria_id: '',
    observacoes: '',
    data: new Date().toISOString().slice(0, 10),
  })
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!f.servico.trim()) {
      notify.error('Informe o serviço.')
      return
    }
    setSaving(true)
    try {
      const atend = await insert('atendimentos', {
        cliente_id: clienteId,
        funcionaria_id: f.funcionaria_id || funcionarias[0]?.id,
        servico: f.servico,
        data: f.data,
        valor: Number(f.valor) || 0,
        observacoes: f.observacoes,
        status: 'concluido',
      })
      // Lança no caixa
      await insert('transacoes', {
        tipo: 'entrada',
        descricao: `Serviço: ${f.servico}`,
        valor: Number(f.valor) || 0,
        categoria: 'servico',
        referencia_id: atend.id,
        created_at: f.data,
      })
      notify.success('Atendimento registrado!')
      onSaved?.()
      onClose()
      setF({
        servico: '',
        valor: '',
        funcionaria_id: '',
        observacoes: '',
        data: new Date().toISOString().slice(0, 10),
      })
    } catch {
      notify.error('Erro ao registrar.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registrar atendimento"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? 'Salvando…' : 'Registrar'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Serviço">
          <Input
            value={f.servico}
            onChange={(e) => setF({ ...f, servico: e.target.value })}
            placeholder="Ex.: Corte + Escova"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Valor (R$)">
            <Input
              type="number"
              inputMode="decimal"
              value={f.valor}
              onChange={(e) => setF({ ...f, valor: e.target.value })}
              placeholder="0,00"
            />
          </Field>
          <Field label="Data">
            <Input
              type="date"
              value={f.data}
              onChange={(e) => setF({ ...f, data: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Funcionária">
          <Select
            value={f.funcionaria_id}
            onChange={(e) => setF({ ...f, funcionaria_id: e.target.value })}
          >
            <option value="">Selecione…</option>
            {funcionarias.map((fu) => (
              <option key={fu.id} value={fu.id}>
                {fu.nome}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Observações">
          <Textarea
            value={f.observacoes}
            onChange={(e) => setF({ ...f, observacoes: e.target.value })}
          />
        </Field>
      </div>
    </Modal>
  )
}
