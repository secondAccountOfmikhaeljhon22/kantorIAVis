import { create } from 'zustand'
import { applyEvent, emptyState } from './events'
import type { OfficeEvent, OfficeState } from './types'

export type Screen = 'lobby' | 'booting' | 'setup' | 'office'
export interface LogItem { key: number; type: string; ok: boolean; note: string }

interface Store extends OfficeState {
  screen: Screen
  selectedId: string | null
  log: LogItem[]
  pending: number
  panelOpen: boolean
  setPanel: (open: boolean) => void
  go: (screen: Screen) => void
  select: (id: string | null) => void
  /** Terapkan satu event sekarang juga. */
  emit: (e: OfficeEvent) => boolean
  /** Antrekan event agar animasinya berurutan. */
  enqueue: (events: OfficeEvent[]) => void
  reset: () => void
}

const KEY = 'kantorai.v1'

function load(): OfficeState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as OfficeState
      return { ...emptyState, ...s, transfers: [], agents: s.agents.map((a) => ({ ...a, joinedAt: 0, status: 'diam', message: undefined })) }
    }
  } catch { /* penyimpanan tidak tersedia */ }
  return emptyState
}

function save(s: OfficeState) {
  try {
    const { workspace, divisions, agents, tasks } = s
    localStorage.setItem(KEY, JSON.stringify({ workspace, divisions, agents, tasks }))
  } catch { /* abaikan */ }
}

const queue: OfficeEvent[] = []
let timer: number | undefined
let logKey = 0

const DELAY: Record<string, number> = {
  'agent.joined': 650, 'division.created': 120, 'workspace.created': 60,
  'task.assigned': 2200, 'task.progress': 1400, 'task.completed': 3200, 'agent.message': 1800,
}

export const useStore = create<Store>((set, get) => {
  const drain = () => {
    const next = queue.shift()
    set({ pending: queue.length })
    if (!next) { timer = undefined; return }
    get().emit(next)
    timer = window.setTimeout(drain, DELAY[next.type] ?? 900)
  }
  return {
    ...load(),
    screen: 'lobby',
    selectedId: null,
    log: [],
    pending: 0,
    panelOpen: window.innerWidth > 800,
    setPanel: (panelOpen) => set({ panelOpen }),
    go: (screen) => set({ screen, selectedId: null }),
    select: (selectedId) => set({ selectedId }),
    emit: (e) => {
      let ok = true
      let note = ''
      try {
        if (!e || typeof e.type !== 'string') throw new Error('Event harus punya "type"')
        const data = e.data && typeof e.data === 'object' ? e.data : {}
        const next = applyEvent(get(), e.type, data, Date.now())
        set(next)
        save(get())
        note = String(data.name ?? data.title ?? data.text ?? data.status ?? data.taskId ?? '')
      } catch (err) {
        ok = false
        note = (err as Error).message
      }
      set((s) => ({ log: [{ key: ++logKey, type: e?.type ?? '?', ok, note }, ...s.log].slice(0, 40) }))
      return ok
    },
    enqueue: (events) => {
      queue.push(...events)
      set({ pending: queue.length })
      if (timer === undefined) drain()
    },
    reset: () => {
      queue.length = 0
      window.clearTimeout(timer)
      timer = undefined
      set({ ...emptyState, log: [], pending: 0, screen: 'lobby', selectedId: null })
      save(emptyState)
    },
  }
})
