import type { AgentStatus, Level, OfficeState } from './types'

export const emptyState: OfficeState = { workspace: null, divisions: [], agents: [], tasks: [], transfers: [] }

export const MAX_DIVISIONS = 4
export const MAX_STAFF = 4

const LEVELS: Level[] = ['direktur', 'manajer', 'staf']
const STATUSES: AgentStatus[] = ['diam', 'bekerja', 'berpikir', 'melapor', 'istirahat']

function str(data: Record<string, unknown>, key: string): string {
  const v = data[key]
  if (typeof v !== 'string' || !v.trim()) throw new Error(`Field "data.${key}" wajib berupa teks`)
  return v.trim().slice(0, 80)
}

/**
 * Reducer murni: (state, event) -> state baru.
 * Melempar Error bila event tidak valid, sehingga data API yang salah tidak merusak kantor.
 */
export function applyEvent(s: OfficeState, type: string, data: Record<string, unknown>, now: number): OfficeState {
  const agent = (id: string) => {
    const a = s.agents.find((x) => x.id === id)
    if (!a) throw new Error(`Agen "${id}" tidak ditemukan`)
    return a
  }
  const patch = (id: string, p: object) => s.agents.map((a) => (a.id === id ? { ...a, ...p } : a))
  const task = (id: string) => {
    const t = s.tasks.find((x) => x.id === id)
    if (!t) throw new Error(`Tugas "${id}" tidak ditemukan`)
    return t
  }

  if (type === 'workspace.reset') return emptyState
  if (type === 'workspace.created') {
    const accent = typeof data.accent === 'string' && /^#[0-9a-f]{6}$/i.test(data.accent) ? data.accent : '#0f9d8a'
    return { ...emptyState, workspace: { name: str(data, 'name'), owner: str(data, 'owner'), accent } }
  }
  if (!s.workspace) throw new Error('Belum ada workspace. Kirim "workspace.created" lebih dulu')

  switch (type) {
    case 'division.created': {
      const id = str(data, 'id')
      if (s.divisions.some((d) => d.id === id)) throw new Error(`Divisi "${id}" sudah ada`)
      if (s.divisions.length >= MAX_DIVISIONS) throw new Error(`Maksimal ${MAX_DIVISIONS} divisi`)
      const color = typeof data.color === 'string' ? data.color : '#3b82f6'
      return { ...s, divisions: [...s.divisions, { id, name: str(data, 'name'), color }] }
    }
    case 'agent.joined': {
      const id = str(data, 'id')
      const level = str(data, 'level') as Level
      if (!LEVELS.includes(level)) throw new Error(`Level harus salah satu dari: ${LEVELS.join(', ')}`)
      if (s.agents.some((a) => a.id === id)) throw new Error(`Agen "${id}" sudah ada`)
      let divisionId: string | undefined
      if (level === 'direktur') {
        if (s.agents.some((a) => a.level === 'direktur')) throw new Error('Kursi direktur sudah terisi')
      } else {
        divisionId = str(data, 'divisionId')
        if (!s.divisions.some((d) => d.id === divisionId)) throw new Error(`Divisi "${divisionId}" belum dibuat`)
        const peers = s.agents.filter((a) => a.divisionId === divisionId && a.level === level).length
        if (level === 'manajer' && peers >= 1) throw new Error('Divisi ini sudah punya manajer')
        if (level === 'staf' && peers >= MAX_STAFF) throw new Error(`Maksimal ${MAX_STAFF} staf per divisi`)
      }
      const reportsTo = typeof data.reportsTo === 'string' ? data.reportsTo : undefined
      if (reportsTo) agent(reportsTo)
      return {
        ...s,
        agents: [...s.agents, { id, name: str(data, 'name'), role: str(data, 'role'), level, divisionId, reportsTo, status: 'diam', joinedAt: now }],
      }
    }
    case 'agent.status': {
      const id = str(data, 'agentId')
      agent(id)
      const status = str(data, 'status') as AgentStatus
      if (!STATUSES.includes(status)) throw new Error(`Status harus salah satu dari: ${STATUSES.join(', ')}`)
      return { ...s, agents: patch(id, { status }) }
    }
    case 'agent.message': {
      const id = str(data, 'agentId')
      agent(id)
      return { ...s, agents: patch(id, { message: { text: str(data, 'text'), until: now + 4200 } }) }
    }
    case 'task.assigned': {
      const id = str(data, 'id')
      const agentId = str(data, 'agentId')
      const target = agent(agentId)
      if (s.tasks.some((t) => t.id === id)) throw new Error(`Tugas "${id}" sudah ada`)
      const from = typeof data.from === 'string' ? data.from : target.reportsTo
      const transfers = from && s.agents.some((a) => a.id === from)
        ? [...s.transfers, { id: `${id}-kirim`, fromAgentId: from, toAgentId: agentId, startedAt: now }]
        : s.transfers
      return {
        ...s, transfers,
        tasks: [...s.tasks, { id, title: str(data, 'title'), agentId, progress: 0, done: false }],
        agents: patch(agentId, { status: 'bekerja' }),
      }
    }
    case 'task.progress': {
      const t = task(str(data, 'taskId'))
      const progress = Number(data.progress)
      if (!Number.isFinite(progress)) throw new Error('Field "data.progress" wajib berupa angka 0-100')
      return { ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, progress: Math.max(0, Math.min(100, progress)) } : x)) }
    }
    case 'task.completed': {
      const t = task(str(data, 'taskId'))
      const worker = agent(t.agentId)
      return {
        ...s,
        tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, progress: 100, done: true } : x)),
        agents: patch(worker.id, { status: worker.reportsTo ? 'melapor' : 'diam', message: { text: `Selesai: ${t.title}`, until: now + 5000 } }),
      }
    }
    default:
      throw new Error(`Tipe event "${type}" tidak dikenal`)
  }
}
