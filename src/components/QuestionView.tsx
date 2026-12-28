import { useEffect, useRef, useState } from 'react'
import { playBend, playBlues, playChord, playChordThenNote, playInterval, playMode, playProgression, playRhythm, stopAll } from '../audio/engine'
import type { Question, Response } from '../exam/types'
import Fretboard, { togglePos } from './Fretboard'
import { toLetters } from '../theory/notation'

interface Props {
  q: Question
  onSubmit: (r: Response) => void
  /** máximo de vezes que o áudio pode tocar (padrão 3) */
  maxPlays?: number
  submitLabel?: string
}

export default function QuestionView({ q, onSubmit, maxPlays = 3, submitLabel = 'Responder' }: Props) {
  const [text, setText] = useState('')
  const [texts, setTexts] = useState<string[]>([])
  const [positions, setPositions] = useState<{ string: number; fret: number }[]>([])
  const [choice, setChoice] = useState<number | undefined>()
  const [sequence, setSequence] = useState<string[]>([])
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const firstInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setText('')
    setTexts([])
    setPositions([])
    setChoice(undefined)
    setSequence([])
    setPlays(0)
    firstInput.current?.focus()
    return () => stopAll()
  }, [q.id, q.prompt])

  const response = (): Response => {
    switch (q.input.kind) {
      case 'text':
        return { text: toLetters(text) }
      case 'texts':
        return { texts: texts.map(toLetters) }
      case 'fretboard':
        return { positions }
      case 'choice':
        return { choice }
      case 'sequence':
        return { sequence }
    }
  }

  const play = async () => {
    if (!q.audio || plays >= maxPlays || playing) return
    setPlays((p) => p + 1)
    setPlaying(true)
    let secs = 2
    if (q.audio.kind === 'rhythm') secs = await playRhythm(q.audio.figures, q.audio.bpm)
    else if (q.audio.kind === 'blues') secs = await playBlues(q.audio.key, q.audio.quickChange, q.audio.bpm)
    else if (q.audio.kind === 'interval') secs = await playInterval(q.audio.fromMidi, q.audio.toMidi)
    else if (q.audio.kind === 'chord') secs = await playChord(q.audio.midis)
    else if (q.audio.kind === 'progression') secs = await playProgression(q.audio.chords, q.audio.bpm)
    else if (q.audio.kind === 'mode') secs = await playMode(q.audio.rootMidi, q.audio.steps)
    else if (q.audio.kind === 'chord-note') secs = await playChordThenNote(q.audio.midis, q.audio.note)
    else {
      await playBend(q.audio.fromMidi, q.audio.toMidi)
      secs = 1.6
    }
    setTimeout(() => setPlaying(false), secs * 1000 + 200)
  }

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault()
    stopAll()
    onSubmit(response())
  }

  return (
    <form className="question" onSubmit={submit}>
      <p className="prompt">{q.prompt}</p>
      {q.fretboard && (
        <Fretboard
          spec={q.fretboard}
          selected={positions}
          onToggle={q.fretboard.selectable ? (p) => setPositions((l) => togglePos(l, p)) : undefined}
        />
      )}
      {q.audio && (
        <p>
          <button type="button" onClick={play} disabled={plays >= maxPlays || playing}>
            {playing ? 'Tocando…' : `Ouvir (${maxPlays - plays} restantes)`}
          </button>
        </p>
      )}
      {q.input.kind === 'text' && (
        <input
          ref={firstInput}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={q.input.placeholder}
          autoComplete="off"
          spellCheck={false}
        />
      )}
      {q.input.kind === 'texts' && (
        <div className="texts">
          {q.input.labels.map((label, i) => (
            <label key={i}>
              <span>{label}</span>
              <input
                ref={i === 0 ? firstInput : undefined}
                value={texts[i] ?? ''}
                onChange={(e) => setTexts((t) => Object.assign([...t], { [i]: e.target.value }))}
                autoComplete="off"
                spellCheck={false}
              />
            </label>
          ))}
        </div>
      )}
      {q.input.kind === 'fretboard' && <p className="muted">Clique nas casas para marcar ou desmarcar. Marcadas: {positions.length}</p>}
      {q.input.kind === 'choice' && (
        <div className="choices">
          {q.input.options.map((o, i) => (
            <label key={i} className={choice === i ? 'chosen' : ''}>
              <input type="radio" name={q.id} checked={choice === i} onChange={() => setChoice(i)} /> {o}
            </label>
          ))}
        </div>
      )}
      {q.input.kind === 'sequence' && (
        <div>
          <div className="sequence">
            {sequence.length ? sequence.map((v, i) => <span key={i} className="chip">{(q.input as { options: { value: string; label: string }[] }).options.find((o) => o.value === v)?.label}</span>) : <span className="muted">Nenhuma figura ainda</span>}
          </div>
          <div className="seq-buttons">
            {q.input.options.map((o) => (
              <button type="button" key={o.value} onClick={() => setSequence((s) => (s.length < (q.input as { maxLen: number }).maxLen ? [...s, o.value] : s))}>
                + {o.label}
              </button>
            ))}
            <button type="button" className="ghost" onClick={() => setSequence((s) => s.slice(0, -1))}>
              Apagar última
            </button>
          </div>
        </div>
      )}
      <p>
        <button type="submit" className="primary">
          {submitLabel}
        </button>
      </p>
    </form>
  )
}

export function Countdown({ seconds, onEnd, resetKey }: { seconds: number; onEnd: () => void; resetKey: string }) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    setLeft(seconds)
    const started = Date.now()
    const id = setInterval(() => {
      const l = seconds - Math.floor((Date.now() - started) / 1000)
      setLeft(l)
      if (l <= 0) {
        clearInterval(id)
        end.current()
      }
    }, 250)
    return () => clearInterval(id)
  }, [seconds, resetKey])
  return <span className={`countdown ${left <= 5 ? 'urgent' : ''}`}>{Math.max(0, left)} s</span>
}
