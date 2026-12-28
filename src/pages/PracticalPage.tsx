import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { playBlues, playNote, playProgression, startMetronome, stopAll } from '../audio/engine'
import { chordEquals, harmonicField, progression, PROGRESSIONS, secondaryDominant, SEC_TARGETS } from '../theory/harmony'
import { usePitch, useRecorder, type PitchReading } from '../audio/mic'
import { advanceSequence, StableNoteTracker, type SequenceProgress } from '../audio/noteTracker'
import Tab from '../components/Tab'
import { useStatuses } from '../components/useProgress'
import { getLevel } from '../curriculum'
import type { PracticalItem, RubricId } from '../curriculum/types'
import { db } from '../db'
import { pick, seeded } from '../exam/rng'
import { newSeed } from '../exam/exams'
import { midiAt, midiToFreq, pcName, centsBetween } from '../theory/notes'
import { LevelMeter } from './AudioPage'
import { toLetters } from '../theory/notation'

export const RUBRIC: Record<RubricId, { title: string; pass: string; fail: string }> = {
  tempo: { title: 'Tempo', pass: 'As notas caem no clique do começo ao fim, sem acelerar nem atrasar.', fail: 'Desvio audível de meio tempo ou mais, ou parei e recomecei.' },
  limpeza: { title: 'Limpeza', pass: 'Toda nota soa clara; cordas que não devem soar estão abafadas.', fail: 'Mais de uma nota trastejada, abafada sem querer ou corda indesejada soando.' },
  andamento: { title: 'Andamento', pass: 'Toquei no BPM mínimo ou acima.', fail: 'Toquei abaixo do BPM mínimo.' },
  afinacao: { title: 'Afinação (bends e vibrato)', pass: 'Bends chegam na nota alvo; vibrato regular.', fail: 'Bend curto ou passando do alvo.' },
  dinamica: { title: 'Dinâmica', pass: 'Diferença audível entre trechos fracos e fortes.', fail: 'Tudo no mesmo volume.' },
}

async function startTake(levelId: number, itemId: string): Promise<number> {
  // a tomada conta no momento em que começa
  return (await db.takes.add({ levelId, itemId, at: Date.now(), passed: false })) as number
}

// ---------- notas com microfone ----------

function NotesCheck({ item, onStart, onFinish }: { item: PracticalItem; onStart: () => Promise<boolean>; onFinish: (passed: boolean, detail: string) => void }) {
  const seq = item.sequence!
  const [prog, setProg] = useState<SequenceProgress>({ index: 0, errors: 0, done: false })
  const [running, setRunning] = useState(false)
  const [left, setLeft] = useState(seq.limitSec)
  const [heard, setHeard] = useState<string>('')
  const tracker = useRef(new StableNoteTracker(90))
  const progRef = useRef(prog)
  const finished = useRef(false)

  const finish = (passed: boolean, detail: string) => {
    if (finished.current) return
    finished.current = true
    setRunning(false)
    mic.stop()
    onFinish(passed, detail)
  }

  const mic = usePitch((r: PitchReading | null) => {
    if (!running || finished.current) return
    const ev = tracker.current.push(performance.now(), r ? r.midi : null)
    if (!ev) return
    setHeard(pcName(ev.midi))
    const p = advanceSequence(seq.pcs, progRef.current, ev.midi)
    progRef.current = p
    setProg(p)
    if (p.errors > 0) finish(false, `Nota errada: ${pcName(ev.midi)} quando era ${seq.labels[p.index]}.`)
    else if (p.done) finish(true, `Concluído em ${seq.limitSec - left} s.`)
  })

  useEffect(() => {
    if (!running) return
    const t0 = Date.now()
    const id = setInterval(() => {
      const l = seq.limitSec - Math.floor((Date.now() - t0) / 1000)
      setLeft(l)
      if (l <= 0) finish(false, `Tempo esgotado na nota ${progRef.current.index + 1} de ${seq.pcs.length}.`)
    }, 200)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const begin = async () => {
    if (!(await onStart())) return
    finished.current = false
    progRef.current = { index: 0, errors: 0, done: false }
    setProg(progRef.current)
    tracker.current.reset()
    setLeft(seq.limitSec)
    await mic.start()
    setRunning(true)
  }

  return (
    <div>
      <div className="sequence big">
        {seq.labels.map((l, i) => (
          <span key={i} className={`chip ${i < prog.index ? 'done' : i === prog.index && running ? 'current' : ''}`}>{l}</span>
        ))}
      </div>
      {running ? (
        <p>Tempo: <strong>{left} s</strong> · Ouvindo: <strong>{heard || '…'}</strong></p>
      ) : (
        <button className="primary" onClick={begin}>Começar tomada</button>
      )}
      {mic.error && <p className="fail">{mic.error}</p>}
      {mic.listening && <LevelMeter level={mic.level} active />}
      <p className="muted">Toque cada nota bem separada. Abafe a nota anterior antes da próxima para o microfone não se confundir.</p>
    </div>
  )
}

// ---------- bends com microfone ----------

const BEND_SPOTS = [
  { string: 3, fret: 7, size: 2 },
  { string: 3, fret: 7, size: 1 },
  { string: 2, fret: 8, size: 2 },
  { string: 2, fret: 8, size: 1 },
  { string: 1, fret: 8, size: 2 },
  { string: 2, fret: 5, size: 2 },
  { string: 3, fret: 5, size: 1 },
  { string: 3, fret: 9, size: 2 },
]

/** cents até o alvo, ignorando oitava */
const wrapCents = (c: number) => ((((c + 600) % 1200) + 1200) % 1200) - 600

function BendsCheck({ item, onStart, onFinish }: { item: PracticalItem; onStart: () => Promise<boolean>; onFinish: (passed: boolean, detail: string) => void }) {
  const { count, toleranceCents } = item.bends!
  const [spots, setSpots] = useState<typeof BEND_SPOTS>([])
  const [i, setI] = useState(0)
  const [measuring, setMeasuring] = useState(false)
  const [results, setResults] = useState<number[]>([])
  const [live, setLive] = useState<number | null>(null)
  const samples = useRef<number[]>([])
  const target = spots[i] ? midiAt(spots[i]) + spots[i].size : 0

  const mic = usePitch((r) => {
    if (!measuring || !r) return setLive(null)
    const c = wrapCents(centsBetween(r.freq, midiToFreq(target)))
    setLive(c)
    if (Math.abs(c) <= 60) samples.current.push(c)
  })

  const begin = async () => {
    if (!(await onStart())) return
    const rng = seeded(newSeed())
    setSpots(Array.from({ length: count }, () => pick(rng, BEND_SPOTS)))
    setI(0)
    setResults([])
    await mic.start()
  }

  const measure = () => {
    samples.current = []
    setMeasuring(true)
    setTimeout(() => {
      setMeasuring(false)
      const s = [...samples.current].sort((a, b) => a - b)
      // precisa de ~0,4 s de nota sustentada perto do alvo
      const value = s.length >= 20 ? s[Math.floor(s.length / 2)] : Number.NaN
      const next = [...results, value]
      setResults(next)
      if (next.length >= count) {
        mic.stop()
        const passed = next.every((c) => Math.abs(c) <= toleranceCents)
        onFinish(passed, next.map((c, k) => `bend ${k + 1}: ${Number.isNaN(c) ? 'não chegou perto do alvo' : `${c > 0 ? '+' : ''}${Math.round(c)} cents`}`).join('; '))
      } else setI(i + 1)
    }, 4000)
  }

  if (!spots.length) return <button className="primary" onClick={begin}>Começar tomada</button>
  if (results.length >= count) return null
  const s = spots[i]
  return (
    <div>
      <p>
        Bend {i + 1} de {count}: <strong>corda {s.string}, casa {s.fret}</strong>, subir {s.size === 1 ? 'meio tom' : 'um tom'} até <strong>{pcName(target)}</strong>.
      </p>
      <p>
        <button onClick={() => playNote(target, 1.2)}>Ouvir nota alvo</button>{' '}
        <button className="primary" onClick={measure} disabled={measuring}>
          {measuring ? 'Medindo (4 s): faça o bend e sustente…' : 'Medir este bend'}
        </button>
      </p>
      {measuring && <p>Agora: {live === null ? '…' : `${live > 0 ? '+' : ''}${Math.round(live)} cents`}</p>}
      {mic.error && <p className="fail">{mic.error}</p>}
      {mic.listening && <LevelMeter level={mic.level} active />}
      <p className="muted">Cada bend é medido uma vez. Tolerância: ±{toleranceCents} cents.</p>
    </div>
  )
}

// ---------- tirar progressão de ouvido ----------

const EAR_KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb']

function EarCheck({ item, onStart, onFinish }: { item: PracticalItem; onStart: () => Promise<boolean>; onFinish: (passed: boolean, detail: string) => void }) {
  const [target, setTarget] = useState<string[] | null>(null)
  const [answers, setAnswers] = useState<string[]>(['', '', '', ''])
  const [endsAt, setEndsAt] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [playing, setPlaying] = useState(false)
  const done = useRef(false)

  const submit = (timeout = false) => {
    if (!target || done.current) return
    done.current = true
    stopAll()
    const ok = !timeout && target.every((c, i) => chordEquals(toLetters(answers[i]), c))
    onFinish(ok, `${timeout ? 'Tempo esgotado. ' : ''}Progressão: ${target.join(' – ')}. Sua resposta: ${answers.map((a) => a || '?').join(' – ')}.`)
  }

  useEffect(() => {
    if (!target) return
    const id = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= endsAt) submit(true)
    }, 500)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, endsAt])

  const begin = async () => {
    if (!(await onStart())) return
    const rng = seeded(newSeed())
    done.current = false
    const key = pick(rng, EAR_KEYS)
    if (item.earKind === 'secondary') {
      const t = pick(rng, SEC_TARGETS)
      const f = harmonicField(key)
      setTarget([f[0], secondaryDominant(key, t), f[t], t === 4 ? f[0] : f[4]])
    } else setTarget(progression(key, pick(rng, PROGRESSIONS).degrees))
    setAnswers(['', '', '', ''])
    setEndsAt(Date.now() + (item.earMinutes ?? 10) * 60_000)
  }

  if (!target) return <button className="primary" onClick={begin}>Começar tomada ({item.earMinutes} minutos)</button>
  const left = Math.max(0, endsAt - now)
  return (
    <div>
      <p>Tempo restante: <strong>{Math.floor(left / 60000)}:{String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}</strong></p>
      <p>
        {playing ? (
          <button onClick={() => { stopAll(); setPlaying(false) }}>Parar</button>
        ) : (
          <button className="primary" onClick={async () => { await playProgression(target, 80, true); setPlaying(true) }}>Tocar em loop</button>
        )}
      </p>
      <div className="texts">
        {answers.map((a, i) => (
          <label key={i}>
            <span>{i + 1}º acorde</span>
            <input value={a} onChange={(e) => setAnswers((x) => Object.assign([...x], { [i]: e.target.value }))} autoComplete="off" spellCheck={false} />
          </label>
        ))}
      </div>
      <p><button className="primary" onClick={() => submit()}>Enviar resposta</button></p>
    </div>
  )
}

// ---------- gravação com rubrica ----------

function RecordCheck({ item, levelId, onStart, onFinish }: { item: PracticalItem; levelId: number; onStart: () => Promise<boolean>; onFinish: (passed: boolean, detail: string, rubric: Record<string, boolean>) => void }) {
  const rec = useRecorder()
  const [url, setUrl] = useState<string | null>(null)
  const [listened, setListened] = useState(false)
  const [marks, setMarks] = useState<Record<string, boolean | undefined>>({})

  useEffect(() => {
    if (!rec.blob) return
    const u = URL.createObjectURL(rec.blob)
    setUrl(u)
    db.recordings.put({ key: `${levelId}:${item.id}`, at: Date.now(), blob: rec.blob })
    return () => URL.revokeObjectURL(u)
  }, [rec.blob, levelId, item.id])

  const begin = async () => {
    if (!(await onStart())) return
    setListened(false)
    setMarks({})
    setUrl(null)
    await rec.start()
    if (item.backing?.kind === 'metronome' && item.bpm) await startMetronome(item.bpm)
    if (item.backing?.kind === 'blues' && item.bpm) await playBlues(item.backing.key, item.backing.quickChange, item.bpm, true)
    if (item.backing?.kind === 'progression' && item.bpm) await playProgression(item.backing.chords, item.bpm, true)
  }
  const end = () => {
    stopAll()
    rec.stop()
  }

  const allMarked = item.rubric.every((r) => marks[r] !== undefined)
  return (
    <div>
      {!rec.recording && !url && <button className="primary" onClick={begin}>Começar tomada (grava com {item.backing?.kind === 'metronome' ? 'metrônomo' : 'acompanhamento'} a {item.bpm} BPM)</button>}
      {rec.recording && (
        <p>
          <span className="rec-dot" /> Gravando… <button onClick={end}>Parar</button>
        </p>
      )}
      {rec.error && <p className="fail">{rec.error}</p>}
      {url && (
        <>
          <p>Ouça a gravação inteira antes de avaliar. A rubrica só libera depois que o áudio terminar.</p>
          <audio src={url} controls onEnded={() => setListened(true)} />
          <fieldset disabled={!listened} className="rubric">
            {item.rubric.map((r) => (
              <div key={r} className="rubric-row">
                <strong>{RUBRIC[r].title}</strong>
                <label><input type="radio" name={r} checked={marks[r] === true} onChange={() => setMarks((m) => ({ ...m, [r]: true }))} /> Aprovado: {RUBRIC[r].pass}</label>
                <label><input type="radio" name={r} checked={marks[r] === false} onChange={() => setMarks((m) => ({ ...m, [r]: false }))} /> Reprovado: {RUBRIC[r].fail}</label>
              </div>
            ))}
            <button
              className="primary"
              disabled={!allMarked}
              onClick={() => {
                const rubric = Object.fromEntries(item.rubric.map((r) => [r, !!marks[r]]))
                const failed = item.rubric.filter((r) => !marks[r]).map((r) => RUBRIC[r].title)
                onFinish(failed.length === 0, failed.length ? `Reprovado em: ${failed.join(', ')}` : 'Todos os critérios aprovados.', rubric)
                setUrl(null)
              }}
            >
              Registrar avaliação
            </button>
          </fieldset>
        </>
      )}
    </div>
  )
}

export default function PracticalPage() {
  const params = useParams()
  const levelId = Number(params.levelId)
  const level = getLevel(levelId)
  const item = level?.practical.find((p) => p.id === params.itemId)
  const st = useStatuses()
  const takeId = useRef<number | null>(null)
  const [last, setLast] = useState<{ passed: boolean; detail: string } | null>(null)
  useEffect(() => () => stopAll(), [])

  if (!level || !item) return <p>Item não encontrado.</p>
  if (!st) return <p>Carregando…</p>
  const status = st.statuses.find((s) => s.levelId === levelId)!

  const onStart = async () => {
    const fresh = st.statuses.find((s) => s.levelId === levelId)!
    if (!fresh.examsUnlocked || fresh.itemTakesLeft[item.id] <= 0) return false
    setLast(null)
    takeId.current = await startTake(levelId, item.id)
    return true
  }
  const onFinish = async (passed: boolean, detail: string, rubric?: Record<string, boolean>) => {
    if (takeId.current !== null) await db.takes.update(takeId.current, { passed, detail, rubric })
    takeId.current = null
    setLast({ passed, detail })
  }

  const left = status.itemTakesLeft[item.id]
  return (
    <section>
      <p><Link to={`/nivel/${levelId}`}>← {level.title}</Link></p>
      <h1>{item.title}</h1>
      {status.itemPassed[item.id] && <p className="good">Item já aprovado. Você pode continuar treinando com as tomadas do dia.</p>}
      <ul>{item.instructions.map((t, i) => <li key={i}>{t}</li>)}</ul>
      {item.tab && <Tab text={item.tab} />}
      <p className="muted">Tomadas restantes hoje: {left} de 3. Uma tomada conta assim que começa.</p>
      {last && <p className={last.passed ? 'good' : 'fail'}><strong>{last.passed ? 'Aprovado.' : 'Reprovado.'}</strong> {last.detail}</p>}
      {!status.examsUnlocked ? (
        <p className="locked">{status.examsLockedReason}</p>
      ) : left <= 0 ? (
        <p className="locked">Você usou as 3 tomadas de hoje. Volte amanhã.</p>
      ) : item.mode === 'notes' ? (
        <NotesCheck key={String(last?.detail)} item={item} onStart={onStart} onFinish={onFinish} />
      ) : item.mode === 'ear' ? (
        <EarCheck key={String(last?.detail)} item={item} onStart={onStart} onFinish={onFinish} />
      ) : item.mode === 'bends' ? (
        <BendsCheck key={String(last?.detail)} item={item} onStart={onStart} onFinish={onFinish} />
      ) : (
        <RecordCheck item={item} levelId={levelId} onStart={onStart} onFinish={onFinish} />
      )}
    </section>
  )
}
