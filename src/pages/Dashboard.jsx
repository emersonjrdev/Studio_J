import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useAuth } from '../store/auth'
import { useCollection } from '../lib/useCollection'
import { Card, StatCard, StatusBadge, Badge, Spinner } from '../components/ui'
import Avatar from '../components/Avatar'
import { brl, fmtTime, isBirthdayToday, isToday } from '../lib/format'

export default function Dashboard() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const { data: agendamentos, loading: l1 } = useCollection('agendamentos', {
    order: { column: 'data_hora', ascending: true },
  })
  const { data: clientes, loading: l2 } = useCollection('clientes')
  const { data: estoqueUso } = useCollection('estoque_uso')
  const { data: estoqueLoja } = useCollection('estoque_loja')
  const { data: transacoes } = useCollection('transacoes')

  const loading = l1 || l2
  const clienteMap = Object.fromEntries(clientes.map((c) => [c.id, c]))

  const hoje = agendamentos.filter(
    (a) => isToday(a.data_hora) && a.status !== 'cancelado',
  )
  const clientesHoje = new Set(hoje.map((a) => a.cliente_id)).size
  const aniversariantes = clientes.filter((c) =>
    isBirthdayToday(c.data_aniversario),
  )
  const estoqueBaixo = estoqueUso.filter(
    (e) => Number(e.quantidade) <= Number(e.nivel_minimo),
  )
  const lojaBaixa = estoqueLoja.filter((e) => Number(e.quantidade) <= 3)
  const totalAlertas = estoqueBaixo.length + lojaBaixa.length

  const caixaHoje = transacoes
    .filter((t) => isToday(t.created_at))
    .reduce(
      (acc, t) => acc + (t.tipo === 'entrada' ? 1 : -1) * Number(t.valor),
      0,
    )

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink">
            Olá, {user?.nome?.split(' ')[0]} 💕
          </h1>
          <p className="text-sm text-ink/50">Aqui está o resumo do seu dia.</p>
        </div>
        <span className="rounded-full bg-primary-light px-3.5 py-1.5 text-xs font-medium capitalize text-primary">
          {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
        </span>
      </div>

      {/* Banner aniversariante */}
      {aniversariantes.length > 0 && (
        <div className="rounded-[14px] bg-gradient-to-br from-[#fce4ec] to-[#f8bbd0] p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-xl text-white shadow-[0_4px_12px_rgba(233,30,140,0.35)]">
              🎂
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg text-primary-dark">
                {aniversariantes.length === 1
                  ? `${aniversariantes[0].nome} faz aniversário hoje! 🎉`
                  : `${aniversariantes.length} clientes fazem aniversário hoje! 🎉`}
              </p>
              <p className="text-xs text-primary-dark/70">
                Que tal um mimo ou uma mensagem especial?
              </p>
            </div>
          </div>
          {aniversariantes.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {aniversariantes.map((c) => (
                <Link
                  key={c.id}
                  to={`/clientes/${c.id}`}
                  className="flex items-center gap-2 rounded-full bg-white/70 px-2.5 py-1 text-xs font-medium text-primary-dark hover:bg-white"
                >
                  <Avatar nome={c.nome} foto={c.foto_url} size={20} />
                  {c.nome}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Agendamentos hoje" value={hoje.length} icon="📅" />
        <StatCard label="Clientes hoje" value={clientesHoje} icon="👩" />
        <StatCard
          label="Estoque baixo"
          value={totalAlertas}
          icon="⚠️"
          alert={totalAlertas > 0}
        />
        {isAdmin && (
          <StatCard
            label="Caixa do dia"
            value={brl(caixaHoje)}
            icon="💰"
            highlight
          />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Agenda de hoje */}
        <Card className="p-[18px]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-ink">Agenda de hoje</h2>
            <Link to="/agenda" className="text-xs text-primary hover:underline">
              Ver tudo
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {hoje.length === 0 && (
              <p className="py-6 text-center text-sm text-ink/40">
                Nenhum agendamento para hoje.
              </p>
            )}
            {hoje.map((a) => {
              const cliente = clienteMap[a.cliente_id]
              return (
                <div
                  key={a.id}
                  className="flex items-center gap-3 rounded-xl border border-primary/5 p-2.5"
                >
                  <span className="grid h-9 shrink-0 place-items-center rounded-md bg-primary-light px-2 text-xs font-semibold text-primary">
                    {fmtTime(a.data_hora)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-medium text-ink">
                        {cliente?.nome || 'Cliente'}
                      </p>
                      {isBirthdayToday(cliente?.data_aniversario) && (
                        <Badge color="pink">🎂</Badge>
                      )}
                    </div>
                    <p className="truncate text-xs text-ink/50">{a.servico}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              )
            })}
          </div>
        </Card>

        {/* Alertas de estoque */}
        <Card className="p-[18px]">
          <h2 className="font-display text-lg text-ink">Alertas de estoque</h2>
          <div className="mt-3 space-y-3">
            {totalAlertas === 0 && (
              <p className="py-6 text-center text-sm text-ink/40">
                Tudo certo com o estoque. ✅
              </p>
            )}
            {estoqueBaixo.map((e) => {
              const pct = Math.min(
                100,
                (Number(e.quantidade) / (Number(e.nivel_minimo) || 1)) * 100,
              )
              return (
                <div key={e.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{e.nome}</span>
                    <span className="text-primary">
                      {e.quantidade}
                      {e.unidade} / {e.nivel_minimo}
                      {e.unidade}
                    </span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-primary-light">
                    <div
                      className="h-full rounded-full bg-warn"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-[10px] text-ink/40">
                    Estoque de uso · repor em breve
                  </p>
                </div>
              )
            })}
            {lojaBaixa.map((e) => {
              const pct = Math.min(100, (Number(e.quantidade) / 3) * 100)
              return (
                <div key={e.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{e.nome}</span>
                    <span className="text-primary">{e.quantidade} un</span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-primary-light">
                    <div
                      className="h-full rounded-full bg-warn"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-[10px] text-ink/40">
                    Loja · estoque baixo
                  </p>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
