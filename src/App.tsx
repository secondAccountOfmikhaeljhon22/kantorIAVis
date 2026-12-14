import { useEffect, useState } from 'react'
import { connectApi } from './data/source'
import { useStore } from './data/store'
import { Scene } from './scene/Scene'
import { Hud } from './ui/Hud'
import { Setup } from './ui/Setup'

export function App() {
  const screen = useStore((s) => s.screen)
  const [fontsReady, setFontsReady] = useState(false)

  useEffect(() => {
    // tekstur canvas butuh font sudah termuat
    const done = () => setFontsReady(true)
    const t = window.setTimeout(done, 1500)
    Promise.all([
      document.fonts.load("800 40px 'Bricolage Grotesque'"),
      document.fonts.load('600 40px Inter'),
    ]).then(done, done)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const url = import.meta.env.VITE_KANTOR_API as string | undefined
    if (url) return connectApi(url)
  }, [])

  return (
    <main>
      <div className="stage">
        {fontsReady ? <Scene /> : <p className="loading">Menyiapkan lobby…</p>}
      </div>
      <Hud />
      {screen === 'setup' && <Setup />}
    </main>
  )
}
