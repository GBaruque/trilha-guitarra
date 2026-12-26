import { Link, useParams } from 'react-router-dom'
import { formatDate, formatWait } from '../components/useNow'
import { useStatuses } from '../components/useProgress'
import { getLevel } from '../curriculum'
import { statusLabel } from './HomePage'
import { levelSteps } from '../components/nextStep'
import { isModuleDone, moduleKey, useModuleRows } from '../components/useModules'

export default function LevelPage() {
  const levelId = Number(useParams().levelId)
  const level = getLevel(levelId)
  const st = useStatuses()
  const rows = useModuleRows()
  if (!level) return <p>Nível não encontrado.</p>
  if (!st || !rows) return <p>Carregando…</p>
  const s = st.statuses.find((x) => x.levelId === levelId)!
  if (!s.studyUnlocked) return <p className="locked">Este nível ainda está bloqueado. <Link to="/">Voltar</Link></p>
  const lab = statusLabel(s)
  const steps = levelSteps(level, s, rows, st.now)
  const current = steps.find((x) => x.state === 'current')
  const modsDone = level.modules.filter((m) => isModuleDone(rows.get(moduleKey(level.id, m.id)), m.id)).length
  const cooldown = s.theoryAvailableAt && s.theoryAvailableAt > st.now ? s.theoryAvailableAt - st.now : 0

  return (
    <section>
      <p><Link to="/">← Trilha</Link></p>
      <h1>{level.id === 0 ? level.title : `Nível ${level.id} · ${level.title}`}</h1>
      <p><span className={`badge ${lab.cls}`}>{lab.text}</span></p>
      <p>{level.goal}</p>
      <p className="muted">Pré-requisito: {level.prerequisite} Duração típica: {level.weeks}.</p>

      {current?.to && (
        <div className="next-step">
          <div>
            <span className="muted">Próximo passo</span>
            <strong>{current.label}</strong>
          </div>
          <Link className="button primary" to={current.to}>{current.id === 'teorica' || level.practical.some((p) => p.id === current.id) ? 'Abrir' : 'Estudar'}</Link>
        </div>
      )}

      {level.modules.length > 0 && (
        <>
          <h2>1. Estude os módulos na ordem <span className="muted">({modsDone} de {level.modules.length})</span></h2>
          <p className="muted">Cada módulo tem explicação, exemplos em tablatura, tarefas de prática e um questionário curto no fim. Uma rotina que funciona: 30 a 45 minutos por dia, com 5 de aquecimento (palhetada e afinação), 10 de leitura e teoria, 15 a 20 nas tarefas do módulo e 5 nos treinos. Fique uma ou duas semanas em cada módulo, se precisar.</p>
          <ol className="trail">
            {level.modules.map((m) => {
              const step = steps.find((x) => x.id === m.id)!
              return (
                <li key={m.id} className={`trail-step ${step.state}`}>
                  <span className="trail-dot">{step.state === 'done' ? '✓' : ''}</span>
                  <div>
                    <Link to={`/nivel/${level.id}/modulo/${m.id}`}><strong>{m.id} {m.title}</strong></Link>
                    <p className="muted">{m.summary}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </>
      )}

      <h2>{level.modules.length > 0 ? '2. ' : ''}Provas do nível</h2>
      {level.modules.length > 0 && <p className="muted">As provas são abertas a qualquer momento, mas faça depois de concluir os módulos: a teórica reprovada só libera nova tentativa em 72 horas.</p>}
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
