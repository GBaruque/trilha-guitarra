import { useEffect, useRef, useState } from 'react'
import { playBlues, startMetronome, stopAll } from '../audio/engine'
import { exportProgress, importProgress, db } from '../db'

export function MetronomePage() {
  const [bpm, setBpm] = useState(80)
  const [running, setRunning] = useState(false)
  const [beat, setBeat] = useState(-1)
  useEffect(() => () => stopAll(), [])
  const toggle = async () => {
    if (running) {
      stopAll()
      setRunning(false)
      setBeat(-1)
    } else {
      await startMetronome(bpm, 4, setBeat)
      setRunning(true)
    }
  }
  const change = async (v: number) => {
    const b = Math.max(30, Math.min(240, v))
    setBpm(b)
    if (running) await startMetronome(b, 4, setBeat)
  }
  return (
    <section>
      <h1>Metrônomo</h1>
      <div className="metro">
        <button onClick={() => change(bpm - 5)}>−5</button>
        <input type="number" value={bpm} onChange={(e) => change(Number(e.target.value))} />
        <button onClick={() => change(bpm + 5)}>+5</button>
        <span>BPM</span>
      </div>
      <input type="range" min={30} max={240} value={bpm} onChange={(e) => change(Number(e.target.value))} />
      <div className="beats">{[0, 1, 2, 3].map((b) => <span key={b} className={b === beat ? 'on' : ''} />)}</div>
      <button className="primary" onClick={toggle}>{running ? 'Parar' : 'Começar'}</button>
      <p className="muted">Regra do nível 1: suba 5 BPM só depois de 3 execuções seguidas sem erro.</p>
    </section>
  )
}

const KEYS = ['A', 'E', 'G', 'C', 'D', 'F', 'Bb', 'B', 'Eb']

export function BackingPage() {
  const [key, setKey] = useState('A')
  const [bpm, setBpm] = useState(80)
  const [quick, setQuick] = useState(false)
  const [bar, setBar] = useState(0)
  const [running, setRunning] = useState(false)
  useEffect(() => () => stopAll(), [])
  const start = async () => {
    await playBlues(key, quick, bpm, true, setBar)
    setRunning(true)
  }
  const stop = () => {
    stopAll()
    setRunning(false)
    setBar(0)
  }
  return (
    <section>
      <h1>Backing track de blues</h1>
      <p>Shuffle de 12 compassos com baixo, bateria e acordes com sétima, em loop.</p>
      <div className="form-row">
        <label>Tom <select value={key} onChange={(e) => setKey(e.target.value)} disabled={running}>{KEYS.map((k) => <option key={k}>{k}</option>)}</select></label>
        <label>BPM <input type="number" min={50} max={160} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} disabled={running} /></label>
        <label><input type="checkbox" checked={quick} onChange={(e) => setQuick(e.target.checked)} disabled={running} /> Quick change</label>
      </div>
      {running ? <button onClick={stop}>Parar</button> : <button className="primary" onClick={start}>Tocar</button>}
      {running && <p className="bar-counter">Compasso {bar} de 12</p>}
      <p className="muted">Para improvisar: pentatônica menor do tom escolhido (em A, forma 1 na casa 5).</p>
    </section>
  )
}

export function ProgressPage() {
  const [msg, setMsg] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const download = async () => {
    const json = await exportProgress()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    a.download = `trilha-guitarra-progresso-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const upload = async (f: File) => {
    try {
      await importProgress(await f.text())
      setMsg('Progresso importado.')
    } catch (e) {
      setMsg((e as Error).message)
    }
  }
  const [counts, setCounts] = useState<string>('')
  useEffect(() => {
    Promise.all([db.theory.count(), db.takes.count(), db.apps.count()]).then(([a, b, c]) => setCounts(`${a} provas teóricas, ${b} tomadas práticas, ${c} aplicações`))
  }, [msg])
  return (
    <section>
      <h1>Progresso e backup</h1>
      <p>Seu progresso fica salvo só neste navegador. Exporte um backup de vez em quando, e use a importação para levar o progresso para outro aparelho.</p>
      <p className="muted">Registrado: {counts}</p>
      <p><button className="primary" onClick={download}>Exportar progresso (JSON)</button></p>
      <p>
        <button onClick={() => file.current?.click()}>Importar progresso</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </p>
      <p className="muted">Importar substitui o progresso atual deste navegador.</p>
      {msg && <p>{msg}</p>}
    </section>
  )
}
