import { useState } from 'react'
import { MAX_DIVISIONS, MAX_STAFF } from '../data/events'
import { useStore } from '../data/store'
import { ACCENTS, DIVISION_COLORS, TEMPLATES, draftToEvents, type Draft, type DraftDivision } from '../data/templates'

export function Setup() {
  const { go, reset, enqueue, workspace } = useStore()
  const [step, setStep] = useState<1 | 2>(1)
  const [template, setTemplate] = useState('software')
  const [draft, setDraft] = useState<Draft>({
    owner: workspace?.owner ?? '', workspace: workspace?.name ?? '', accent: workspace?.accent ?? ACCENTS[0],
    director: 'Arya', divisions: structuredClone(TEMPLATES[0].divisions),
  })
  const set = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }))
  const setDivision = (i: number, p: Partial<DraftDivision>) => set({ divisions: draft.divisions.map((d, j) => (j === i ? { ...d, ...p } : d)) })

  const ready = draft.owner.trim() && draft.workspace.trim()
  const filled = draft.director.trim() && draft.divisions.every((d) => d.name.trim() && d.manager.trim() && d.staff.every((p) => p.name.trim() && p.role.trim()))
  const total = 1 + draft.divisions.reduce((n, d) => n + 1 + d.staff.length, 0)

  const build = () => {
    reset()
    go('office')
    enqueue(draftToEvents(draft))
  }

  return (
    <div className="os">
      <form className="window" onSubmit={(e) => { e.preventDefault(); if (step === 1 && ready) setStep(2); else if (step === 2 && filled) build() }}>
        <header className="window-bar">
          <span>Personalisasi kantor</span>
          <button type="button" className="ghost" onClick={() => go('lobby')}>Kembali ke lobby</button>
        </header>
        <ol className="steps">
          <li className={step === 1 ? 'on' : ''}>1. Workspace</li>
          <li className={step === 2 ? 'on' : ''}>2. Organisasi</li>
        </ol>

        <div className="window-body">
          {step === 1 ? (
            <div className="narrow">
              <h1>Siapa yang memimpin kantor ini?</h1>
              <label>Nama kamu<input id="owner" autoFocus maxLength={24} value={draft.owner} onChange={(e) => set({ owner: e.target.value })} placeholder="mis. Rizqi" /></label>
              <label>Nama workspace<input id="workspace" maxLength={28} value={draft.workspace} onChange={(e) => set({ workspace: e.target.value })} placeholder="mis. Studio Pesisir" /></label>
              <fieldset>
                <legend>Warna kantor</legend>
                <div className="swatches">
                  {ACCENTS.map((c, i) => (
                    <button type="button" key={c} aria-label={`Warna ${i + 1}`} aria-pressed={draft.accent === c} style={{ background: c }} onClick={() => set({ accent: c })} />
                  ))}
                </div>
              </fieldset>
            </div>
          ) : (
            <>
              <h1>Susun organisasinya</h1>
              <div className="chips">
                {TEMPLATES.map((t) => (
                  <button type="button" key={t.key} aria-pressed={template === t.key} onClick={() => { setTemplate(t.key); set({ divisions: structuredClone(t.divisions) }) }}>{t.label}</button>
                ))}
              </div>
              <div className="director">
                <label>Direktur<input id="director" maxLength={16} value={draft.director} onChange={(e) => set({ director: e.target.value })} /></label>
              </div>
              <div className="org">
                {draft.divisions.map((d, i) => (
                  <section key={i} style={{ borderTopColor: DIVISION_COLORS[i] }}>
                    <label>Divisi<input maxLength={18} value={d.name} onChange={(e) => setDivision(i, { name: e.target.value })} /></label>
                    <label>Manajer<input maxLength={16} value={d.manager} onChange={(e) => setDivision(i, { manager: e.target.value })} /></label>
                    <span className="sub">Staf</span>
                    {d.staff.map((p, j) => (
                      <div className="row" key={j}>
                        <input aria-label="Nama staf" maxLength={16} value={p.name} onChange={(e) => setDivision(i, { staff: d.staff.map((x, k) => (k === j ? { ...x, name: e.target.value } : x)) })} />
                        <input aria-label="Peran staf" maxLength={18} value={p.role} onChange={(e) => setDivision(i, { staff: d.staff.map((x, k) => (k === j ? { ...x, role: e.target.value } : x)) })} />
                        <button type="button" className="ghost" aria-label={`Hapus ${p.name}`} onClick={() => setDivision(i, { staff: d.staff.filter((_, k) => k !== j) })}>×</button>
                      </div>
                    ))}
                    {d.staff.length < MAX_STAFF && (
                      <button type="button" className="ghost" onClick={() => setDivision(i, { staff: [...d.staff, { name: `Staf ${d.staff.length + 1}`, role: 'Asisten' }] })}>+ Tambah staf</button>
                    )}
                    {draft.divisions.length > 1 && (
                      <button type="button" className="ghost danger" onClick={() => set({ divisions: draft.divisions.filter((_, k) => k !== i) })}>Hapus divisi</button>
                    )}
                  </section>
                ))}
                {draft.divisions.length < MAX_DIVISIONS && (
                  <button type="button" className="add" onClick={() => set({ divisions: [...draft.divisions, { name: `Divisi ${draft.divisions.length + 1}`, manager: 'Manajer baru', staff: [] }] })}>+ Tambah divisi</button>
                )}
              </div>
            </>
          )}
        </div>

        <footer className="window-foot">
          {step === 2 && <button type="button" className="secondary" onClick={() => setStep(1)}>Sebelumnya</button>}
          <span className="hint">{step === 2 ? `${draft.divisions.length} divisi, ${total} agen` : workspace ? 'Membangun ulang akan mengganti kantor yang ada' : ''}</span>
          <button type="submit" className="primary" disabled={step === 1 ? !ready : !filled} style={{ background: draft.accent }}>
            {step === 1 ? 'Lanjut' : 'Bangun kantor'}
          </button>
        </footer>
      </form>
    </div>
  )
}
