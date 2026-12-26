import { Link, useParams } from 'react-router-dom'
import Fretboard from '../components/Fretboard'
import ModuleFixation from '../components/ModuleFixation'
import ChordDiagram from '../components/ChordDiagram'
import { openChord } from '../theory/openChords'
import PentaShape from '../components/PentaShape'
import Tab from '../components/Tab'
import { getLevel } from '../curriculum'
import { majorScale } from '../theory/harmony'
import { parseNote, pcAt, pcOf } from '../theory/notes'

function scaleMarks(key: string, from: number, to: number) {
  const pcs = majorScale(key).map((n) => pcOf(parseNote(n)!))
  const marks = []
  for (const string of [1, 2, 3, 4, 5, 6])
    for (let fret = from; fret <= to; fret++) {
      const d = pcs.indexOf(pcAt({ string, fret }))
      if (d >= 0) marks.push({ string, fret, label: String(d + 1), root: d === 0 })
    }
  return marks
}

export default function ModulePage() {
  const { levelId, moduleId } = useParams()
  const level = getLevel(Number(levelId))
  const idx = level?.modules.findIndex((m) => m.id === moduleId) ?? -1
  const m = level?.modules[idx]
  if (!level || !m) return <p>Módulo não encontrado.</p>
  const next = level.modules[idx + 1]
  return (
    <article className="module">
      <p><Link to={`/nivel/${level.id}`}>← Nível {level.id}</Link></p>
      <h1>{m.id} {m.title}</h1>
      <p className="lead">{m.summary}</p>
      <p className="muted">Módulo {idx + 1} de {level.modules.length}. Leia, toque os exemplos e, no fim da página, faça a prática e o questionário.</p>
      {m.sections.map((s, i) => {
        switch (s.type) {
          case 'h':
            return <h2 key={i}>{s.text}</h2>
          case 'p':
            return <p key={i}>{s.text}</p>
          case 'list':
            return <ul key={i}>{s.items.map((t, j) => <li key={j}>{t}</li>)}</ul>
          case 'tip':
            return <aside key={i} className="tip">{s.text}</aside>
          case 'tab':
            return <Tab key={i} title={s.title} text={s.text} />
          case 'fretboard':
            return <figure key={i}><figcaption>{s.title}</figcaption><Fretboard spec={s.spec} /></figure>
          case 'pentaShape':
            return <figure key={i}><figcaption>{s.title}</figcaption><PentaShape keyName={s.key} shape={s.shape} showDegrees={s.showDegrees} /></figure>
          case 'scale':
            return <figure key={i}><figcaption>{s.title}</figcaption><Fretboard spec={{ fromFret: Math.max(0, s.fromFret - 1), toFret: s.toFret + 1, marks: scaleMarks(s.key, s.fromFret, s.toFret) }} /></figure>
          case 'chords':
            return (
              <div key={i}>
                {s.title && <p className="muted">{s.title}</p>}
                <div className="chord-grid">{s.names.map((n) => openChord(n)).filter((c) => !!c).map((c) => <ChordDiagram key={c.name} chord={c} />)}</div>
              </div>
            )
          case 'trainer':
            return <p key={i}><Link className="button" to={s.id === 'metronomo' ? '/ferramentas/metronomo' : s.id === 'backing' ? '/ferramentas/backing' : `/treinos/${s.id}`}>{s.label}</Link></p>
        }
      })}
      <ModuleFixation levelId={level.id} moduleId={m.id} nextTo={next ? `/nivel/${level.id}/modulo/${next.id}` : `/nivel/${level.id}`} />
      <p>
        {next ? <Link to={`/nivel/${level.id}/modulo/${next.id}`}>Próximo módulo: {next.id} {next.title} →</Link> : <Link to={`/nivel/${level.id}`}>Fim dos módulos: ver as provas do nível →</Link>}
      </p>
    </article>
  )
}
