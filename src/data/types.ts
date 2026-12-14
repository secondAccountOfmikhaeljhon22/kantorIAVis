export type Level = 'direktur' | 'manajer' | 'staf'
export type AgentStatus = 'diam' | 'bekerja' | 'berpikir' | 'melapor' | 'istirahat'

export interface Workspace { name: string; owner: string; accent: string }
export interface Division { id: string; name: string; color: string }
export interface Agent {
  id: string; name: string; role: string; level: Level
  divisionId?: string; reportsTo?: string
  status: AgentStatus; joinedAt: number
  message?: { text: string; until: number }
}
export interface Task { id: string; title: string; agentId: string; progress: number; done: boolean }
export interface Transfer { id: string; fromAgentId: string; toAgentId: string; startedAt: number }

export interface OfficeState {
  workspace: Workspace | null
  divisions: Division[]
  agents: Agent[]
  tasks: Task[]
  transfers: Transfer[]
}

/** Bentuk satu event dari API. Semua animasi berasal dari sini. */
export interface OfficeEvent { id?: string; type: string; data: Record<string, unknown> }
