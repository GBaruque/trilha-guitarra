// Saída de áudio com Tone.js: metrônomo, ditado rítmico, blues e bends.
import * as Tone from 'tone'
import { fig } from '../exam/generators/rhythm'
import { midiToFreq, parseNote, pcOf } from '../theory/notes'
import { twelveBar, type BluesDegree } from '../theory/scales'
import { chordMidis } from '../theory/harmony'
import { applySink, onDeviceChange } from './devices'

let clickHi: Tone.Synth | null = null
let clickLo: Tone.Synth | null = null
let hit: Tone.MembraneSynth | null = null
let chords: Tone.PolySynth | null = null
let bass: Tone.MonoSynth | null = null
let kick: Tone.MembraneSynth | null = null
let snare: Tone.NoiseSynth | null = null
let hat: Tone.MetalSynth | null = null
let lead: Tone.Synth | null = null

let sinkSet = false

export async function ensureAudio() {
  await Tone.start()
  if (!sinkSet) {
    sinkSet = true
    await applySink(Tone.getContext().rawContext)
    onDeviceChange(() => void applySink(Tone.getContext().rawContext))
  }
  if (clickHi) return
  clickHi = new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.01 } }).toDestination()
  clickLo = new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.01 } }).toDestination()
  clickHi.volume.value = -10
  clickLo.volume.value = -14
  hit = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 2, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } }).toDestination()
  chords = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.2 } }).toDestination()
  chords.volume.value = -14
  bass = new Tone.MonoSynth({ oscillator: { type: 'sawtooth' }, filter: { Q: 1, type: 'lowpass', rolloff: -24 }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.1 }, filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, baseFrequency: 200, octaves: 2 } }).toDestination()
  bass.volume.value = -10
  kick = new Tone.MembraneSynth().toDestination()
  kick.volume.value = -8
  snare = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } }).toDestination()
  snare.volume.value = -18
  hat = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.05, release: 0.01 }, harmonicity: 5.1, modulationIndex: 32, resonance: 4000, octaves: 1.5 }).toDestination()
  hat.volume.value = -30
  lead = new Tone.Synth({ oscillator: { type: 'fatsawtooth' }, envelope: { attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.3 } }).toDestination()
  lead.volume.value = -12
}

function click(time: number, accent: boolean) {
  if (accent) clickHi!.triggerAttackRelease('C6', 0.03, time)
  else clickLo!.triggerAttackRelease('G5', 0.03, time)
}

// ---------- metrônomo ----------

let metroId: number | null = null

export async function startMetronome(bpm: number, beatsPerBar = 4, onBeat?: (beat: number) => void) {
  await ensureAudio()
  stopAll()
  const t = Tone.getTransport()
  t.bpm.value = bpm
  let beat = 0
  metroId = t.scheduleRepeat((time) => {
    const b = beat % beatsPerBar
    click(time, b === 0)
    if (onBeat) Tone.getDraw().schedule(() => onBeat(b), time)
    beat++
  }, '4n')
  t.start('+0.05')
}

export function stopAll() {
  const t = Tone.getTransport()
  t.stop()
  t.cancel()
  metroId = null
  activeParts.forEach((p) => p.dispose())
  activeParts = []
}

export const isMetronomeRunning = () => metroId !== null

// ---------- ditado rítmico ----------

/** Toca 4 cliques de contagem e depois as figuras. Devolve a duração total em segundos. */
export async function playRhythm(figures: string[], bpm: number): Promise<number> {
  await ensureAudio()
  const beat = 60 / bpm
  const t0 = Tone.now() + 0.1
  for (let i = 0; i < 4; i++) click(t0 + i * beat, i === 0)
  let t = t0 + 4 * beat
  let pos = 0
  for (const id of figures) {
    const f = fig(id)
    if (Math.abs(pos % 4) < 1e-6) click(t, true)
    else if (Math.abs(pos % 1) < 1e-6) click(t, false)
    if (!f.rest) hit!.triggerAttackRelease('C3', Math.min(0.2, f.beats * beat * 0.8), t)
    t += f.beats * beat
    pos += f.beats
  }
  return t - t0
}

// ---------- blues ----------

function dom7(rootPc: number, octaveBase = 48): string[] {
  const root = octaveBase + rootPc
  return [root, root + 4, root + 7, root + 10].map((m) => Tone.Frequency(m, 'midi').toNote())
}

function degreePc(keyPc: number, d: BluesDegree) {
  return (keyPc + (d === 'I' ? 0 : d === 'IV' ? 5 : 7)) % 12
}

let activeParts: Tone.Part[] = []

/**
 * Toca um blues shuffle de 12 compassos. `loop` repete até `stopAll()`.
 * Sem loop, toca 4 cliques de contagem e uma volta.
 */
export async function playBlues(key: string, quickChange: boolean, bpm: number, loop = false, onBar?: (bar: number) => void) {
  await ensureAudio()
  stopAll()
  const keyPc = pcOf(parseNote(key)!)
  const form = twelveBar(quickChange)
  const t = Tone.getTransport()
  t.bpm.value = bpm
  t.swing = 0
  const events: { time: string; kind: string; bar: number; beat: number; sub: number }[] = []
  const offset = loop ? 0 : 1 // compasso de contagem
  if (!loop) for (let b = 0; b < 4; b++) events.push({ time: `0:${b}:0`, kind: 'count', bar: -1, beat: b, sub: 0 })
  form.forEach((_, bar) => {
    for (let beat = 0; beat < 4; beat++) {
      events.push({ time: `${bar + offset}:${beat}:0`, kind: 'on', bar, beat, sub: 0 })
      // colcheia de shuffle: terceira tercina do tempo
      events.push({ time: `${bar + offset}:${beat}:2.6667`, kind: 'off', bar, beat, sub: 1 })
    }
  })
  const beatSec = 60 / bpm
  const part = new Tone.Part((time, ev) => {
    if (ev.kind === 'count') return click(time, ev.beat === 0)
    const pc = degreePc(keyPc, form[ev.bar])
    const root = 36 + pc
    // baixo boogie: 1 1 5 5 6 6 b7 b7 (tônica, quinta, sexta, sétima)
    const walk = [0, 0, 7, 7, 9, 9, 10, 10]
    const idx = ev.beat * 2 + ev.sub
    bass!.triggerAttackRelease(Tone.Frequency(root + walk[idx], 'midi').toFrequency(), ev.sub ? beatSec / 3 : (beatSec * 2) / 3, time)
    if (ev.sub === 0) {
      if (ev.beat === 0 && onBar) Tone.getDraw().schedule(() => onBar(ev.bar + 1), time)
      if (ev.beat % 2 === 0) kick!.triggerAttackRelease('C1', '8n', time)
      else snare!.triggerAttackRelease('8n', time)
      if (ev.beat % 2 === 1) chords!.triggerAttackRelease(dom7(pc), beatSec * 0.5, time)
    }
    hat!.triggerAttackRelease('C4', '32n', time, ev.sub ? 0.5 : 0.8)
  }, events)
  if (loop) {
    part.loop = true
    part.loopEnd = `${form.length}:0:0`
  }
  activeParts.push(part)
  part.start(0)
  t.start('+0.1')
  return (form.length + offset) * 4 * beatSec
}

// ---------- notas e bends ----------

export async function playNote(midi: number, dur = 1) {
  await ensureAudio()
  lead!.triggerAttackRelease(midiToFreq(midi), dur)
}

export async function playBend(fromMidi: number, toMidi: number) {
  await ensureAudio()
  const now = Tone.now() + 0.05
  lead!.triggerAttack(midiToFreq(fromMidi), now)
  lead!.frequency.setValueAtTime(midiToFreq(fromMidi), now + 0.4)
  lead!.frequency.linearRampToValueAtTime(midiToFreq(toMidi), now + 0.7)
  lead!.triggerRelease(now + 1.5)
}

// ---------- intervalos, acordes e progressões ----------

export async function playInterval(fromMidi: number, toMidi: number) {
  await ensureAudio()
  const now = Tone.now() + 0.05
  chords!.triggerAttackRelease(Tone.Frequency(fromMidi, 'midi').toNote(), 0.8, now)
  chords!.triggerAttackRelease(Tone.Frequency(toMidi, 'midi').toNote(), 0.8, now + 0.9)
  return 1.8
}

export async function playChord(midis: number[], dur = 1.6) {
  await ensureAudio()
  chords!.triggerAttackRelease(midis.map((m) => Tone.Frequency(m, 'midi').toNote()), dur, Tone.now() + 0.05)
  return dur
}

/** Toca cada acorde por 1 compasso (4 tempos). `loop` repete até `stopAll()`. */
export async function playProgression(names: string[], bpm: number, loop = false, onBar?: (bar: number) => void) {
  await ensureAudio()
  stopAll()
  const t = Tone.getTransport()
  t.bpm.value = bpm
  const events = names.flatMap((name, bar) =>
    [0, 1, 2, 3].map((beat) => ({ time: `${bar}:${beat}:0`, bar, beat, notes: chordMidis(name, 48) })),
  )
  const beatSec = 60 / bpm
  const part = new Tone.Part((time, ev) => {
    if (ev.beat === 0) {
      bass!.triggerAttackRelease(Tone.Frequency(ev.notes[0] - 12, 'midi').toFrequency(), beatSec * 3.5, time)
      if (onBar) Tone.getDraw().schedule(() => onBar(ev.bar + 1), time)
    }
    chords!.triggerAttackRelease(ev.notes.map((m) => Tone.Frequency(m, 'midi').toNote()), beatSec * 0.8, time)
    click(time, ev.beat === 0)
  }, events)
  if (loop) {
    part.loop = true
    part.loopEnd = `${names.length}:0:0`
  }
  activeParts.push(part)
  part.start(0)
  t.start('+0.1')
  return names.length * 4 * beatSec
}

/** Bordão (tônica + quinta) e a escala do modo subindo e descendo. */
export async function playMode(rootMidi: number, steps: number[]) {
  await ensureAudio()
  const now = Tone.now() + 0.05
  const drone = [rootMidi - 12, rootMidi - 5].map((m) => Tone.Frequency(m, 'midi').toNote())
  const melody = [...steps, 12, ...[...steps].reverse()].map((s) => rootMidi + s)
  const step = 0.32
  chords!.triggerAttackRelease(drone, melody.length * step + 0.5, now)
  melody.forEach((m, i) => lead!.triggerAttackRelease(midiToFreq(m), step * 0.9, now + i * step))
  return melody.length * step + 0.6
}

/** Toca o acorde e depois uma nota isolada. */
export async function playChordThenNote(midis: number[], note: number) {
  await ensureAudio()
  const now = Tone.now() + 0.05
  chords!.triggerAttackRelease(midis.map((m) => Tone.Frequency(m, 'midi').toNote()), 1.4, now)
  lead!.triggerAttackRelease(midiToFreq(note), 1, now + 1.6)
  return 2.8
}
