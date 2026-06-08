import { format, parseISO, isValid } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function brl(value) {
  const n = Number(value) || 0
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function fmtDate(value, pattern = 'dd/MM/yyyy') {
  if (!value) return '—'
  const d = typeof value === 'string' ? parseISO(value) : value
  if (!isValid(d)) return '—'
  return format(d, pattern, { locale: ptBR })
}

export function fmtDateTime(value) {
  return fmtDate(value, "dd/MM/yyyy 'às' HH:mm")
}

export function fmtTime(value) {
  return fmtDate(value, 'HH:mm')
}

// Verifica se uma data de aniversário (yyyy-MM-dd) cai hoje (mês/dia).
export function isBirthdayToday(dataAniversario) {
  if (!dataAniversario) return false
  const d = parseISO(dataAniversario)
  if (!isValid(d)) return false
  const now = new Date()
  return d.getDate() === now.getDate() && d.getMonth() === now.getMonth()
}

export function initials(nome = '') {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
}

export function isToday(value) {
  if (!value) return false
  const d = typeof value === 'string' ? parseISO(value) : value
  if (!isValid(d)) return false
  const now = new Date()
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  )
}
