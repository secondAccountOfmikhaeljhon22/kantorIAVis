import { useEffect, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'

export function Box({ size, color, children, ...props }: { size: [number, number, number]; color: string; children?: ReactNode } & ThreeElements['mesh']) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.75} />
      {children}
    </mesh>
  )
}

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function useCanvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, deps: unknown[]) {
  const texture = useMemo(() => canvasTexture(w, h, draw), deps) // eslint-disable-line
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

const fit = (g: CanvasRenderingContext2D, text: string, max: number) => {
  // kecilkan huruf dulu (sampai 70%), baru potong
  const size = parseFloat(/(\d+)px/.exec(g.font)?.[1] ?? '32')
  for (let s = size; g.measureText(text).width > max && s > size * 0.5; s -= 2) g.font = g.font.replace(/\d+px/, `${s}px`)
  if (g.measureText(text).width <= max) return text
  let t = text
  while (t.length && g.measureText(t + '…').width > max) t = t.slice(0, -1)
  return t + '…'
}

/** Label yang selalu menghadap kamera. */
export function Tag({ text, sub, bg = '#ffffff', fg = '#14213d', width = 2, position }: {
  text: string; sub?: string; bg?: string; fg?: string; width?: number; position: [number, number, number]
}) {
  const map = useCanvas(384, 112, (g) => {
    g.fillStyle = bg
    g.beginPath()
    g.roundRect(2, 2, 380, 108, 26)
    g.fill()
    g.fillStyle = fg
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '600 46px Inter, system-ui, sans-serif'
    g.fillText(fit(g, text, 356), 192, sub ? 40 : 58)
    if (sub) {
      g.globalAlpha = 0.72
      g.font = '500 31px Inter, system-ui, sans-serif'
      g.fillText(fit(g, sub, 356), 192, 84)
    }
  }, [text, sub, bg, fg])
  return (
    <sprite position={position} scale={[width, width * (112 / 384), 1]} renderOrder={10}>
      <spriteMaterial map={map} depthTest={false} toneMapped={false} />
    </sprite>
  )
}

/** Papan tulisan yang menempel di dinding. */
export function Sign({ title, sub, size, position, bg, fg = '#ffffff' }: {
  title: string; sub?: string; size: [number, number]; position: [number, number, number]; bg: string; fg?: string
}) {
  const w = 1024
  const h = Math.round((w * size[1]) / size[0])
  const map = useCanvas(w, h, (g) => {
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
    g.fillStyle = fg
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `800 ${Math.round(h * 0.34)}px 'Bricolage Grotesque', Inter, sans-serif`
    g.fillText(fit(g, title, w - 60), w / 2, sub ? h * 0.4 : h / 2)
    if (sub) {
      g.globalAlpha = 0.8
      g.font = `500 ${Math.round(h * 0.15)}px Inter, sans-serif`
      g.fillText(fit(g, sub, w - 60), w / 2, h * 0.74)
    }
  }, [title, sub, bg, fg, h])
  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

export function Plant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Box size={[0.55, 0.55, 0.55]} color="#33415c" position={[0, 0.27, 0]} />
      <mesh position={[0, 0.95, 0]} castShadow><icosahedronGeometry args={[0.48, 0]} /><meshStandardMaterial color="#2f8f5b" flatShading /></mesh>
      <mesh position={[0.12, 1.4, 0]} castShadow><icosahedronGeometry args={[0.3, 0]} /><meshStandardMaterial color="#48a96f" flatShading /></mesh>
    </group>
  )
}

export function Sofa({ position, color, rotation = 0, width = 2.8 }: { position: [number, number, number]; color: string; rotation?: number; width?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[width, 0.42, 0.95]} color={color} position={[0, 0.28, 0]} />
      <Box size={[width, 0.85, 0.25]} color={color} position={[0, 0.65, -0.45]} />
      <Box size={[0.25, 0.7, 0.95]} color={color} position={[-width / 2, 0.45, 0]} />
      <Box size={[0.25, 0.7, 0.95]} color={color} position={[width / 2, 0.45, 0]} />
    </group>
  )
}

export const WALL_H = 30

/** Dinding samping satu muka: otomatis tembus bila kamera berputar ke luarnya. */
export function SideWall({ x, z, depth, color = '#e8edf6', windows }: { x: number; z: number; depth: number; color?: string; windows: number[] }) {
  const inward = x < 0 ? Math.PI / 2 : -Math.PI / 2
  const nudge = x < 0 ? 0.03 : -0.03
  return (
    <group>
      <mesh position={[x, WALL_H / 2, z]} rotation={[0, inward, 0]} receiveShadow>
        <planeGeometry args={[depth, WALL_H]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {windows.map((wz) => (
        <mesh key={wz} position={[x + nudge, 2, wz]} rotation={[0, inward, 0]}>
          <planeGeometry args={[2.4, 2]} />
          <meshStandardMaterial color="#9fd3f5" roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}
