import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../data/store'
import { roomWidth } from './layout'
import { Lobby } from './Lobby'
import { Office } from './Office'

/** Terbang halus ke sudut pandang tiap layar, lalu serahkan kendali ke pengguna. */
function CameraRig() {
  const screen = useStore((s) => s.screen)
  const divisions = useStore((s) => s.divisions.length)
  const go = useStore((s) => s.go)
  const { camera, size } = useThree()
  const controls = useRef<any>(null)
  const goal = useRef({ pos: new THREE.Vector3(), look: new THREE.Vector3(), active: true, since: 0 })
  const panelOpen = useStore((s) => s.panelOpen)
  // panel menutupi sebagian layar: geser pusat pandangan ke area yang masih terlihat
  const docked = screen === 'office' && panelOpen
  const side = docked && size.width > 800 ? 364 : 0
  const bottom = docked && size.width <= 800 ? size.height * 0.46 : 0
  const aspect = (size.width - side) / (size.height - bottom)

  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera
    if (side || bottom) c.setViewOffset(size.width, size.height, side / 2, bottom / 2, size.width, size.height)
    else c.clearViewOffset()
  }, [camera, side, bottom, size.width, size.height])

  useEffect(() => {
    const g = goal.current
    if (screen === 'booting' || screen === 'setup') {
      g.pos.set(0, 2.05, aspect < 1 ? 5.6 : 4.1)
      g.look.set(0, 1.92, 2.1)
    } else if (screen === 'office') {
      const w = roomWidth(divisions)
      const k = Math.max(1, 1.5 / aspect)
      g.look.set(0, 0, -0.5)
      g.pos.set(0, w * 0.6 * k, w * 0.66 * k - 0.5)
    } else {
      const k = Math.max(1, 1.35 / aspect)
      g.look.set(0, 1.2, -1)
      g.pos.set(1.6 * k, 1.2 + 4.4 * k, -1 + 13 * k)
    }
    g.active = true
    g.since = performance.now()
  }, [screen, divisions, aspect])

  useFrame((_, dt) => {
    const g = goal.current
    const c = controls.current
    if (!c || !g.active) return
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 4)
    camera.position.lerp(g.pos, k)
    c.target.lerp(g.look, k)
    c.update()
    const elapsed = performance.now() - g.since
    if (screen === 'booting' && (camera.position.distanceTo(g.pos) < 0.12 || elapsed > 1600)) go('setup')
    if (camera.position.distanceTo(g.pos) < 0.03) g.active = false
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={screen === 'lobby' || screen === 'office'}
      enablePan={screen === 'office'}
      minDistance={3}
      maxDistance={60}
      maxPolarAngle={Math.PI / 2.15}
      minAzimuthAngle={-0.9}
      maxAzimuthAngle={0.9}
      onStart={() => (goal.current.active = false)}
    />
  )
}

export function Scene() {
  const screen = useStore((s) => s.screen)
  const select = useStore((s) => s.select)
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ fov: 42, position: [6, 9, 18] }} onPointerMissed={() => select(null)}>
      <hemisphereLight args={['#ffffff', '#64718f', 1.5]} />
      <directionalLight
        position={[9, 18, 10]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-0.0004}
      />
      {screen === 'office' ? <Office /> : <Lobby />}
      <CameraRig />
    </Canvas>
  )
}
