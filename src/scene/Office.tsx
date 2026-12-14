import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../data/store'
import type { Transfer } from '../data/types'
import { Character } from './Character'
import { MAX_STAFF } from '../data/events'
import { Art, Cabinet, Clock, Cooler, MeetingTable, Pantry, Planter, Printer, Rug, Servers, Shelf, Whiteboard } from './props'
import { BACK, DIV_W, FRONT, deskOf, divisionX, roomWidth, spotOf, type Vec } from './layout'
import { Box, Plant, Sign, SideWall, Sofa, Tag, WALL_H } from './parts'

function Desk({ at, color, working, boss }: { at: Vec; color: string; working: boolean; boss?: boolean }) {
  const w = boss ? 2.6 : 1.8
  return (
    <group position={[at[0], 0, at[1]]}>
      <Box size={[w, 0.09, 0.85]} color={boss ? '#7a5138' : '#e9d8bd'} position={[0, 0.82, 0]} />
      {[-w / 2 + 0.1, w / 2 - 0.1].map((x) => <Box key={x} size={[0.09, 0.8, 0.75]} color="#33415c" position={[x, 0.4, 0]} />)}
      <Box size={[0.78, 0.46, 0.06]} color="#1d2740" position={[0, 1.14, 0.18]} />
      <Box size={[0.12, 0.1, 0.12]} color="#1d2740" position={[0, 0.91, 0.18]} />
      <mesh position={[0, 1.14, 0.145]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.7, 0.38]} />
        <meshBasicMaterial color={working ? '#7ee6c4' : '#3a4766'} toneMapped={false} />
      </mesh>
      <Box size={[0.56, 0.03, 0.2]} color="#cbd5e1" position={[0, 0.88, -0.2]} />
      <Box size={[w, 0.45, 0.05]} color={color} position={[0, 0.52, 0.4]} />
      <Box size={[0.13, 0.16, 0.13]} color={color} position={[w / 2 - 0.22, 0.95, -0.15]} />
      <Box size={[0.3, 0.05, 0.38]} color="#ffffff" position={[-w / 2 + 0.28, 0.89, -0.1]} />
      <Box size={[0.62, 0.1, 0.55]} color="#3b4566" position={[0, 0.48, -0.85]} />
      <Box size={[0.62, 0.7, 0.1]} color="#3b4566" position={[0, 0.85, -1.16]} />
      <Box size={[0.1, 0.45, 0.1]} color="#1d2740" position={[0, 0.23, -0.85]} />
    </group>
  )
}

/** Garis hirarki di lantai: atasan -> bawahan. */
function Line({ a, b, color }: { a: Vec; b: Vec; color: string }) {
  const seg = (p: Vec, q: Vec, key: string) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1])
    return len < 0.01 ? null : (
      <mesh key={key} position={[(p[0] + q[0]) / 2, 0.045, (p[1] + q[1]) / 2]}>
        <boxGeometry args={[Math.abs(q[0] - p[0]) + 0.1, 0.02, Math.abs(q[1] - p[1]) + 0.1]} />
        <meshBasicMaterial color={color} />
      </mesh>
    )
  }
  const mid = a[1] + (b[1] - a[1]) * 0.55
  return <>{seg(a, [a[0], mid], 'a')}{seg([a[0], mid], [b[0], mid], 'b')}{seg([b[0], mid], b, 'c')}</>
}

/** Berkas tugas yang terbang dari pemberi ke penerima. */
function Paper({ t, from, to }: { t: Transfer; from: Vec; to: Vec }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    const k = Math.min(1, (Date.now() - t.startedAt) / 1600)
    const g = ref.current!
    g.visible = k < 1
    g.position.set(from[0] + (to[0] - from[0]) * k, 1.6 + Math.sin(k * Math.PI) * 2.4, from[1] + (to[1] - from[1]) * k)
    g.rotation.y = k * 8
  })
  return (
    <group ref={ref}>
      <Box size={[0.5, 0.04, 0.65]} color="#ffffff" />
      <Box size={[0.3, 0.02, 0.06]} color="#f5a524" position={[0, 0.035, -0.15]} />
      <Box size={[0.3, 0.02, 0.06]} color="#f5a524" position={[0, 0.035, 0.05]} />
    </group>
  )
}

export function Office() {
  const { workspace, divisions, agents, tasks, transfers, selectedId, select } = useStore()
  const width = roomWidth(divisions.length)
  const half = width / 2
  const depth = FRONT - BACK
  const accent = workspace?.accent ?? '#0f9d8a'
  const byId = (id?: string) => agents.find((a) => a.id === id)

  useEffect(() => () => { document.body.style.cursor = '' }, [])

  return (
    <group>
      <Box size={[width, 0.3, 90]} color="#c9d3e3" position={[0, -0.15, BACK + 45]} />
      <Box size={[width, WALL_H, 0.3]} color="#e8edf6" position={[0, WALL_H / 2, BACK]} castShadow={false} />
      <Box size={[width, 0.18, 0.08]} color={accent} position={[0, 3.6, BACK + 0.18]} />
      {[-half, half].map((x) => <SideWall key={x} x={x} z={BACK + 45} depth={90} windows={[-7, -3, 1, 5]} />)}
      <Box size={[width / 2 - 1.5, 0.5, 0.25]} color="#33415c" position={[-half / 2 - 0.75, 0.25, FRONT]} />
      <Box size={[width / 2 - 1.5, 0.5, 0.25]} color="#33415c" position={[half / 2 + 0.75, 0.25, FRONT]} />
      <Box size={[3, 0.04, 1.2]} color={accent} position={[0, 0.02, FRONT - 0.5]} />
      <Sign title={workspace?.name ?? 'KantorAI'} sub={`Dipimpin ${workspace?.owner ?? ''}`} size={[6.4, 1.6]} position={[0, 2.4, BACK + 0.17]} bg={accent} />
      <Box size={[6, 0.03, 3.6]} color="#8d9bb8" position={[0, 0.02, -9]} />

      {Array.from({ length: Math.floor(depth / 2) }, (_, i) => <Box key={i} size={[width, 0.01, 0.04]} color="#b6c1d6" position={[0, 0.004, BACK + 1 + i * 2]} />)}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Art position={[side * (half / 2 + 2.2), 2.2, BACK + 0.2]} colors={side < 0 ? ['#fde9c8', '#e2703a', '#2f4273'] : ['#d1fae5', '#1f9d55', '#24345c']} />
        </group>
      ))}
      <Clock position={[4.4, 2.6, BACK + 0.2]} />
      <Whiteboard position={[-5.2, 2, BACK + 0.22]} />
      <Servers position={[-half + 3, 0, BACK + 0.75]} />
      <Cabinet position={[-5.8, 0, BACK + 0.6]} />
      <Cabinet position={[-4.6, 0, BACK + 0.6]} />
      <Printer position={[5.4, 0, BACK + 0.7]} />
      <Cooler position={[6.8, 0, BACK + 0.6]} />
      <Shelf position={[-half + 0.45, 0, -7]} rotation={Math.PI / 2} width={2.6} />
      <Shelf position={[-half + 0.45, 0, -3.8]} rotation={Math.PI / 2} width={2.6} />

      <Rug position={[-half + 1.65, 0.025, 3.2]} size={[2.9, 5.4]} color="#c7b299" />
      <MeetingTable position={[-half + 1.65, 0, 3.2]} color="#33415c" />
      <Rug position={[half - 1.65, 0.025, 3]} size={[2.9, 6]} color="#b9c6de" />
      <Pantry position={[half - 0.65, 0, 2]} rotation={-Math.PI / 2} />
      <group position={[half - 2.1, 0, 5.6]}>
        <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.65, 0.65, 0.08, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <Box size={[0.14, 0.72, 0.14]} color="#33415c" position={[0, 0.36, 0]} />
        {[-0.95, 0.95].map((z) => <Box key={z} size={[0.5, 0.45, 0.5]} color="#e2703a" position={[0, 0.23, z]} />)}
      </group>
      {[-1, 1].map((side) => <Sofa key={side} position={[side * 5.6, 0, FRONT - 0.9]} rotation={Math.PI} color={accent} width={2.6} />)}

      {Array.from({ length: divisions.length + 1 }, (_, i) => (
        <Planter key={i} position={[(i - divisions.length / 2) * DIV_W, 0, 3.2]} length={6} />
      ))}

      {divisions.map((d, i) => {
        const x = divisionX(i, divisions.length)
        const taken = agents.filter((a) => a.level === 'staf' && a.divisionId === d.id).length
        return (
          <group key={d.id}>
            {Array.from({ length: MAX_STAFF - taken }, (_, k) => {
              const n = taken + k
              return <Desk key={n} at={[x + (n % 2 === 0 ? -1.8 : 1.8), 1.5 + Math.floor(n / 2) * 3.4]} color={d.color} working={false} />
            })}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 2.2]} receiveShadow>
              <planeGeometry args={[DIV_W - 0.5, 9.6]} />
              <meshStandardMaterial color={d.color} transparent opacity={0.17} />
            </mesh>
            <Tag position={[x, 0.55, 7.6]} text={d.name} width={2.8} bg={d.color} fg="#ffffff" />
          </group>
        )
      })}

      {agents.map((a) => {
        const boss = byId(a.reportsTo)
        const color = divisions.find((d) => d.id === a.divisionId)?.color ?? accent
        const desk = deskOf(a, agents, divisions)
        const task = [...tasks].reverse().find((t) => t.agentId === a.id && !t.done)
        return (
          <group key={a.id}>
            <Desk at={desk} color={color} working={a.status === 'bekerja'} boss={a.level === 'direktur'} />
            {boss && (() => {
              const b = deskOf(boss, agents, divisions)
              return <Line a={[b[0], b[1] + 0.9]} b={[desk[0], desk[1] - 1.4]} color={color} />
            })()}
            <Character agent={a} color={color} spot={spotOf(a, agents, divisions)} task={task} selected={selectedId === a.id} onSelect={() => select(a.id)} />
          </group>
        )
      })}

      {transfers.filter((t) => Date.now() - t.startedAt < 1600).map((t) => {
        const a = byId(t.fromAgentId)
        const b = byId(t.toAgentId)
        return a && b ? <Paper key={t.id} t={t} from={deskOf(a, agents, divisions)} to={deskOf(b, agents, divisions)} /> : null
      })}

      <Sofa position={[half - 2.9, 0, BACK + 0.85]} color="#2563eb" width={3.2} />
      <Tag position={[half - 2.9, 2.9, BACK + 0.9]} text="Area istirahat" width={2.1} />
      <Plant position={[-half + 1, 0, BACK + 1]} scale={1.3} />
      <Plant position={[half - 0.9, 0, FRONT - 1]} />
      <Plant position={[-half + 0.9, 0, FRONT - 1]} />
      <Plant position={[3.8, 0, BACK + 0.9]} />
      <Plant position={[-3.6, 0, BACK + 0.9]} />
      <Plant position={[2.4, 0, FRONT - 0.7]} />
      <Plant position={[-2.4, 0, FRONT - 0.7]} />
    </group>
  )
}
