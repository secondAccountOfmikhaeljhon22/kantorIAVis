import type { Agent, Division } from '../data/types'

export type Vec = [number, number] // x, z

export const FRONT = 9
export const BACK = -12
export const CROSS = -1.4
export const DIV_W = 7

export const roomWidth = (divisions: number) => Math.max(divisions * DIV_W + 6, 20)
export const divisionX = (index: number, count: number) => (index - (count - 1) / 2) * DIV_W

/** Posisi meja berdasarkan hirarki: direktur paling belakang, manajer di tengah, staf di depan. */
export function deskOf(agent: Agent, agents: Agent[], divisions: Division[]): Vec {
  if (agent.level === 'direktur') return [0, -8.6]
  const i = Math.max(0, divisions.findIndex((d) => d.id === agent.divisionId))
  const cx = divisionX(i, divisions.length)
  if (agent.level === 'manajer') return [cx, -3.9]
  const n = agents.filter((a) => a.level === 'staf' && a.divisionId === agent.divisionId).findIndex((a) => a.id === agent.id)
  return [cx + (n % 2 === 0 ? -1.8 : 1.8), 1.5 + Math.floor(n / 2) * 3.4]
}

export interface Spot { pos: Vec; aisle: number; face: number; sit: boolean }

export function spotOf(agent: Agent, agents: Agent[], divisions: Division[]): Spot {
  const half = roomWidth(divisions.length) / 2
  const aisleFor = (a: Agent) =>
    a.level === 'direktur' ? -half + 1.3 : divisionX(divisions.findIndex((d) => d.id === a.divisionId), divisions.length)

  if (agent.status === 'istirahat') {
    const k = agents.filter((a) => a.status === 'istirahat').findIndex((a) => a.id === agent.id)
    return { pos: [half - 2 - (k % 3) * 0.9, -10.9], aisle: half - 1.3, face: 0, sit: true }
  }
  const boss = agent.status === 'melapor' ? agents.find((a) => a.id === agent.reportsTo) : undefined
  if (boss) {
    const [bx, bz] = deskOf(boss, agents, divisions)
    return { pos: [bx, bz + 1.15], aisle: aisleFor(boss), face: Math.PI, sit: false }
  }
  const [x, z] = deskOf(agent, agents, divisions)
  return { pos: [x, z - 0.75], aisle: aisleFor(agent), face: 0, sit: true }
}

/** Jalur lewat lorong supaya karakter tidak menembus meja. */
export function route(from: Vec, fromAisle: number, to: Spot): Vec[] {
  const [tx, tz] = to.pos
  return [
    [fromAisle, from[1]],
    [fromAisle, CROSS],
    [to.aisle, CROSS],
    [to.aisle, tz],
    [tx, tz],
  ]
}
