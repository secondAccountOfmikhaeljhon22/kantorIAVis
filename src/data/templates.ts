import type { OfficeEvent, OfficeState } from './types'

export interface DraftDivision { name: string; manager: string; staff: { name: string; role: string }[] }
export interface Draft { workspace: string; owner: string; accent: string; director: string; divisions: DraftDivision[] }

export const DIVISION_COLORS = ['#2f7de1', '#e2703a', '#8b5cf6', '#1f9d55']
export const ACCENTS = ['#0f9d8a', '#2f6fed', '#d9480f', '#7c3aed']

export const TEMPLATES: { key: string; label: string; divisions: DraftDivision[] }[] = [
  {
    key: 'software', label: 'Software house',
    divisions: [
      { name: 'Pengembangan', manager: 'Bima', staff: [{ name: 'Sari', role: 'Frontend' }, { name: 'Dodi', role: 'Backend' }] },
      { name: 'Desain', manager: 'Laras', staff: [{ name: 'Nanda', role: 'UI Designer' }] },
      { name: 'Pemasaran', manager: 'Raka', staff: [{ name: 'Putri', role: 'Penulis' }] },
    ],
  },
  {
    key: 'konten', label: 'Agensi konten',
    divisions: [
      { name: 'Redaksi', manager: 'Maya', staff: [{ name: 'Iqbal', role: 'Reporter' }, { name: 'Tiara', role: 'Editor' }] },
      { name: 'Visual', manager: 'Gilang', staff: [{ name: 'Ayu', role: 'Videografer' }, { name: 'Fajar', role: 'Desainer' }] },
    ],
  },
  { key: 'kosong', label: 'Susun sendiri', divisions: [{ name: 'Divisi 1', manager: 'Manajer 1', staff: [{ name: 'Staf 1', role: 'Asisten' }] }] },
]

export function draftToEvents(d: Draft): OfficeEvent[] {
  const events: OfficeEvent[] = [
    { type: 'workspace.created', data: { name: d.workspace, owner: d.owner, accent: d.accent } },
    ...d.divisions.map((v, i) => ({ type: 'division.created', data: { id: `div-${i}`, name: v.name, color: DIVISION_COLORS[i] } })),
    { type: 'agent.joined', data: { id: 'dir', name: d.director, role: 'Direktur', level: 'direktur' } },
  ]
  d.divisions.forEach((v, i) => {
    events.push({ type: 'agent.joined', data: { id: `m-${i}`, name: v.manager, role: `Manajer ${v.name}`, level: 'manajer', divisionId: `div-${i}`, reportsTo: 'dir' } })
  })
  d.divisions.forEach((v, i) => {
    v.staff.forEach((p, j) => {
      events.push({ type: 'agent.joined', data: { id: `s-${i}-${j}`, name: p.name, role: p.role, level: 'staf', divisionId: `div-${i}`, reportsTo: `m-${i}` } })
    })
  })
  return events
}

/** Contoh alur kerja, memakai format yang sama dengan API. */
export function demoEvents(s: OfficeState): OfficeEvent[] {
  const dir = s.agents.find((a) => a.level === 'direktur')
  const manager = s.agents.find((a) => a.level === 'manajer')
  const staff = s.agents.filter((a) => a.level === 'staf')
  const worker = staff.find((a) => a.divisionId === manager?.divisionId) ?? staff[0] ?? manager ?? dir
  if (!worker) return []
  const run = Date.now().toString(36)
  const t1 = `t1-${run}`
  const t2 = `t2-${run}`
  const events: OfficeEvent[] = []
  if (dir) events.push({ type: 'agent.message', data: { agentId: dir.id, text: 'Kita mulai sprint hari ini' } })
  if (manager) events.push(
    { type: 'task.assigned', data: { id: t1, agentId: manager.id, title: 'Susun rencana kerja' } },
    { type: 'task.progress', data: { taskId: t1, progress: 60 } },
  )
  events.push(
    { type: 'task.assigned', data: { id: t2, agentId: worker.id, title: 'Buat halaman beranda' } },
    { type: 'task.progress', data: { taskId: t2, progress: 45 } },
    { type: 'task.progress', data: { taskId: t2, progress: 85 } },
    { type: 'task.completed', data: { taskId: t2 } },
  )
  if (manager) events.push({ type: 'task.completed', data: { taskId: t1 } }, { type: 'agent.status', data: { agentId: manager.id, status: 'diam' } })
  events.push({ type: 'agent.status', data: { agentId: worker.id, status: 'istirahat' } })
  const other = staff.find((a) => a.id !== worker.id)
  if (other) events.push({ type: 'agent.status', data: { agentId: other.id, status: 'berpikir' } })
  events.push({ type: 'agent.status', data: { agentId: worker.id, status: 'diam' } })
  return events
}
