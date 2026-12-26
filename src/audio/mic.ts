// Microfone: detecção de altura (pitchy) e gravação de tomadas.
import { PitchDetector } from 'pitchy'
import { useCallback, useEffect, useRef, useState } from 'react'
import { freqToMidi } from '../theory/notes'

export interface PitchReading {
  freq: number
  midi: number
  clarity: number
  rms: number
  at: number
}

const MIN_CLARITY = 0.9
const MIN_RMS = 0.01

let sharedStream: Promise<MediaStream> | null = null

export function getMicStream(): Promise<MediaStream> {
  if (!sharedStream) {
    sharedStream = navigator.mediaDevices
      .getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .catch((e) => {
        sharedStream = null
        throw e
      })
  }
  return sharedStream
}

/**
 * Escuta o microfone e chama `onReading` a cada quadro com uma altura
 * confiável (ou null quando há silêncio/ruído).
 */
export function usePitch(onReading: (r: PitchReading | null) => void) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cb = useRef(onReading)
  cb.current = onReading
  const stopRef = useRef<() => void>(() => {})

  const start = useCallback(async () => {
    try {
      const stream = await getMicStream()
      const ctx = new AudioContext()
      const src = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 4096
      src.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      const detector = PitchDetector.forFloat32Array(analyser.fftSize)
      detector.minVolumeAbsolute = MIN_RMS
      let raf = 0
      const loop = () => {
        analyser.getFloatTimeDomainData(buf)
        let sum = 0
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
        const rms = Math.sqrt(sum / buf.length)
        const [freq, clarity] = detector.findPitch(buf, ctx.sampleRate)
        const ok = rms >= MIN_RMS && clarity >= MIN_CLARITY && freq > 70 && freq < 1400
        cb.current(ok ? { freq, midi: freqToMidi(freq), clarity, rms, at: performance.now() } : null)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
      stopRef.current = () => {
        cancelAnimationFrame(raf)
        src.disconnect()
        ctx.close()
        setListening(false)
      }
      setError(null)
      setListening(true)
    } catch {
      setError('Não consegui acessar o microfone. Libere o acesso no navegador e tente de novo.')
    }
  }, [])

  const stop = useCallback(() => stopRef.current(), [])
  useEffect(() => () => stopRef.current(), [])
  return { start, stop, listening, error }
}

/** Grava uma tomada do microfone. */
export function useRecorder() {
  const [recording, setRecording] = useState(false)
  const [blob, setBlob] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const rec = useRef<MediaRecorder | null>(null)

  const start = useCallback(async () => {
    try {
      const stream = await getMicStream()
      const r = new MediaRecorder(stream)
      const chunks: Blob[] = []
      r.ondataavailable = (e) => chunks.push(e.data)
      r.onstop = () => {
        setBlob(new Blob(chunks, { type: r.mimeType }))
        setRecording(false)
      }
      rec.current = r
      setBlob(null)
      r.start()
      setRecording(true)
      setError(null)
    } catch {
      setError('Não consegui acessar o microfone. Libere o acesso no navegador e tente de novo.')
    }
  }, [])

  const stop = useCallback(() => rec.current?.state === 'recording' && rec.current.stop(), [])
  return { start, stop, recording, blob, setBlob, error }
}
