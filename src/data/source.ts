import { useStore } from './store'
import type { OfficeEvent } from './types'

/**
 * Sambungan ke backend (mis. Laravel). Aktif bila VITE_KANTOR_API diisi.
 * Kontrak: GET {url}?after={idEventTerakhir}  ->  { "events": [ {id, type, data}, ... ] }
 */
export function connectApi(url: string, intervalMs = 2000): () => void {
  let after = ''
  let stopped = false
  let timer: number | undefined

  const poll = async () => {
    try {
      const target = new URL(url, window.location.href)
      if (after) target.searchParams.set('after', after)
      const res = await fetch(target, { headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const body = (await res.json()) as { events?: OfficeEvent[] }
      const events = body.events ?? []
      if (events.length) {
        after = events[events.length - 1].id ?? after
        useStore.getState().enqueue(events)
      }
    } catch (err) {
      console.warn('KantorAI: gagal mengambil event', err)
    }
    if (!stopped) timer = window.setTimeout(poll, intervalMs)
  }
  poll()
  return () => { stopped = true; window.clearTimeout(timer) }
}
