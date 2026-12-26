import { Link, useParams } from 'react-router-dom'
import { formatDate, formatWait } from '../components/useNow'
import { useStatuses } from '../components/useProgress'
import { getLevel } from '../curriculum'
import { statusLabel } from './HomePage'

export default function LevelPage() {
  const levelId = Number(useParams().levelId)
  const level = getLevel(levelId)
  const st = useStatuses()
  if (!level) return <p>Nível não encontrado.</p>
  if (!st) return <p>Carregando…</p>
  const s = st.statuses.find((x) => x.levelId === levelId)!
  if (!s.studyUnlocked) return <p className="locked">Este nível ainda está bloqueado. <Link to="/">Voltar</Link></p>
  const lab = statusLabel(s)
  const cooldown = s.theoryAvailableAt && s.theoryAvailableAt > st.now ? s.theoryAvailableAt - st.now : 0

  return (
    <section>
      <p><Link to="/">← Trilha</Link></p>
      <h1>{level.id === 0 ? level.title : `Nível ${level.id} · ${level.title}`}</h1>
      <p><span className={`badge ${lab.cls}`}>{lab.text}</span></p>
      <p>{level.goal}</p>
      <p className="muted">Pré-requisito: {level.prerequisite} Duração típica: {level.weeks}.</p>

      {level.modules.length > 0 && (
        <>
          <h2>Módulos</h2>
          <ol className="modules">
            {level.modules.map((m) => (
              <li key={m.id}>
                <Link to={`/nivel/${level.id}/modulo/${m.id}`}><strong>{m.id} {m.title}</strong></Link>
                <p className="muted">{m.summary}</p>
              </li>
            ))}
          </ol>
        </>
      )}

      <h2>Provas</h2>
      {!s.examsUnlocked && <p className="locked">{s.examsLockedReason} Você já pode estudar os módulos.</p>}

      {level.hasTheory && (
        <div className="exam-row">
          <div>
            <strong>Prova teórica</strong>
            <p className="muted">85% em cada bloco, cronometrada, sem consulta.</p>
          </div>
          <div>
            {s.theoryPassed && s.retention !== 'review' ? (
              <span className="badge good">Aprovada</span>
            ) : cooldown ? (
              <span className="badge locked">Nova tentativa em {formatWait(cooldown)}</span>
            ) : (
              <Link className="button" to={`/nivel/${level.id}/teorica`}>{s.retention === 'review' ? 'Refazer (revisão)' : 'Fazer prova'}</Link>
            )}
          </div>
        </div>
      )}

      {level.practical.map((p) => (
        <div className="exam-row" key={p.id}>
          <div>
            <strong>Prática: {p.title}</strong>
            <p className="muted">{p.mode === 'record' ? 'Gravação com rubrica' : p.mode === 'ear' ? 'Percepção, corrigido pelo app' : 'Conferido pelo microfone'} · {s.itemTakesLeft[p.id]} tomadas hoje</p>
          </div>
          <div>
            {s.itemPassed[p.id] ? <span className="badge good">Aprovado</span> : null}{' '}
            <Link className="button" to={`/nivel/${level.id}/pratica/${p.id}`}>Abrir</Link>
          </div>
        </div>
      ))}

      {level.application && (
        <div className="exam-row">
          <div>
            <strong>Aplicação: {level.application.title}</strong>
            <p className="muted">Tarefa criativa com checklist</p>
          </div>
          <div>
            {s.appPassed ? <span className="badge good">Aprovada</span> : null}{' '}
            <Link className="button" to={`/nivel/${level.id}/aplicacao`}>Abrir</Link>
          </div>
        </div>
      )}

      {level.hasTheory && s.passed && (
        <div className="exam-row">
          <div>
            <strong>Prova de retenção</strong>
            <p className="muted">10 questões, 80% no total, 14 dias depois da aprovação.</p>
          </div>
          <div>
            {s.retention === 'passed' ? (
              <span className="badge good">Aprovada</span>
            ) : s.retention === 'due' ? (
              <Link className="button" to={`/nivel/${level.id}/retencao`}>Fazer agora</Link>
            ) : s.retention === 'review' ? (
              <span className="badge fail">Reprovada: refaça a teórica</span>
            ) : (
              <span className="badge locked">Libera em {s.retentionDueAt ? formatDate(s.retentionDueAt) : '…'}</span>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
