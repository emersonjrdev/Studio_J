import { useEffect, useRef } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/auth'
import { initials, isBirthdayToday } from '../lib/format'
import { isSupabaseConfigured } from '../lib/supabase'
import { list } from '../lib/db'
import { useNotify } from '../store/notify'
import NavIcon from './NavIcon'

const SECTIONS = [
  {
    title: 'Principal',
    items: [
      { to: '/', label: 'Início', icon: '🏠', end: true },
      { to: '/clientes', label: 'Clientes', icon: '👩' },
      { to: '/agenda', label: 'Agenda', icon: '📅' },
    ],
  },
  {
    title: 'Estoque',
    items: [
      { to: '/estoque-uso', label: 'Estoque de uso', icon: '🧴' },
      { to: '/estoque-loja', label: 'Loja', icon: '🛍️' },
    ],
  },
  {
    title: 'Gestão',
    items: [
      { to: '/financeiro', label: 'Financeiro', icon: '💰', adminOnly: true },
    ],
  },
]

// Itens para o bottom-nav mobile (achatado)
const MOBILE_NAV = [
  { to: '/', label: 'Início', icon: 'home', end: true },
  { to: '/clientes', label: 'Clientes', icon: 'users' },
  { to: '/agenda', label: 'Agenda', icon: 'calendar' },
  { to: '/estoque-uso', label: 'Uso', icon: 'flask' },
  { to: '/estoque-loja', label: 'Loja', icon: 'bag' },
  { to: '/financeiro', label: 'Financeiro', icon: 'wallet', adminOnly: true },
]

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const notify = useNotify()
  const alerted = useRef(false)
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    if (!user || alerted.current) return
    alerted.current = true
    ;(async () => {
      try {
        const [clientes, estoque] = await Promise.all([
          list('clientes'),
          list('estoque_uso'),
        ])
        clientes
          .filter((c) => isBirthdayToday(c.data_aniversario))
          .forEach((c) =>
            notify.push(`🎂 Hoje é aniversário de ${c.nome}!`, 'info'),
          )
        const baixo = estoque.filter(
          (e) => Number(e.quantidade) <= Number(e.nivel_minimo),
        )
        if (baixo.length > 0) {
          notify.push(`⚠️ ${baixo.length} item(ns) com estoque baixo.`, 'info')
        }
      } catch {
        /* silencioso */
      }
    })()
  }, [user, notify])

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  const mobileItems = MOBILE_NAV.filter((i) => !i.adminOnly || isAdmin)

  return (
    <div className="min-h-full bg-page">
      {/* Sidebar desktop (dark) */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-[220px] flex-col bg-sidebar px-3 py-5 text-white">
        {/* Logo */}
        <div className="flex items-center gap-3 px-2">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white p-1 shadow-[0_4px_12px_rgba(0,0,0,0.25)]">
            <img
              src="/logo-studio-j.png"
              alt="Studio J"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="leading-none">
            <span className="font-display text-base tracking-[0.2em] text-white">
              STUDIO
            </span>
            <span className="font-display text-lg italic text-primary"> J</span>
          </span>
        </div>

        {/* Nav por seções */}
        <nav className="mt-7 flex-1 space-y-5 overflow-y-auto">
          {SECTIONS.map((section) => {
            const items = section.items.filter(
              (i) => !i.adminOnly || isAdmin,
            )
            if (items.length === 0) return null
            return (
              <div key={section.title}>
                <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/30">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-[13px] font-medium transition ${
                          isActive
                            ? 'border-primary bg-primary/[0.18] text-white'
                            : 'border-transparent text-white/50 hover:text-white/85 hover:bg-white/5'
                        }`
                      }
                    >
                      <span className="text-base">{item.icon}</span>
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )
          })}
        </nav>

        {/* Footer do usuário */}
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-medium text-white">
            {initials(user?.nome)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-white">
              {user?.nome}
            </p>
            <p className="truncate text-[11px] capitalize text-white/40">
              {user?.role}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg p-1.5 text-white/40 hover:bg-white/10 hover:text-white"
            title="Sair"
          >
            ⏻
          </button>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between border-b border-primary/10 bg-white/90 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white p-0.5 shadow-[0_2px_6px_rgba(233,30,140,0.2)] ring-1 ring-primary/10">
            <img
              src="/logo-studio-j.png"
              alt="Studio J"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="leading-none">
            <span className="font-display text-sm tracking-[0.2em] text-ink">
              STUDIO
            </span>
            <span className="font-display text-base italic text-primary">
              {' '}
              J
            </span>
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-full bg-primary-light px-2.5 py-1.5 text-xs font-medium text-primary-dark"
          aria-label="Sair"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-[10px] text-white">
            {initials(user?.nome)}
          </span>
          <NavIcon name="logout" size={16} className="!h-6 !w-6 !rounded-full text-primary-dark" />
        </button>
      </header>

      {/* Conteúdo */}
      <main className="md:pl-[220px]">
        <div className="mx-auto max-w-5xl px-4 pb-28 pt-5 md:pb-10 md:pt-8">
          {!isSupabaseConfigured && <DemoBanner />}
          {children}
        </div>
      </main>

      {/* Bottom nav mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-flow-col auto-cols-fr border-t border-primary/10 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(26,10,16,0.06)]">
        {mobileItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium transition ${
                isActive ? 'text-primary' : 'text-ink/40'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-0 h-0.5 w-7 rounded-full bg-primary" />
                )}
                <NavIcon name={item.icon} active={isActive} size={18} />
                <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function DemoBanner() {
  return (
    <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
      <strong>Modo demonstração.</strong> Os dados ficam salvos só neste
      navegador. Configure o Supabase no arquivo <code>.env</code> para uso real.
    </div>
  )
}
