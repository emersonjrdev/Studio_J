import { useMemo, useState } from 'react'
import {
  addDays,
  startOfWeek,
  format,
  isSameDay,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useCollection } from '../lib/useCollection'
import { insert, update } from '../lib/db'
import { useNotify } from '../store/notify'
import {
  Button,
  Card,
  Input,
  Select,
  Field,
  Modal,
  StatusBadge,
} from '../components/ui'
import { fmtTime } from '../lib/format'

const NEXT_STATUS = {
  agendado: 'confirmado',
  confirmado: 'concluido',
  concluido: 'agendado',
  cancelado: 'agendado',
}

export default function Agenda() {
  const notify = useNotify()
  const [weekStart, setWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  )
  const [selected, setSelected] = useState(new Date())
  const [funcFilter, setFuncFilter] = useState('')
  const [open, setOpen] = useState(false)

  const { data: agendamentos } = useCollection('agendamentos', {
    order: { column: 'data_hora', ascending: true },
  })
  const { data: clientes } = useCollection('clientes')
  const { data: funcionarias } = useCollection('users')

  const clienteMap = Object.fromEntries(clientes.map((c) => [c.id, c.nome]))
  const funcMap = Object.fromEntries(funcionarias.map((f) => [f.id, f.nome]))

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  )

  const doDia = agendamentos
    .filter((a) => isSameDay(parseISO(a.data_hora), selected))
    .filter((a) => !funcFilter || a.funcionaria_id === funcFilter)

  function countDay(day) {
    return agendamentos.filter(
      (a) =>
        isSameDay(parseISO(a.data_hora), day) && a.status !== 'cancelado',
    ).length
  }

  async function cycleStatus(a) {
    const next = NEXT_STATUS[a.status]
    await update('agendamentos', a.id, { status: next })
    // Ao concluir, registra atendimento + entrada no caixa
    if (next === 'concluido') {
      const atend = await insert('atendimentos', {
        cliente_id: a.cliente_id,
        funcionaria_id: a.funcionaria_id,
        servico: a.servico,
        data: a.data_hora.slice(0, 10),
        valor: Number(a.valor) || 0,
        observacoes: '',
        status: 'concluido',
      })
      await insert('transacoes', {
        tipo: 'entrada',
        descricao: `Serviço: ${a.servico}`,
        valor: Number(a.valor) || 0,
        categoria: 'servico',
        referencia_id: atend.id,
        created_at: a.data_hora.slice(0, 10),
      })
      notify.success('Atendimento concluído e lançado no caixa.')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-ink">Agenda</h1>
        <Button onClick={() => setOpen(true)}>+ Agendar</Button>
      </div>

      {/* Seletor de semana */}
      <Card className="p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <button
            onClick={() => setWeekStart(addDays(weekStart, -7))}
            className="rounded-lg px-2 py-1 text-ink/50 hover:bg-black/5"
          >
            ‹
          </button>
          <span className="text-sm font-medium capitalize text-ink/70">
            {format(weekStart, "MMMM 'de' yyyy", { locale: ptBR })}
          </span>
          <button
            onClick={() => setWeekStart(addDays(weekStart, 7))}
            className="rounded-lg px-2 py-1 text-ink/50 hover:bg-black/5"
          >
            ›
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const active = isSameDay(day, selected)
            const n = countDay(day)
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelected(day)}
                className={`flex flex-col items-center rounded-xl py-2 transition ${
                  active
                    ? 'bg-primary text-white'
                    : 'hover:bg-primary-light text-ink/70'
                }`}
              >
                <span className="text-[10px] uppercase opacity-70">
                  {format(day, 'EEEEEE', { locale: ptBR })}
                </span>
                <span className="text-base font-semibold">
                  {format(day, 'd')}
                </span>
                {n > 0 && (
                  <span
                    className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-white' : 'bg-primary'
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>
      </Card>

      <Select
        value={funcFilter}
        onChange={(e) => setFuncFilter(e.target.value)}
      >
        <option value="">Todas as funcionárias</option>
        {funcionarias.map((f) => (
          <option key={f.id} value={f.id}>
            {f.nome}
          </option>
        ))}
      </Select>

      <div className="space-y-2">
        <p className="text-sm font-medium capitalize text-ink/60">
          {format(selected, "EEEE, d 'de' MMMM", { locale: ptBR })}
        </p>
        {doDia.length === 0 && (
          <Card className="p-8 text-center text-sm text-ink/40">
            Nenhum agendamento neste dia.
          </Card>
        )}
        {doDia.map((a) => (
          <Card key={a.id} className="flex items-center gap-3 p-3">
            <div className="grid h-12 w-14 shrink-0 place-items-center rounded-xl bg-primary-light text-sm font-semibold text-primary">
              {fmtTime(a.data_hora)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">
                {clienteMap[a.cliente_id] || 'Cliente'}
              </p>
              <p className="truncate text-sm text-ink/50">
                {a.servico} • {funcMap[a.funcionaria_id] || '—'}
              </p>
            </div>
            <StatusBadge status={a.status} onClick={() => cycleStatus(a)} />
          </Card>
        ))}
      </div>

      <NovoAgendamento
        open={open}
        onClose={() => setOpen(false)}
        clientes={clientes}
        funcionarias={funcionarias}
        defaultDate={selected}
      />
    </div>
  )
}

function NovoAgendamento({
  open,
  onClose,
  clientes,
  funcionarias,
  defaultDate,
}) {
  const notify = useNotify()
  const [f, setF] = useState(blank(defaultDate))
  const [saving, setSaving] = useState(false)

  function blankReset() {
    setF(blank(defaultDate))
  }

  async function save() {
    if (!f.cliente_id || !f.servico || !f.data || !f.hora) {
      notify.error('Preencha cliente, serviço, data e horário.')
      return
    }
    setSaving(true)
    try {
      await insert('agendamentos', {
        cliente_id: f.cliente_id,
        funcionaria_id: f.funcionaria_id || funcionarias[0]?.id,
        servico: f.servico,
        data_hora: `${f.data}T${f.hora}:00`,
        status: 'agendado',
        valor: Number(f.valor) || 0,
        created_by: 'app',
      })
      // Atualiza próximo agendamento da cliente
      await update('clientes', f.cliente_id, {
        proximo_agendamento: `${f.data}T${f.hora}:00`,
      })
      notify.success('Agendamento criado!')
      onClose()
      blankReset()
    } catch {
      notify.error('Erro ao agendar.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Novo agendamento"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? 'Salvando…' : 'Agendar'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Cliente">
          <Select
            value={f.cliente_id}
            onChange={(e) => setF({ ...f, cliente_id: e.target.value })}
          >
            <option value="">Selecione…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Serviço">
          <Input
            value={f.servico}
            onChange={(e) => setF({ ...f, servico: e.target.value })}
            placeholder="Ex.: Corte + Hidratação"
          />
        </Field>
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
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data">
            <Input
              type="date"
              value={f.data}
              onChange={(e) => setF({ ...f, data: e.target.value })}
            />
          </Field>
          <Field label="Horário">
            <Input
              type="time"
              value={f.hora}
              onChange={(e) => setF({ ...f, hora: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Valor previsto (R$)" hint="Opcional">
          <Input
            type="number"
            inputMode="decimal"
            value={f.valor}
            onChange={(e) => setF({ ...f, valor: e.target.value })}
            placeholder="0,00"
          />
        </Field>
      </div>
    </Modal>
  )
}

function blank(defaultDate) {
  return {
    cliente_id: '',
    servico: '',
    funcionaria_id: '',
    data: format(defaultDate || new Date(), 'yyyy-MM-dd'),
    hora: '09:00',
    valor: '',
  }
}
