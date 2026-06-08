import { useMemo, useState } from 'react'
import { parseISO, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useCollection } from '../lib/useCollection'
import { insert, remove } from '../lib/db'
import { useNotify } from '../store/notify'
import {
  Button,
  Card,
  Input,
  Select,
  Field,
  Modal,
  Badge,
  StatCard,
} from '../components/ui'
import { brl, fmtDate, isToday } from '../lib/format'

export default function Financeiro() {
  const notify = useNotify()
  const { data: transacoes } = useCollection('transacoes', {
    order: { column: 'created_at', ascending: false },
  })
  const { data: atendimentos } = useCollection('atendimentos')
  const { data: funcionarias } = useCollection('users')

  const [mes, setMes] = useState(format(new Date(), 'yyyy-MM'))
  const [open, setOpen] = useState(false)
  const [desp, setDesp] = useState({
    descricao: '',
    valor: '',
    categoria: 'despesa',
  })

  const doMes = useMemo(
    () => transacoes.filter((t) => (t.created_at || '').startsWith(mes)),
    [transacoes, mes],
  )

  const entradas = doMes
    .filter((t) => t.tipo === 'entrada')
    .reduce((s, t) => s + Number(t.valor), 0)
  const saidas = doMes
    .filter((t) => t.tipo === 'saida')
    .reduce((s, t) => s + Number(t.valor), 0)
  const receitaServicos = doMes
    .filter((t) => t.tipo === 'entrada' && t.categoria === 'servico')
    .reduce((s, t) => s + Number(t.valor), 0)
  const receitaProdutos = doMes
    .filter((t) => t.tipo === 'entrada' && t.categoria === 'produto')
    .reduce((s, t) => s + Number(t.valor), 0)

  const caixaHoje = transacoes
    .filter((t) => isToday(t.created_at))
    .reduce(
      (s, t) => s + (t.tipo === 'entrada' ? 1 : -1) * Number(t.valor),
      0,
    )

  // Comissões: soma de atendimentos concluídos do mês por funcionária * taxa
  const comissoes = useMemo(() => {
    const atendMes = atendimentos.filter(
      (a) => a.status === 'concluido' && (a.data || '').startsWith(mes),
    )
    return funcionarias
      .map((f) => {
        const total = atendMes
          .filter((a) => a.funcionaria_id === f.id)
          .reduce((s, a) => s + Number(a.valor || 0), 0)
        const taxa = Number(f.comissao ?? 0)
        return { nome: f.nome, total, taxa, comissao: total * taxa }
      })
      .filter((c) => c.total > 0)
  }, [atendimentos, funcionarias, mes])

  async function addDespesa() {
    if (!desp.descricao.trim() || !desp.valor)
      return notify.error('Preencha descrição e valor.')
    await insert('transacoes', {
      tipo: 'saida',
      descricao: desp.descricao,
      valor: Number(desp.valor),
      categoria: desp.categoria,
      referencia_id: '',
      created_at: new Date().toISOString().slice(0, 10),
    })
    notify.success('Despesa registrada.')
    setOpen(false)
    setDesp({ descricao: '', valor: '', categoria: 'despesa' })
  }

  async function delTransacao(id) {
    if (!confirm('Excluir este lançamento?')) return
    await remove('transacoes', id)
  }

  function exportCSV() {
    const header = 'data,tipo,categoria,descricao,valor\n'
    const rows = doMes
      .map(
        (t) =>
          `${t.created_at},${t.tipo},${t.categoria},"${(t.descricao || '').replace(/"/g, "'")}",${t.valor}`,
      )
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `financeiro-${mes}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-ink">Financeiro</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV}>
            ⬇️ CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            🖨️ PDF
          </Button>
          <Button size="sm" onClick={() => setOpen(true)}>
            + Despesa
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Caixa de hoje" value={brl(caixaHoje)} accent="green" icon="💵" />
        <StatCard label="Entradas (mês)" value={brl(entradas)} accent="blue" icon="⬆️" />
        <StatCard label="Saídas (mês)" value={brl(saidas)} accent="amber" icon="⬇️" />
        <StatCard
          label="Saldo do mês"
          value={brl(entradas - saidas)}
          accent="pink"
          icon="📊"
        />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm text-ink/50">Mês:</span>
        <Input
          type="month"
          value={mes}
          onChange={(e) => setMes(e.target.value)}
          className="max-w-[180px]"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Receita serviços x produtos */}
        <Card className="p-4">
          <h2 className="font-display text-lg text-ink">
            Receita do mês
          </h2>
          <p className="text-xs text-ink/45 mb-3 capitalize">
            {format(parseISO(mes + '-01'), "MMMM 'de' yyyy", { locale: ptBR })}
          </p>
          <RevenueBar
            label="Serviços"
            value={receitaServicos}
            total={receitaServicos + receitaProdutos}
            color="bg-primary"
          />
          <RevenueBar
            label="Produtos"
            value={receitaProdutos}
            total={receitaServicos + receitaProdutos}
            color="bg-sky-400"
          />
        </Card>

        {/* Comissões */}
        <Card className="p-4">
          <h2 className="font-display text-lg text-ink">Comissões</h2>
          <p className="text-xs text-ink/45 mb-3">
            Sobre serviços concluídos no mês
          </p>
          <div className="space-y-2">
            {comissoes.length === 0 && (
              <p className="py-4 text-center text-sm text-ink/40">
                Nenhum serviço concluído no mês.
              </p>
            )}
            {comissoes.map((c) => (
              <div
                key={c.nome}
                className="flex items-center justify-between rounded-xl border border-black/5 p-3"
              >
                <div>
                  <p className="font-medium text-ink">{c.nome}</p>
                  <p className="text-xs text-ink/50">
                    {brl(c.total)} × {(c.taxa * 100).toFixed(0)}%
                  </p>
                </div>
                <span className="font-semibold text-primary-dark">
                  {brl(c.comissao)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Extrato */}
      <Card className="p-4">
        <h2 className="font-display text-lg text-ink">Lançamentos do mês</h2>
        <div className="mt-3 divide-y divide-black/5">
          {doMes.length === 0 && (
            <p className="py-6 text-center text-sm text-ink/40">
              Nenhum lançamento neste mês.
            </p>
          )}
          {doMes.map((t) => (
            <div key={t.id} className="flex items-center gap-3 py-2.5">
              <Badge color={t.tipo === 'entrada' ? 'green' : 'red'}>
                {t.tipo === 'entrada' ? '+' : '−'}
              </Badge>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ink">{t.descricao}</p>
                <p className="text-xs text-ink/40">
                  {fmtDate(t.created_at)} • {t.categoria}
                </p>
              </div>
              <span
                className={`font-semibold ${
                  t.tipo === 'entrada' ? 'text-emerald-600' : 'text-red-500'
                }`}
              >
                {t.tipo === 'entrada' ? '+' : '−'}
                {brl(t.valor)}
              </span>
              <button
                onClick={() => delTransacao(t.id)}
                className="text-ink/30 hover:text-red-500"
                title="Excluir"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nova despesa"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={addDespesa}>Registrar</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Descrição">
            <Input
              value={desp.descricao}
              onChange={(e) =>
                setDesp({ ...desp, descricao: e.target.value })
              }
              placeholder="Ex.: Conta de luz"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Valor (R$)">
              <Input
                type="number"
                value={desp.valor}
                onChange={(e) => setDesp({ ...desp, valor: e.target.value })}
              />
            </Field>
            <Field label="Categoria">
              <Select
                value={desp.categoria}
                onChange={(e) =>
                  setDesp({ ...desp, categoria: e.target.value })
                }
              >
                <option value="despesa">Despesa geral</option>
                <option value="insumo">Insumo</option>
                <option value="salario">Salário</option>
                <option value="aluguel">Aluguel</option>
              </Select>
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function RevenueBar({ label, value, total, color }) {
  const pct = total > 0 ? (value / total) * 100 : 0
  return (
    <div className="mb-3">
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-ink/70">{label}</span>
        <span className="font-medium text-ink">
          {brl(value)} ({pct.toFixed(0)}%)
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/5">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
