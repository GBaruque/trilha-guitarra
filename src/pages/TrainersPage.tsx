import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { playNote } from '../audio/engine'
import { usePitch } from '../audio/mic'
import QuestionView from '../components/QuestionView'
import { qDictation, qComplete, qEnharmonic, qFindNote, qNoteAt, qSemitones, qStep, qSum, qHowMany } from '../exam/generators/level1'
import { qBarOf, qDegreeAt, qHearBend, qHearChange, qMarkRoots, qPentaNotes, qShape1Root, qWhichChord, qWrite12 } from '../exam/generators/level2'
import { qChordNotes, qDegreeOf, qHearInterval, qHearProgression, qHearTriad, qNameChord, qNameInterval, qNoteAtInterval, qRelative, qSignature, qTranspose, qWriteField, qWriteMajor } from '../exam/generators/level3'
import { analysisQuestions, qBorrowedChord, qDegree7, qField7, qFindBorrowed, qHarmonicV, qHearBorrowed, qHearSeventh, qMinorField, qRaisedNote, qSeventhNotes } from '../exam/generators/level4'
import { qArpeggio, qCharacteristic, qGuideTones, qHearChordTone, qHearMode, qModeForVamp, qModeScale, qParent, qScaleForChord } from '../exam/generators/level5'
import { qCommonCount, qNewKey, qPivot, qReharm, qResolveSecDom, qSameFunction, qWriteSecDom } from '../exam/generators/level6'
import { qHearMajorMinorOpen, qOpenChordString, qWhichOpenChord } from '../exam/generators/level0'
import { newSeed } from '../exam/exams'
import { pick, seeded, type Rng } from '../exam/rng'
import type { Question, Response } from '../exam/types'
import { centsBetween, midiToFreq, pcName } from '../theory/notes'
import { LevelMeter } from './AudioPage'
import { ChordSwitchTrainer } from './ChordSwitchTrainer'

type Gen = (rng: Rng, id: string) => Question

export const TRAINERS: { id: string; title: string; level: number; gens: Gen[] }[] = [
  { id: 'acordes-abertos', title: 'Acordes abertos: formas e som', level: 0, gens: [qWhichOpenChord, qWhichOpenChord, qOpenChordString, qHearMajorMinorOpen] },
  { id: 'nota-no-braco', title: 'Nota no braço (cordas 6 e 5)', level: 1, gens: [qNoteAt, qNoteAt, qFindNote] },
  { id: 'tom-semitom', title: 'Tom, semitom e enarmonia', level: 1, gens: [qStep, qSemitones, qEnharmonic] },
  { id: 'ritmo', title: 'Ritmo e ditado rítmico', level: 1, gens: [qDictation, qSum, qHowMany, qComplete] },
  { id: 'pentatonica', title: 'Notas da pentatônica menor', level: 2, gens: [qPentaNotes] },
  { id: 'tonica-formas', title: 'Tônicas e graus nas 5 formas', level: 2, gens: [qMarkRoots, qDegreeAt, qShape1Root] },
  { id: 'blues', title: 'Forma do blues', level: 2, gens: [qWrite12, qBarOf, qWhichChord] },
  { id: 'percepcao', title: 'Percepção: mudança de acorde e bends', level: 2, gens: [qHearChange, qHearBend] },
  { id: 'intervalos', title: 'Intervalos no papel', level: 3, gens: [qNoteAtInterval, qNameInterval] },
  { id: 'tonalidades', title: 'Escalas maiores, armaduras e relativas', level: 3, gens: [qWriteMajor, qSignature, qRelative] },
  { id: 'acordes', title: 'Montar e nomear acordes', level: 3, gens: [qChordNotes, qNameChord] },
  { id: 'campo', title: 'Campo harmônico e transposição', level: 3, gens: [qWriteField, qTranspose, qDegreeOf] },
  { id: 'ouvido', title: 'Ouvido: intervalos, tríades e progressões', level: 3, gens: [qHearInterval, qHearInterval, qHearTriad, qHearProgression] },
  { id: 'tetrades', title: 'Tétrades e campo em tétrades', level: 4, gens: [qSeventhNotes, qField7, qDegree7] },
  { id: 'menor', title: 'Tom menor', level: 4, gens: [qMinorField, qHarmonicV, qRaisedNote] },
  { id: 'emprestimo', title: 'Empréstimo modal e análise', level: 4, gens: [qFindBorrowed, qBorrowedChord, (rng) => pick(rng, analysisQuestions(rng, 'x'))] },
  { id: 'ouvido-4', title: 'Ouvido: tétrades e acordes emprestados', level: 4, gens: [qHearSeventh, qHearBorrowed] },
  { id: 'arpejos', title: 'Arpejos e notas-guia', level: 5, gens: [qArpeggio, qGuideTones] },
  { id: 'modos', title: 'Modos e escolha de escala', level: 5, gens: [qParent, qCharacteristic, qModeScale, qScaleForChord, qModeForVamp] },
  { id: 'ouvido-5', title: 'Ouvido: modos e notas do acorde', level: 5, gens: [qHearMode, qHearChordTone] },
  { id: 'secundarios', title: 'Dominantes secundários', level: 6, gens: [qWriteSecDom, qResolveSecDom] },
  { id: 'modulacao', title: 'Modulação e rearmonização', level: 6, gens: [qPivot, qCommonCount, qNewKey, qReharm, qSameFunction] },
]

export function TrainerList() {
  return (
    <section>
      <h1>Treinos</h1>
      <p>Os treinos não contam para a aprovação: são para praticar sem tempo e com correção na hora. Use até acertar mais de 90% com folga antes de fazer a prova.</p>
      <ul className="modules">
        {TRAINERS.map((t) => (
          <li key={t.id}><Link to={`/treinos/${t.id}`}><strong>{t.title}</strong></Link> <span className="muted">· {t.level === 0 ? "diagnóstico" : `nível ${t.level}`}</span></li>
        ))}
        <li><Link to="/treinos/troca"><strong>Troca de acordes no tempo</strong></Link> <span className="muted">· diagnóstico</span></li>
        <li><Link to="/treinos/bend"><strong>Bend afinado com microfone</strong></Link> <span className="muted">· nível 2</span></li>
        <li><Link to="/ferramentas/afinador"><strong>Afinador e detector de nota</strong></Link></li>
      </ul>
    </section>
  )
}

export function Trainer() {
  const id = useParams().trainerId
  // key: trocar de treino pela URL recria o estado (questão, placar)
  return <TrainerView key={id} id={id} />
}

function TrainerView({ id }: { id?: string }) {
  const t = TRAINERS.find((x) => x.id === id)
  const rng = useMemo(() => seeded(newSeed()), [])
  const [n, setN] = useState(0)
  const [q, setQ] = useState<Question | null>(() => (t ? pick(rng, t.gens)(rng, 't0') : null))
  const [feedback, setFeedback] = useState<{ ok: boolean; expected: string } | null>(null)
  const [score, setScore] = useState({ right: 0, total: 0 })
  if (id === 'bend') return <BendTrainer />
  if (id === 'troca') return <ChordSwitchTrainer />
  if (!t || !q) return <p>Treino não encontrado.</p>

  const onSubmit = (r: Response) => {
    let ok = false
    try {
      ok = q.check(r)
    } catch {
      ok = false
    }
    setFeedback({ ok, expected: q.expected })
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }))
  }
  const next = () => {
    setFeedback(null)
    setN(n + 1)
    setQ(pick(rng, t.gens)(rng, `t${n + 1}`))
  }

  return (
    <section>
      <p><Link to="/treinos">← Treinos</Link></p>
      <h1>{t.title}</h1>
      <p className="muted">Acertos: {score.right} de {score.total}{score.total ? ` (${Math.round((100 * score.right) / score.total)}%)` : ''}</p>
      {feedback ? (
        <div>
          <p className="prompt">{q.prompt}</p>
          <p className={feedback.ok ? 'good' : 'fail'}>{feedback.ok ? 'Certo!' : `Errado. Certo: ${feedback.expected}`}</p>
          <button className="primary" onClick={next} autoFocus>Próxima</button>
        </div>
      ) : (
        <QuestionView q={q} onSubmit={onSubmit} maxPlays={99} />
      )}
    </section>
  )
}

const BENDS = [
  { string: 3, fret: 7, size: 2, label: 'corda 3, casa 7, um tom (D → E)', target: 64 },
  { string: 2, fret: 8, size: 2, label: 'corda 2, casa 8, um tom (G → A)', target: 69 },
  { string: 2, fret: 8, size: 1, label: 'corda 2, casa 8, meio tom (G → G#)', target: 68 },
  { string: 3, fret: 7, size: 1, label: 'corda 3, casa 7, meio tom (D → D#)', target: 63 },
]

function BendTrainer() {
  const [b, setB] = useState(BENDS[0])
  const [cents, setCents] = useState<number | null>(null)
  const mic = usePitch((r) => {
    if (!r) return setCents(null)
    const c = centsBetween(r.freq, midiToFreq(b.target))
    setCents(((((c + 600) % 1200) + 1200) % 1200) - 600)
  })
  const inTol = cents !== null && Math.abs(cents) <= 15
  return (
    <section>
      <p><Link to="/treinos">← Treinos</Link></p>
      <h1>Bend afinado</h1>
      <p>Escolha o bend, ouça a nota alvo, e faça o bend até o medidor ficar verde (±15 cents, o mesmo critério da prova).</p>
      <p>
        <select value={BENDS.indexOf(b)} onChange={(e) => setB(BENDS[+e.target.value])}>
          {BENDS.map((x, i) => <option key={i} value={i}>{x.label}</option>)}
        </select>{' '}
        <button onClick={() => playNote(b.target, 1.2)}>Ouvir alvo</button>{' '}
        {mic.listening ? <button onClick={mic.stop}>Parar microfone</button> : <button className="primary" onClick={mic.start}>Ligar microfone</button>}
      </p>
      {mic.error && <p className="fail">{mic.error}</p>}
      <LevelMeter level={mic.level} active={mic.listening} />
      <CentsMeter cents={cents} ok={inTol} />
    </section>
  )
}

export function CentsMeter({ cents, ok }: { cents: number | null; ok: boolean }) {
  const pos = cents === null ? 50 : Math.max(0, Math.min(100, 50 + cents / 2))
  return (
    <div className="meter">
      <div className="meter-zone" />
      <div className={`meter-needle ${ok ? 'ok' : ''}`} style={{ left: `${pos}%`, opacity: cents === null ? 0.2 : 1 }} />
      <p className="meter-text">{cents === null ? 'sem nota' : `${cents > 0 ? '+' : ''}${Math.round(cents)} cents`}</p>
    </div>
  )
}

export function TunerPage() {
  const [r, setR] = useState<{ name: string; cents: number; freq: number } | null>(null)
  const mic = usePitch((x) => {
    if (!x) return
    const m = Math.round(x.midi)
    setR({ name: `${pcName(m)}${Math.floor(m / 12) - 1}`, cents: (x.midi - m) * 100, freq: x.freq })
  })
  return (
    <section>
      <h1>Afinador</h1>
      <p>Afinação padrão: E2 A2 D3 G3 B3 E4 (corda 6 para a 1).</p>
      {mic.listening ? <button onClick={mic.stop}>Parar</button> : <button className="primary" onClick={mic.start}>Ligar microfone</button>}
      {mic.error && <p className="fail">{mic.error}</p>}
      <LevelMeter level={mic.level} active={mic.listening} />
      <p className="muted">Nada aparece? Escolha a entrada da sua interface na página <Link to="/ferramentas/audio">Áudio</Link>.</p>
      <p className="tuner-note">{r ? r.name : '–'}</p>
      <CentsMeter cents={r ? r.cents : null} ok={!!r && Math.abs(r.cents) <= 5} />
      {r && <p className="muted center">{r.freq.toFixed(1)} Hz</p>}
    </section>
  )
}
