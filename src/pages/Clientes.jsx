import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCollection } from '../lib/useCollection'
import { insert } from '../lib/db'
import { fileToDataUrl } from '../lib/image'
import { useNotify } from '../store/notify'
import {
  Button,
  Card,
  Input,
  Textarea,
  Field,
  Modal,
  Spinner,
  EmptyState,
  Badge,
} from '../components/ui'
import Avatar from '../components/Avatar'
import { fmtDate, isBirthdayToday } from '../lib/format'

const empty = {
  nome: '',
  telefone: '',
  observacoes: '',
  data_aniversario: '',
  foto_url: '',
}

export default function Clientes() {
  const { data: clientes, loading } = useCollection('clientes', {
    order: { column: 'nome', ascending: true },
  })
  const notify = useNotify()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const filtered = clientes.filter(
    (c) =>
      c.nome.toLowerCase().includes(query.toLowerCase()) ||
      (c.telefone || '').includes(query),
  )

  async function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await fileToDataUrl(file)
    setForm((f) => ({ ...f, foto_url: url }))
  }

  async function save() {
    if (!form.nome.trim()) {
      notify.error('Informe o nome da cliente.')
      return
    }
    setSaving(true)
    try {
      await insert('clientes', {
        ...form,
        proximo_agendamento: '',
        created_at: new Date().toISOString().slice(0, 10),
      })
      notify.success('Cliente cadastrada!')
      setOpen(false)
      setForm(empty)
    } catch (e) {
      notify.error('Erro ao salvar cliente.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink">Clientes</h1>
          <p className="text-sm text-ink/50">{clientes.length} cadastradas</p>
        </div>
        <Button onClick={() => setOpen(true)}>+ Nova</Button>
      </div>

      <Input
        placeholder="🔎 Buscar por nome ou telefone…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {loading ? (
        <div className="grid place-items-center py-16">
          <Spinner className="h-8 w-8" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Nenhuma cliente encontrada"
          subtitle="Cadastre a primeira cliente do Studio J."
          action={<Button onClick={() => setOpen(true)}>+ Nova cliente</Button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((c) => (
            <Link key={c.id} to={`/clientes/${c.id}`}>
              <Card className="flex items-center gap-3 p-3 hover:shadow-md transition">
                <Avatar nome={c.nome} foto={c.foto_url} size={52} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-ink">{c.nome}</p>
                    {isBirthdayToday(c.data_aniversario) && (
                      <Badge color="pink">🎂 Hoje</Badge>
                    )}
                  </div>
                  <p className="truncate text-sm text-ink/50">
                    {c.telefone || 'Sem telefone'}
                  </p>
                  {c.data_aniversario && (
                    <p className="text-xs text-ink/40">
                      Aniversário: {fmtDate(c.data_aniversario, 'dd/MM')}
                    </p>
                  )}
                </div>
                <span className="text-ink/30">›</span>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nova cliente"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? 'Salvando…' : 'Salvar'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar nome={form.nome || '?'} foto={form.foto_url} size={64} />
            <label className="cursor-pointer text-sm text-primary hover:underline">
              📷 Adicionar foto
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handlePhoto}
              />
            </label>
          </div>
          <Field label="Nome completo">
            <Input
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              placeholder="Ex.: Ana Clara Souza"
            />
          </Field>
          <Field label="Telefone / WhatsApp">
            <Input
              value={form.telefone}
              onChange={(e) => setForm({ ...form, telefone: e.target.value })}
              placeholder="85 9 0000-0000"
            />
          </Field>
          <Field label="Data de aniversário">
            <Input
              type="date"
              value={form.data_aniversario}
              onChange={(e) =>
                setForm({ ...form, data_aniversario: e.target.value })
              }
            />
          </Field>
          <Field
            label="Observações"
            hint="Preferências, alergias, último procedimento…"
          >
            <Textarea
              value={form.observacoes}
              onChange={(e) =>
                setForm({ ...form, observacoes: e.target.value })
              }
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
