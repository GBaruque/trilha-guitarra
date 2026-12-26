import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useRecorder } from '../audio/mic'
import { useStatuses } from '../components/useProgress'
import { getLevel } from '../curriculum'
import { db } from '../db'

export default function ApplicationPage() {
  const levelId = Number(useParams().levelId)
  const level = getLevel(levelId)
  const app = level?.application
  const st = useStatuses()
  const rec = useRecorder()
  const [url, setUrl] = useState<string | null>(null)
  const [listened, setListened] = useState(false)
  const [checks, setChecks] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState('')
  const [result, setResult] = useState<boolean | null>(null)

  useEffect(() => {
    if (!rec.blob) return
    const u = URL.createObjectURL(rec.blob)
    setUrl(u)
    setListened(false)
    db.recordings.put({ key: `${levelId}:aplicacao`, at: Date.now(), blob: rec.blob })
    return () => URL.revokeObjectURL(u)
  }, [rec.blob, levelId])

  if (!level || !app) return <p>Não encontrado.</p>
  if (!st) return <p>Carregando…</p>
  const s = st.statuses.find((x) => x.levelId === levelId)!
  const canSubmit = s.examsUnlocked && s.appTakesLeft > 0 && listened && (!app.needsText || notes.trim().length >= 20)

  const submit = async () => {
    const passed = app.checklist.every((c) => checks[c])
    await db.apps.add({ levelId, at: Date.now(), passed, checklist: checks, notes })
    setResult(passed)
  }

  return (
    <section>
      <p><Link to={`/nivel/${levelId}`}>← {level.title}</Link></p>
      <h1>Aplicação: {app.title}</h1>
      {s.appPassed && <p className="good">Aplicação já aprovada.</p>}
      <ol>{app.instructions.map((t, i) => <li key={i}>{t}</li>)}</ol>
      {!s.examsUnlocked && <p className="locked">{s.examsLockedReason}</p>}
      <h2>1. Grave</h2>
      {rec.recording ? (
        <p><span className="rec-dot" /> Gravando… <button onClick={rec.stop}>Parar</button></p>
      ) : (
        <button onClick={rec.start}>{url ? 'Gravar de novo' : 'Começar gravação'}</button>
      )}
      <p className="muted">Dica: deixe o metrônomo ou o backing track tocando em outra aba enquanto grava.</p>
      {rec.error && <p className="fail">{rec.error}</p>}
      {url && <audio src={url} controls onEnded={() => setListened(true)} />}
      {app.needsText && (
        <>
          <h2>2. Escreva</h2>
          <textarea className="tabarea" value={notes} onChange={(e) => setNotes(e.target.value)} rows={10} placeholder="Tablatura, cifra ou anotações" spellCheck={false} />
        </>
      )}
      <h2>{app.needsText ? '3' : '2'}. Confira o checklist ouvindo a gravação inteira</h2>
      <fieldset disabled={!listened} className="rubric">
        {app.checklist.map((c) => (
          <label key={c}>
            <input type="checkbox" checked={!!checks[c]} onChange={(e) => setChecks((x) => ({ ...x, [c]: e.target.checked }))} /> {c}
          </label>
        ))}
      </fieldset>
      <p className="muted">Só marque o que está de fato na gravação. Qualquer item desmarcado reprova. Envios restantes hoje: {s.appTakesLeft} de 3.</p>
      {result !== null && <p className={result ? 'good' : 'fail'}>{result ? 'Aplicação aprovada.' : 'Reprovada: faltam itens do checklist.'}</p>}
      <button className="primary" disabled={!canSubmit} onClick={submit}>Enviar avaliação</button>
    </section>
  )
}
