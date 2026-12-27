import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { startMetronome, stopAll } from '../audio/engine'
import ChordDiagram from '../components/ChordDiagram'
import { OPEN_CHORDS } from '../theory/openChords'

/** Mostra o acorde da vez e o próximo, trocando no tempo 1, com metrônomo. */
export function ChordSwitchTrainer() {
  const [selected, setSelected] = useState<string[]>(['G', 'C', 'D', 'Em'])
  const [bpm, setBpm] = useState(60)
  const [beatsPer, setBeatsPer] = useState(4)
  const [running, setRunning] = useState(false)
  const [beat, setBeat] = useState(-1)
  const count = useRef(-1)

  useEffect(() => () => stopAll(), [])

  const start = async () => {
    if (selected.length < 2) return
    count.current = -1
    setBeat(-1)
    setRunning(true)
    await startMetronome(bpm, 4, () => {
      count.current += 1
      setBeat(count.current)
    })
  }
  const stop = () => {
    stopAll()
    setRunning(false)
  }

  const chords = OPEN_CHORDS.filter((c) => selected.includes(c.name))
  const idx = beat < 0 ? 0 : Math.floor(beat / beatsPer) % chords.length
  const cur = chords[idx]
  const next = chords[(idx + 1) % chords.length]
  const inChord = beat < 0 ? 0 : (beat % beatsPer) + 1

  return (
    <section>
      <p><Link to="/treinos">← Treinos</Link></p>
      <h1>Troca de acordes no tempo</h1>
      <p>Escolha os acordes, toque uma batida para baixo em cada clique e troque no tempo 1. Olhe o próximo acorde enquanto ainda está no atual: no último tempo, os dedos já começam a sair.</p>
      {!running && (
        <>
          <div className="chips">
            {OPEN_CHORDS.map((c) => (
              <label key={c.name} className={selected.includes(c.name) ? 'chosen' : ''}>
                <input
                  type="checkbox"
                  checked={selected.includes(c.name)}
                  onChange={(e) => setSelected((s) => (e.target.checked ? [...s, c.name] : s.filter((x) => x !== c.name)))}
                />{' '}
                {c.name}
              </label>
            ))}
          </div>
          <p>
            <label>BPM <input type="number" min={40} max={140} value={bpm} onChange={(e) => setBpm(+e.target.value)} style={{ width: '4.5em' }} /></label>{' '}
            <label>
              Tempos por acorde{' '}
              <select value={beatsPer} onChange={(e) => setBeatsPer(+e.target.value)}>
                <option value={8}>8</option>
                <option value={4}>4</option>
                <option value={2}>2</option>
                <option value={1}>1</option>
              </select>
            </label>{' '}
            <button className="primary" onClick={start} disabled={selected.length < 2}>Começar</button>
          </p>
          <p className="muted">Sugestão: comece com 2 acordes, 4 tempos a 60 BPM. Quando sair limpo por 2 minutos, suba 5 BPM ou passe para 2 tempos por acorde. A meta do diagnóstico é os 7 acordes a 70 BPM, 4 tempos cada.</p>
        </>
      )}
      {running && cur && (
        <>
          <div className="switch-view">
            <div>
              <p className="muted">Agora · tempo {inChord || '–'} de {beatsPer}</p>
              <ChordDiagram chord={cur} size={1.8} />
            </div>
            <div className="switch-next">
              <p className="muted">Próximo</p>
              <ChordDiagram chord={next} size={1} />
            </div>
          </div>
          <div className="beats">
            {Array.from({ length: beatsPer }, (_, i) => <span key={i} className={i + 1 === inChord ? 'on' : ''} />)}
          </div>
          <p><button onClick={stop}>Parar</button></p>
        </>
      )}
    </section>
  )
}
