import { useMemo, useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Agent } from '../data/types'
import { FRONT, route, type Spot, type Vec } from './layout'
import { Box, Tag } from './parts'

const SKIN = ['#f0c29a', '#d99b6c', '#b97a50', '#f6d3b0']
const HAIR = ['#1f1a17', '#4a2f1d', '#2b2b33', '#6b3f22']
const STATUS_COLOR: Record<Agent['status'], string> = {
  diam: '#64748b', bekerja: '#0f9d6a', berpikir: '#7c3aed', melapor: '#d97706', istirahat: '#2563eb',
}
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)

export function Character({ agent, color, spot, task, selected, onSelect }: {
  agent: Agent; color: string; spot: Spot; task?: { title: string; progress: number }; selected: boolean; onSelect: () => void
}) {
  const h = useMemo(() => hash(agent.id + agent.name), [agent.id, agent.name])
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const legs = useRef<(THREE.Group | null)[]>([])
  const arms = useRef<(THREE.Group | null)[]>([])
  const path = useRef<Vec[]>([])
  const aisle = useRef(spot.aisle)
  const [start] = useState<Vec>(() => (Date.now() - agent.joinedAt < 3000 ? [0, FRONT - 0.3] : spot.pos))
  const [bubble, setBubble] = useState<string>()

  useEffect(() => {
    const r = root.current!
    const here: Vec = [r.position.x, r.position.z]
    if (Math.hypot(here[0] - spot.pos[0], here[1] - spot.pos[1]) < 0.05) return
    const atDoor = here[1] > FRONT - 1
    path.current = atDoor
      ? [[0, FRONT - 1.2], [spot.aisle, FRONT - 1.2], [spot.aisle, spot.pos[1]], spot.pos]
      : route(here, aisle.current, spot)
    aisle.current = spot.aisle
  }, [spot.pos[0], spot.pos[1]]) // eslint-disable-line

  useEffect(() => {
    if (!agent.message) return setBubble(undefined)
    const left = agent.message.until - Date.now()
    if (left <= 0) return setBubble(undefined)
    setBubble(agent.message.text)
    const t = window.setTimeout(() => setBubble(undefined), left)
    return () => window.clearTimeout(t)
  }, [agent.message])

  useFrame(({ clock }, delta) => {
    const r = root.current!
    const dt = Math.min(delta, 0.05)
    const t = clock.elapsedTime + (h % 100) / 10
    let walking = false
    const next = path.current[0]
    if (next) {
      const dx = next[0] - r.position.x
      const dz = next[1] - r.position.z
      const dist = Math.hypot(dx, dz)
      const step = 4.2 * dt
      if (dist <= step) {
        r.position.x = next[0]
        r.position.z = next[1]
        path.current.shift()
      } else {
        r.position.x += (dx / dist) * step
        r.position.z += (dz / dist) * step
        r.rotation.y = Math.atan2(dx, dz)
      }
      walking = true
    } else {
      r.rotation.y = spot.face
    }
    const sit = !walking && spot.sit
    const typing = sit && agent.status === 'bekerja'
    const swing = walking ? Math.sin(t * 11) * 0.7 : 0
    const ease = 1 - Math.exp(-dt * 14)
    const to = (o: THREE.Object3D | null, x: number) => { if (o) o.rotation.x += (x - o.rotation.x) * ease }
    to(legs.current[0], sit ? -1.5 : swing)
    to(legs.current[1], sit ? -1.5 : -swing)
    to(arms.current[0], typing ? -1.25 + Math.sin(t * 16) * 0.18 : sit ? -0.5 : -swing)
    to(arms.current[1], agent.status === 'berpikir' && sit ? -2.3 : typing ? -1.25 - Math.sin(t * 16) * 0.18 : sit ? -0.5 : swing)
    body.current!.position.y = walking ? Math.abs(Math.sin(t * 11)) * 0.07 : sit ? -0.08 : Math.sin(t * 2) * 0.015
  })

  const skin = SKIN[h % SKIN.length]
  return (
    <group
      ref={root}
      position={[start[0], 0, start[1]]}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <group ref={body}>
        {[-0.14, 0.14].map((x, i) => (
          <group key={x} position={[x, 0.66, 0]} ref={(el) => (legs.current[i] = el)}>
            <Box size={[0.22, 0.62, 0.24]} color="#27324d" position={[0, -0.31, 0]} />
          </group>
        ))}
        <Box size={[0.58, 0.66, 0.34]} color={color} position={[0, 1, 0]} />
        {[-0.39, 0.39].map((x, i) => (
          <group key={x} position={[x, 1.27, 0]} ref={(el) => (arms.current[i] = el)}>
            <Box size={[0.17, 0.3, 0.2]} color={color} position={[0, -0.14, 0]} />
            <Box size={[0.15, 0.3, 0.17]} color={skin} position={[0, -0.43, 0]} />
          </group>
        ))}
        <Box size={[0.42, 0.42, 0.4]} color={skin} position={[0, 1.57, 0]} />
        <Box size={[0.46, 0.14, 0.45]} color={HAIR[(h >> 3) % HAIR.length]} position={[0, 1.82, -0.01]} />
        <Box size={[0.46, 0.3, 0.1]} color={HAIR[(h >> 3) % HAIR.length]} position={[0, 1.66, -0.21]} />
        {[-0.09, 0.09].map((x) => <Box key={x} size={[0.06, 0.07, 0.02]} color="#14213d" position={[x, 1.58, 0.205]} />)}
      </group>
      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.55, 0.72, 32]} />
          <meshBasicMaterial color="#f5a524" />
        </mesh>
      )}
      <Tag position={[0, 2.25, 0]} text={agent.name} sub={task ? `${Math.round(task.progress)}% ${task.title}` : agent.role} />
      <mesh position={[0, 2.6, 0]}><sphereGeometry args={[0.09, 12, 12]} /><meshBasicMaterial color={STATUS_COLOR[agent.status]} /></mesh>
      {bubble && <Tag position={[0, 3.05, 0]} text={bubble} width={2.9} bg="#14213d" fg="#ffffff" />}
    </group>
  )
}
