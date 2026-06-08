import { useCallback, useEffect, useState } from 'react'
import { list, subscribe } from './db'

// Busca uma coleção e re-busca automaticamente em mudanças (realtime/demo).
export function useCollection(table, opts) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const optsKey = JSON.stringify(opts || {})

  const reload = useCallback(async () => {
    try {
      const rows = await list(table, opts)
      setData(rows)
    } catch (e) {
      console.error('Erro ao carregar', table, e)
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, optsKey])

  useEffect(() => {
    reload()
    const unsub = subscribe(table, reload)
    return unsub
  }, [table, reload])

  return { data, loading, reload, setData }
}
