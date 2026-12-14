import { useState } from 'react'
import { useStore } from '../data/store'
import { demoEvents } from '../data/templates'
import type { OfficeEvent } from '../data/types'

type Tab = 'struktur' | 'aktivitas' | 'json'
const STATUS_LABEL = { diam: 'Siaga', bekerja: 'Bekerja', berpikir: 'Berpikir', melapor: 'Melapor', istirahat: 'Istirahat' }

function Structure() {
  const { agents, divisions, selectedId, select } = useStore()
  const node = (id: string) => {
    const a = agents.find((x) => x.id === id)!
    const children = agents.filter((x) => x.reportsTo === id)
    return (
      <li key={id}>
        <button className={selectedId === id ? 'on' : ''} onClick={() => select(id)}>
          <i style={{ background: divisions.find((d) => d.id === a.divisionId)?.color ?? '#14213d' }} />
          <b>{a.name}</b> <span>{a.role}</span>
          <em className={a.status}>{STATUS_LABEL[a.status]}</em>
        </button>
        {children.length > 0 && <ul>{children.map((c) => node(c.id))}</ul>}
      </li>
    )
  }
  const roots = agents.filter((a) => !a.reportsTo || !agents.some((b) => b.id === a.reportsTo))
  return roots.length ? <ul className="tree">{roots.map((r) => node(r.id))}</ul> : <p className="empty">Para agen sedang masuk…</p>
}

function Activity() {
  const log = useStore((s) => s.log)
  if (!log.length) return <p className="empty">Belum ada event. Jalankan simulasi atau kirim JSON.</p>
  return (
    <ul className="log">
      {log.map((l) => (
        <li key={l.key} className={l.ok ? '' : 'bad'}><code>{l.type}</code> <span>{l.note}</span></li>
      ))}
    </ul>
  )
}

function JsonConsole() {
  const agents = useStore((s) => s.agents)
  const enqueue = useStore((s) => s.enqueue)
  const who = agents[agents.length - 1]?.id ?? 'dir'
  const [text, setText] = useState(() => JSON.stringify({ events: [
    { type: 'task.assigned', data: { id: 'api-1', agentId: who, title: 'Riset kompetitor' } },
    { type: 'agent.message', data: { agentId: who, text: 'Siap, saya kerjakan' } },
    { type: 'task.progress', data: { taskId: 'api-1', progress: 70 } },
  ] }, null, 2))
  const [error, setError] = useState('')

  const send = () => {
    try {
      const body = JSON.parse(text)
      const events: OfficeEvent[] = Array.isArray(body) ? body : body.events ?? [body]
      if (!events.every((e) => e && typeof e.type === 'string')) throw new Error('Setiap event harus punya "type"')
      setError('')
      enqueue(events)
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <div className="console">
      <label htmlFor="json">Respons API (contoh, bisa diubah)</label>
      <textarea id="json" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
      {error && <p className="error">JSON tidak bisa dibaca: {error}</p>}
      <button className="primary" onClick={send}>Kirim ke kantor</button>
      <p className="empty">Event yang ditolak akan muncul merah di tab Aktivitas.</p>
    </div>
  )
}

export function Hud() {
  const s = useStore()
  const [tab, setTab] = useState<Tab>('struktur')
  const open = s.panelOpen
  const setOpen = s.setPanel
  const [confirm, setConfirm] = useState(false)

  if (s.screen === 'lobby') {
    return (
      <div className="lobby-ui">
        <div>
          <h1>{s.workspace ? `Selamat datang, ${s.workspace.owner}` : 'Selamat datang di KantorAI'}</h1>
          <p>{s.agents.length ? 'Kantormu sudah berdiri. Masuk untuk melihat tim bekerja.' : 'Kantormu belum ada. Nyalakan komputer di meja depan untuk membuatnya.'}</p>
        </div>
        <div className="actions">
          {s.agents.length > 0 && <button className="primary" onClick={() => s.go('office')}>Masuk ke kantor</button>}
          <button className={s.agents.length ? 'secondary' : 'primary'} onClick={() => s.go('booting')}>
            {s.agents.length ? 'Atur ulang' : 'Nyalakan komputer'}
          </button>
        </div>
      </div>
    )
  }
  if (s.screen !== 'office') return null

  return (
    <>
      <div className="topbar">
        <button className="secondary" onClick={() => s.go('lobby')}>Lobby</button>
        <button className="primary" disabled={s.pending > 0 || !s.agents.length} onClick={() => s.enqueue(demoEvents(useStore.getState()))}>
          {s.pending > 0 ? `Berjalan… ${s.pending}` : 'Simulasikan kerja'}
        </button>
        <button className="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Tutup panel' : 'Buka panel'}</button>
      </div>
      {open && (
        <aside className="panel">
          <nav>
            {(['struktur', 'aktivitas', 'json'] as Tab[]).map((t) => (
              <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === 'json' ? 'Data JSON' : t[0].toUpperCase() + t.slice(1)}</button>
            ))}
          </nav>
          <div className="panel-body">{tab === 'struktur' ? <Structure /> : tab === 'aktivitas' ? <Activity /> : <JsonConsole />}</div>
          <footer>
            {confirm ? (
              <><span>Hapus kantor ini?</span><button className="ghost danger" onClick={() => { setConfirm(false); s.reset() }}>Ya, hapus</button><button className="ghost" onClick={() => setConfirm(false)}>Batal</button></>
            ) : <button className="ghost" onClick={() => setConfirm(true)}>Hapus workspace</button>}
          </footer>
        </aside>
      )}
    </>
  )
}
