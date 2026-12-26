// Microfone: detecção de altura (pitchy) e gravação de tomadas.
import { PitchDetector } from 'pitchy'
import { useCallback, useEffect, useRef, useState } from 'react'
import { freqToMidi } from '../theory/notes'
import { getInputId, inputChain, onInputChange } from './devices'

export interface PitchReading {
  freq: number
  midi: number
  clarity: number
  rms: number
  at: number
}

const MIN_CLARITY = 0.9
// Guitarra ligada direto na interface chega bem mais baixa que um microfone.
const MIN_RMS = 0.003

let sharedStream: Promise<MediaStream> | null = null

// Trocar a entrada solta o stream antigo; o próximo pedido abre a nova.
onInputChange(() => {
  const old = sharedStream
  sharedStream = null
  old?.then((s) => s.getTracks().forEach((t) => t.stop())).catch(() => {})
})

export const MIC_ERROR =
  'Não consegui acessar a entrada de áudio. Libere o microfone no navegador. Se você usa ASIO4ALL ou outro driver exclusivo, feche o simulador ou veja a página Áudio.'

export function getMicStream(): Promise<MediaStream> {
  if (!sharedStream) {
    const id = getInputId()
    sharedStream = navigator.mediaDevices
      .getUserMedia({
        audio: {
          ...(id ? { deviceId: { exact: id } } : {}),
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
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
  const [level, setLevel] = useState(0)
  const cb = useRef(onReading)
  cb.current = onReading
  const stopRef = useRef<() => void>(() => {})

  const start = useCallback(async () => {
    try {
      const stream = await getMicStream()
      const ctx = new AudioContext()
      await ctx.resume()
      const chain = inputChain(ctx, stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 4096
      chain.node.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      const detector = PitchDetector.forFloat32Array(analyser.fftSize)
      detector.minVolumeAbsolute = MIN_RMS
      let raf = 0
      let lastLevel = 0
      let peak = 0
      const loop = () => {
        analyser.getFloatTimeDomainData(buf)
        let sum = 0
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
        const rms = Math.sqrt(sum / buf.length)
        peak = Math.max(peak * 0.9, rms)
        const t = performance.now()
        if (t - lastLevel > 100) {
          lastLevel = t
          setLevel(peak)
        }
        const [freq, clarity] = detector.findPitch(buf, ctx.sampleRate)
        const ok = rms >= MIN_RMS && clarity >= MIN_CLARITY && freq > 70 && freq < 1400
        cb.current(ok ? { freq, midi: freqToMidi(freq), clarity, rms, at: performance.now() } : null)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
      stopRef.current = () => {
        cancelAnimationFrame(raf)
        chain.dispose()
        ctx.close()
        setListening(false)
        setLevel(0)
      }
      setError(null)
      setListening(true)
    } catch {
      setError(MIC_ERROR)
    }
  }, [])

  const stop = useCallback(() => stopRef.current(), [])
  useEffect(() => () => stopRef.current(), [])
  return { start, stop, listening, error, level }
}

/** Grava uma tomada do microfone. */
export function useRecorder() {
  const [recording, setRecording] = useState(false)
  const [blob, setBlob] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const rec = useRef<MediaRecorder | null>(null)

  const start = useCallback(async () => {
    try {
      const raw = await getMicStream()
      // Grava já com o ganho extra da página Áudio.
      const ctx = new AudioContext()
      await ctx.resume()
      const chain = inputChain(ctx, raw)
      const dest = ctx.createMediaStreamDestination()
      chain.node.connect(dest)
      const r = new MediaRecorder(dest.stream)
      const chunks: Blob[] = []
      r.ondataavailable = (e) => chunks.push(e.data)
      r.onstop = () => {
        setBlob(new Blob(chunks, { type: r.mimeType }))
        setRecording(false)
        chain.dispose()
        ctx.close()
      }
      rec.current = r
      setBlob(null)
      r.start()
      setRecording(true)
      setError(null)
    } catch {
      setError(MIC_ERROR)
    }
  }, [])

  const stop = useCallback(() => rec.current?.state === 'recording' && rec.current.stop(), [])
  return { start, stop, recording, blob, setBlob, error }
}
