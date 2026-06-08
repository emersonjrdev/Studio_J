// Camada de acesso a dados.
// - Se o Supabase estiver configurado (.env), usa o Supabase.
// - Caso contrário, opera em "modo demo" sobre o localStorage,
//   permitindo que o sistema rode imediatamente para avaliação.

import { supabase, isSupabaseConfigured } from './supabase'
import { buildSeed } from './seed'

const LS_KEY = 'studioj_db_v1'

function loadMock() {
  const raw = localStorage.getItem(LS_KEY)
  if (raw) {
    try {
      return JSON.parse(raw)
    } catch {
      /* corrompido — recria */
    }
  }
  const data = buildSeed()
  localStorage.setItem(LS_KEY, JSON.stringify(data))
  return data
}

function saveMock(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data))
  // Notifica listeners de realtime (modo demo)
  window.dispatchEvent(new CustomEvent('studioj-db-change'))
}

function uid() {
  return 'id-' + Math.random().toString(36).slice(2, 10)
}

function applyOptions(rows, { order, filters } = {}) {
  let out = [...rows]
  if (filters) {
    for (const [col, val] of Object.entries(filters)) {
      out = out.filter((r) => r[col] === val)
    }
  }
  if (order) {
    const { column, ascending = true } = order
    out.sort((a, b) => {
      const va = a[column]
      const vb = b[column]
      if (va === vb) return 0
      const cmp = va > vb ? 1 : -1
      return ascending ? cmp : -cmp
    })
  }
  return out
}

export async function list(table, opts = {}) {
  if (isSupabaseConfigured) {
    let query = supabase.from(table).select('*')
    if (opts.filters) {
      for (const [col, val] of Object.entries(opts.filters)) {
        query = query.eq(col, val)
      }
    }
    if (opts.order) {
      query = query.order(opts.order.column, {
        ascending: opts.order.ascending ?? true,
      })
    }
    const { data, error } = await query
    if (error) throw error
    return data || []
  }
  const db = loadMock()
  return applyOptions(db[table] || [], opts)
}

export async function getById(table, id) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  }
  const db = loadMock()
  return (db[table] || []).find((r) => r.id === id) || null
}

export async function insert(table, row) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from(table)
      .insert(row)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const db = loadMock()
  const record = { id: uid(), ...row }
  db[table] = [record, ...(db[table] || [])]
  saveMock(db)
  return record
}

export async function update(table, id, patch) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from(table)
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const db = loadMock()
  db[table] = (db[table] || []).map((r) =>
    r.id === id ? { ...r, ...patch } : r,
  )
  saveMock(db)
  return db[table].find((r) => r.id === id)
}

export async function remove(table, id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) throw error
    return true
  }
  const db = loadMock()
  db[table] = (db[table] || []).filter((r) => r.id !== id)
  saveMock(db)
  return true
}

// Assina mudanças em uma tabela (realtime no Supabase, evento local no demo).
export function subscribe(table, callback) {
  if (isSupabaseConfigured) {
    const channel = supabase
      .channel(`realtime:${table}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => callback(),
      )
      .subscribe()
    return () => supabase.removeChannel(channel)
  }
  const handler = () => callback()
  window.addEventListener('studioj-db-change', handler)
  // sincroniza entre abas
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener('studioj-db-change', handler)
    window.removeEventListener('storage', handler)
  }
}

export function resetMock() {
  localStorage.removeItem(LS_KEY)
}
