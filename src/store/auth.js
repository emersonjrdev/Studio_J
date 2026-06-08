import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { list } from '../lib/db'

// Usuários do modo demo (sem Supabase). Senha aceita: "studioj"
const DEMO_USERS = [
  {
    id: 'u-admin',
    email: 'juliana@studioj.com',
    nome: 'Juliana',
    role: 'admin',
  },
  {
    id: 'u-recep',
    email: 'recepcao@studioj.com',
    nome: 'Recepção',
    role: 'recepcionista',
  },
]

const DEMO_PASSWORD = 'studioj'
const DEMO_SESSION_KEY = 'studioj_session'

export const useAuth = create((set, get) => ({
  user: null,
  loading: true,
  error: '',

  async init() {
    if (isSupabaseConfigured) {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session?.user) {
        await get()._hydrateProfile(session.user)
      } else {
        set({ user: null, loading: false })
      }
      supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          get()._hydrateProfile(session.user)
        } else {
          set({ user: null })
        }
      })
      return
    }

    // Modo demo
    const raw = localStorage.getItem(DEMO_SESSION_KEY)
    set({ user: raw ? JSON.parse(raw) : null, loading: false })
  },

  async _hydrateProfile(authUser) {
    // Busca o perfil (role) na tabela users
    try {
      const rows = await list('users', {
        filters: { email: authUser.email },
      })
      const profile = rows[0]
      set({
        user: {
          id: profile?.id || authUser.id,
          email: authUser.email,
          nome: profile?.nome || authUser.email,
          role: profile?.role || 'recepcionista',
        },
        loading: false,
      })
    } catch {
      set({
        user: {
          id: authUser.id,
          email: authUser.email,
          nome: authUser.email,
          role: 'recepcionista',
        },
        loading: false,
      })
    }
  },

  async login(email, password) {
    set({ error: '' })
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) {
        set({ error: 'E-mail ou senha inválidos.' })
        return false
      }
      return true
    }

    // Modo demo
    const found = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    )
    if (!found || password !== DEMO_PASSWORD) {
      set({ error: 'E-mail ou senha inválidos. (demo: senha "studioj")' })
      return false
    }
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(found))
    set({ user: found })
    return true
  },

  loginDemoAs(role) {
    const found = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0]
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(found))
    set({ user: found, error: '' })
  },

  async logout() {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
    } else {
      localStorage.removeItem(DEMO_SESSION_KEY)
    }
    set({ user: null })
  },

  isAdmin() {
    return get().user?.role === 'admin'
  },
}))
