import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../data/store'
import { Character } from './Character'
import type { Agent } from '../data/types'
import type { Spot } from './layout'
import { Box, Plant, Sign, Sofa, Tag, SideWall, WALL_H, useCanvas } from './parts'
import { Art, Cabinet, Clock, Cooler, Pantry, Planter, Rug, Shelf } from './props'

const RECEPTIONIST: Agent = { id: 'resepsionis', name: 'Dina', role: 'Resepsionis', level: 'staf', status: 'diam', joinedAt: 0 }
const RECEPTION_SPOT: Spot = { pos: [-1.55, 0.85], aisle: 0, face: 0, sit: false }

/** Komputer di meja resepsionis: pintu masuk ke personalisasi. */
function Computer({ accent, hasOffice }: { accent: string; hasOffice: boolean }) {
  const go = useStore((s) => s.go)
  const screen = useStore((s) => s.screen)
  const [hover, setHover] = useState(false)
  const arrow = useRef<THREE.Mesh>(null)
  const map = useCanvas(512, 320, (g) => {
    g.fillStyle = '#0e1730'
    g.fillRect(0, 0, 512, 320)
    g.fillStyle = accent
    g.fillRect(0, 0, 512, 12)
    g.textAlign = 'center'
    g.fillStyle = '#ffffff'
    g.font = "800 66px 'Bricolage Grotesque', Inter, sans-serif"
    g.fillText('KantorAI', 256, 130)
    g.fillStyle = '#a9b8d8'
    g.font = '500 29px Inter, sans-serif'
    g.fillText(hasOffice ? 'Kantormu sudah siap' : 'Workspace belum dibuat', 256, 182)
    g.fillStyle = accent
    g.beginPath()
    g.roundRect(146, 222, 220, 58, 29)
    g.fill()
    g.fillStyle = '#ffffff'
    g.font = '600 28px Inter, sans-serif'
    g.fillText(hasOffice ? 'Atur ulang' : 'Klik untuk mulai', 256, 261)
  }, [accent, hasOffice])

  useFrame(({ clock }) => {
    if (arrow.current) arrow.current.position.y = 1.72 + Math.sin(clock.elapsedTime * 3) * 0.12
  })

  return (
    <group
      position={[0, 1.18, 2.1]}
      onClick={(e) => { e.stopPropagation(); if (screen === 'lobby') go('booting') }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = '' }}
    >
      <Box size={[1.66, 1.08, 0.09]} color={hover ? accent : '#1d2740'} position={[0, 0.74, 0]} />
      <mesh position={[0, 0.74, 0.051]}>
        <planeGeometry args={[1.54, 0.96]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      <Box size={[0.14, 0.24, 0.1]} color="#1d2740" position={[0, 0.12, -0.03]} />
      <Box size={[0.6, 0.04, 0.34]} color="#1d2740" position={[0, 0.02, 0]} />
      <Box size={[0.9, 0.05, 0.3]} color="#cbd5e1" position={[0, 0.03, 0.42]} />
      <Box size={[0.16, 0.05, 0.22]} color="#cbd5e1" position={[0.7, 0.03, 0.42]} />
      {screen === 'lobby' && (
        <mesh ref={arrow} position={[0, 1.72, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.2, 0.4, 4]} />
          <meshBasicMaterial color="#f5a524" />
        </mesh>
      )}
    </group>
  )
}

export function Lobby() {
  const { workspace, agents, divisions, go } = useStore()
  const accent = workspace?.accent ?? '#0f9d8a'
  const hasOffice = agents.length > 0
  const doors = useRef<(THREE.Group | null)[]>([])

  useFrame((_, dt) => {
    doors.current.forEach((d, i) => {
      if (!d) return
      const target = (i === 0 ? -1 : 1) * (hasOffice ? 1.62 : 0.56)
      d.position.x += (target - d.position.x) * Math.min(1, dt * 3)
    })
  })

  return (
    <group>
      <Box size={[22, 0.3, 60]} color="#d5dde9" position={[0, -0.15, 23]} />
      <gridHelper args={[60, 30, '#bcc7d9', '#bcc7d9']} position={[0, 0.006, 23]} scale={[22 / 60, 1, 1]} />
      <Box size={[22, WALL_H, 0.3]} color="#24345c" position={[0, WALL_H / 2, -7]} castShadow={false} />
      <Box size={[22, 0.18, 0.1]} color="#f1f5fb" position={[0, 5.45, -6.82]} />
      {Array.from({ length: 15 }, (_, i) => <Box key={`k${i}`} size={[0.1, 5.3, 0.04]} color="#2f4273" position={[-10.5 + i * 1.5, 2.65, -6.86]} />)}
      {[-11, 11].map((x) => <SideWall key={x} x={x} z={23} depth={60} windows={[-4.5, -0.5, 3.5]} />)}

      <Rug position={[0, 0.02, 2.6]} size={[7, 5]} color="#b9c6de" />
      <Rug position={[-7.4, 0.02, -0.8]} size={[5.6, 6]} color="#c7b299" />
      <Rug position={[7.4, 0.02, -0.8]} size={[5.6, 6]} color="#aebfd9" />

      {/* sudut kanan: pantry kecil dan rak */}
      <Pantry position={[8.6, 0, -6.3]} />
      <Cooler position={[10.4, 0, -3.6]} />
      <Shelf position={[10.5, 0, -0.8]} rotation={-Math.PI / 2} width={2.8} />
      {[-1.6, 0.9].map((z) => (
        <group key={z} position={[7, 0, z]}>
          <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.75, 0.75, 0.08, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <Box size={[0.14, 0.72, 0.14]} color="#33415c" position={[0, 0.36, 0]} />
          {[-1.1, 1.1].map((x) => <Box key={x} size={[0.55, 0.45, 0.55]} color="#e2703a" position={[x, 0.23, 0]} />)}
        </group>
      ))}

      {/* sudut kiri: ruang tunggu */}
      <Shelf position={[-10.5, 0, -5]} rotation={Math.PI / 2} width={2.4} />
      <Sofa position={[-7.6, 0, -3.2]} color={accent} width={3} />
      <Cabinet position={[-9.8, 0, 3.6]} rotation={Math.PI / 2} />

      <Art position={[-8.9, 2.7, -6.75]} colors={['#fde9c8', '#e2703a', '#2f4273']} />
      <Art position={[0, 2.35, -6.75]} size={[2.4, 1.3]} colors={['#dbeafe', '#f5a524', '#0f766e']} />
      <Art position={[-2.3, 2.6, -6.75]} size={[1, 1.4]} colors={['#e9d5ff', '#8b5cf6', '#24345c']} />
      <Clock position={[2.4, 3.1, -6.75]} />
      <Art position={[9.2, 3.2, -6.75]} colors={['#d1fae5', '#1f9d55', '#24345c']} />
      {[-6, -2, 2, 6].map((x) => (
        <group key={x} position={[x, 4.95, -6.55]}>
          <Box size={[0.5, 0.12, 0.3]} color="#1d2740" />
          <mesh position={[0, -0.07, 0]}><boxGeometry args={[0.36, 0.03, 0.2]} /><meshBasicMaterial color="#ffe9b0" /></mesh>
        </group>
      ))}

      <Planter position={[-4.6, 0, 4.4]} length={2.8} />
      <Planter position={[4.6, 0, 4.4]} length={2.8} />
      <Character agent={RECEPTIONIST} color={accent} spot={RECEPTION_SPOT} selected={false} onSelect={() => {}} />

      <Sign title="KantorAI" sub="Lobby" size={[5.6, 1.4]} position={[0, 4, -6.83]} bg="#24345c" />
      <Sign
        title={workspace ? workspace.name : 'Kantor kosong'}
        sub={hasOffice ? `${divisions.length} divisi · ${agents.length} agen` : 'Organisasi belum disusun'}
        size={[3.6, 2]} position={[-5.1, 2.5, -6.83]} bg={workspace ? accent : '#f3f6fc'} fg={workspace ? '#ffffff' : '#24345c'}
      />

      {/* pintu menuju ruang kerja */}
      <group position={[4.8, 0, -6.8]} onClick={() => hasOffice && go('office')}>
        <Box size={[2.5, 3, 0.1]} color={hasOffice ? '#fdf1cf' : '#101a33'} position={[0, 1.5, 0]} />
        {[0, 1].map((i) => (
          <group key={i} ref={(el) => (doors.current[i] = el)} position={[(i ? 1 : -1) * 0.56, 0, 0.12]}>
            <mesh position={[0, 1.45, 0]}>
              <boxGeometry args={[1.08, 2.85, 0.06]} />
              <meshStandardMaterial color="#9fd3f5" transparent opacity={0.65} />
            </mesh>
            <Box size={[0.07, 0.5, 0.1]} color="#33415c" position={[i ? -0.38 : 0.38, 1.4, 0.06]} />
          </group>
        ))}
        <Tag position={[0, 3.45, 0.2]} text={hasOffice ? 'Masuk ke kantor' : 'Ruang kerja terkunci'} width={2.9} />
      </group>

      {/* meja resepsionis */}
      <Box size={[4.4, 1.05, 1.3]} color="#ffffff" position={[0, 0.53, 2]} />
      <Box size={[4.6, 0.12, 1.5]} color="#b98a5e" position={[0, 1.12, 2]} />
      <Box size={[4.4, 0.16, 0.05]} color={accent} position={[0, 0.75, 2.68]} />
      <Computer accent={accent} hasOffice={hasOffice} />
      <Plant position={[1.75, 1.18, 1.9]} scale={0.42} />

      <Sofa position={[-9, 0, -0.6]} rotation={Math.PI / 2} color={accent} width={3.4} />
      <Box size={[1.1, 0.4, 1.8]} color="#b98a5e" position={[-7.4, 0.2, -0.6]} />
      <Box size={[0.4, 0.04, 0.55]} color="#ffffff" position={[-7.4, 0.43, -0.9]} />
      <Box size={[0.18, 0.2, 0.18]} color="#e2703a" position={[-7.3, 0.5, -0.1]} />
      <Plant position={[-7.7, 0, -6]} scale={1.3} />
      <Plant position={[2.7, 0, -6.2]} scale={1.2} />
      <Plant position={[6.6, 0, -5.9]} scale={1.4} />
      <Plant position={[-10, 0, 6]} scale={1.4} />
      <Plant position={[10, 0, 4.5]} scale={1.4} />
    </group>
  )
}
