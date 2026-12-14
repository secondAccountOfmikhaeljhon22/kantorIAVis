/** Perabot pengisi ruangan. Murni dekorasi, tidak bergantung pada data. */
import { Box, useCanvas } from './parts'

type P = { position: [number, number, number]; rotation?: number }
const BOOKS = ['#2f7de1', '#e2703a', '#8b5cf6', '#1f9d55', '#f5a524', '#e5e7eb']

export function Shelf({ position, rotation = 0, width = 2.2 }: P & { width?: number }) {
  const n = Math.floor((width - 0.3) / 0.17)
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[width, 2.1, 0.12]} color="#8a6446" position={[0, 1.05, -0.2]} />
      {[0.08, 0.74, 1.4, 2.06].map((y) => <Box key={y} size={[width, 0.08, 0.5]} color="#a97d58" position={[0, y, 0]} />)}
      {[-width / 2, width / 2].map((x) => <Box key={x} size={[0.08, 2.1, 0.5]} color="#a97d58" position={[x, 1.05, 0]} />)}
      {[0.12, 0.78, 1.44].flatMap((y, row) =>
        Array.from({ length: n }, (_, i) => (i + row) % 5 === 4 ? null : (
          <Box key={`${row}-${i}`} size={[0.12, 0.38 + ((i * 7 + row) % 3) * 0.06, 0.32]} color={BOOKS[(i * 3 + row) % BOOKS.length]} position={[-width / 2 + 0.22 + i * 0.17, y + 0.22, 0]} />
        )),
      )}
    </group>
  )
}

export function Art({ position, rotation = 0, size = [1.6, 1.1], colors }: P & { size?: [number, number]; colors: [string, string, string] }) {
  const map = useCanvas(256, 176, (g) => {
    g.fillStyle = colors[0]
    g.fillRect(0, 0, 256, 176)
    g.fillStyle = colors[1]
    g.beginPath(); g.arc(176, 62, 34, 0, Math.PI * 2); g.fill()
    g.fillStyle = colors[2]
    g.beginPath(); g.moveTo(0, 176); g.lineTo(90, 70); g.lineTo(160, 140); g.lineTo(200, 108); g.lineTo(256, 176); g.fill()
  }, colors)
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[size[0] + 0.14, size[1] + 0.14, 0.06]} color="#1d2740" />
      <mesh position={[0, 0, 0.035]}><planeGeometry args={size} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
    </group>
  )
}

export function Clock({ position }: P) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.08, 32]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <Box size={[0.05, 0.28, 0.02]} color="#14213d" position={[0, 0.12, 0.06]} />
      <Box size={[0.2, 0.05, 0.02]} color="#14213d" position={[0.09, 0, 0.06]} />
    </group>
  )
}

export function Cooler({ position }: P) {
  return (
    <group position={position}>
      <Box size={[0.55, 1.1, 0.5]} color="#f1f5f9" position={[0, 0.55, 0]} />
      <mesh position={[0, 1.42, 0]} castShadow><cylinderGeometry args={[0.22, 0.22, 0.6, 16]} /><meshStandardMaterial color="#7cc4f2" transparent opacity={0.8} /></mesh>
      <Box size={[0.08, 0.08, 0.08]} color="#2563eb" position={[-0.1, 0.85, 0.28]} />
      <Box size={[0.08, 0.08, 0.08]} color="#dc2626" position={[0.1, 0.85, 0.28]} />
    </group>
  )
}

export function Cabinet({ position, rotation = 0 }: P) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[1.1, 1.2, 0.55]} color="#aab6cc" position={[0, 0.6, 0]} />
      {[0.3, 0.68, 1.02].map((y) => <Box key={y} size={[0.4, 0.05, 0.04]} color="#33415c" position={[0, y, 0.29]} />)}
      <Box size={[0.3, 0.35, 0.3]} color="#d9a46c" position={[-0.2, 1.38, 0]} />
    </group>
  )
}

export function Printer({ position, rotation = 0 }: P) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[0.9, 0.7, 0.65]} color="#e2e8f0" position={[0, 0.35, 0]} />
      <Box size={[0.85, 0.35, 0.6]} color="#475569" position={[0, 0.88, 0]} />
      <Box size={[0.45, 0.02, 0.35]} color="#ffffff" position={[0, 1.07, 0.05]} />
      <Box size={[0.08, 0.05, 0.03]} color="#22c55e" position={[0.3, 0.9, 0.32]} />
    </group>
  )
}

export function Pantry({ position, rotation = 0 }: P) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[2.6, 0.9, 0.7]} color="#33415c" position={[-0.3, 0.45, 0]} />
      <Box size={[2.7, 0.08, 0.8]} color="#e9d8bd" position={[-0.3, 0.94, 0]} />
      <Box size={[0.5, 0.6, 0.45]} color="#111827" position={[-1.1, 1.28, 0]} />
      <Box size={[0.16, 0.14, 0.14]} color="#ffffff" position={[-1.1, 1.08, 0.3]} />
      {[0, 0.25, 0.5].map((x) => <Box key={x} size={[0.16, 0.2, 0.16]} color="#e2703a" position={[-0.2 + x, 1.09, 0.05]} />)}
      <Box size={[0.8, 2, 0.75]} color="#e2e8f0" position={[1.55, 1, 0]} />
      <Box size={[0.06, 0.6, 0.06]} color="#64748b" position={[1.25, 1.35, 0.41]} />
    </group>
  )
}

export function MeetingTable({ position, color }: P & { color: string }) {
  return (
    <group position={position}>
      <Box size={[1.2, 0.1, 3.4]} color="#8a6446" position={[0, 0.78, 0]} />
      {[-1.2, 1.2].map((z) => <Box key={z} size={[0.7, 0.75, 0.12]} color="#33415c" position={[0, 0.38, z]} />)}
      {[-1.1, 0, 1.1].flatMap((z) => [-1, 1].map((side) => (
        <group key={`${z}${side}`} position={[side * 0.95, 0, z]}>
          <Box size={[0.5, 0.1, 0.5]} color={color} position={[0, 0.5, 0]} />
          <Box size={[0.1, 0.6, 0.5]} color={color} position={[side * 0.24, 0.82, 0]} />
          <Box size={[0.1, 0.48, 0.1]} color="#1d2740" position={[0, 0.24, 0]} />
        </group>
      )))}
      <Box size={[0.45, 0.03, 0.32]} color="#1d2740" position={[0, 0.85, -0.6]} />
      <Box size={[0.3, 0.02, 0.4]} color="#ffffff" position={[0.1, 0.84, 0.7]} />
    </group>
  )
}

export function Servers({ position }: P) {
  return (
    <group position={position}>
      {[-0.95, 0, 0.95].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <Box size={[0.85, 2.1, 0.8]} color="#111a2e" position={[0, 1.05, 0]} />
          {Array.from({ length: 6 }, (_, j) => (
            <group key={j} position={[0, 0.3 + j * 0.3, 0.41]}>
              <Box size={[0.68, 0.18, 0.02]} color="#2c3a5c" />
              <mesh position={[-0.24, 0, 0.02]}><boxGeometry args={[0.07, 0.06, 0.02]} /><meshBasicMaterial color={(i + j) % 3 ? '#34d399' : '#38bdf8'} /></mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

export function Whiteboard({ position, rotation = 0 }: P) {
  const map = useCanvas(384, 224, (g) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 384, 224)
    ;['#2f7de1', '#e2703a', '#1f9d55'].forEach((c, i) => {
      g.fillStyle = '#14213d'
      g.fillRect(30 + i * 118, 24, 80, 10)
      g.fillStyle = c
      for (let j = 0; j < 3 - (i % 2); j++) g.fillRect(24 + i * 118, 56 + j * 48, 94, 34)
    })
  }, [])
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[2.5, 1.55, 0.08]} color="#94a3b8" />
      <mesh position={[0, 0, 0.05]}><planeGeometry args={[2.35, 1.4]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
    </group>
  )
}

export function Planter({ position, length = 2 }: P & { length?: number }) {
  const n = Math.floor(length / 0.55)
  return (
    <group position={position}>
      <Box size={[0.4, 0.55, length]} color="#33415c" position={[0, 0.28, 0]} />
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[0, 0.72, -length / 2 + 0.35 + i * 0.55]} castShadow>
          <icosahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color={i % 2 ? '#48a96f' : '#2f8f5b'} flatShading />
        </mesh>
      ))}
    </group>
  )
}

export function Rug({ position, size, color }: { position: [number, number, number]; size: [number, number]; color: string }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}
