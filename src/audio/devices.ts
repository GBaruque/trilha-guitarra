// Escolha da entrada (interface, cabo virtual, microfone) e da saída de áudio.
import { useCallback, useEffect, useState } from 'react'

const IN_KEY = 'audio.input'
const OUT_KEY = 'audio.output'

export const getInputId = () => localStorage.getItem(IN_KEY) || ''
export const getOutputId = () => localStorage.getItem(OUT_KEY) || ''

type Listener = () => void
const listeners = new Set<Listener>()
export const onDeviceChange = (l: Listener) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

const inputListeners = new Set<Listener>()
/** Só quando a entrada escolhida muda (o stream precisa ser reaberto). */
export const onInputChange = (l: Listener) => {
  inputListeners.add(l)
  return () => inputListeners.delete(l)
}

export function setInputId(id: string) {
  localStorage.setItem(IN_KEY, id)
  inputListeners.forEach((l) => l())
  listeners.forEach((l) => l())
}

export function setOutputId(id: string) {
  localStorage.setItem(OUT_KEY, id)
  listeners.forEach((l) => l())
}

/** Saída escolhida aplicada a um AudioContext (Chrome e Edge 110+). */
export async function applySink(ctx: BaseAudioContext): Promise<boolean> {
  const c = ctx as AudioContext & { setSinkId?: (id: string) => Promise<void> }
  if (!c.setSinkId) return false
  try {
    await c.setSinkId(getOutputId())
    return true
  } catch {
    return false
  }
}

export const canChooseOutput = () => typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype

export function useAudioDevices() {
  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([])
  const [outputs, setOutputs] = useState<MediaDeviceInfo[]>([])
  const [input, setInput] = useState(getInputId())
  const [output, setOutput] = useState(getOutputId())

  const refresh = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    const all = await navigator.mediaDevices.enumerateDevices()
    setInputs(all.filter((d) => d.kind === 'audioinput'))
    setOutputs(all.filter((d) => d.kind === 'audiooutput'))
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh()
    navigator.mediaDevices?.addEventListener?.('devicechange', refresh)
    const off = onDeviceChange(() => {
      setInput(getInputId())
      setOutput(getOutputId())
    })
    return () => {
      navigator.mediaDevices?.removeEventListener?.('devicechange', refresh)
      off()
    }
  }, [refresh])

  return { inputs, outputs, input, output, refresh }
}

// ---------- ganho extra e retorno da entrada ----------

const GAIN_KEY = 'audio.gainDb'
const MON_KEY = 'audio.monitor'
export const MAX_GAIN_DB = 30

export const getGainDb = () => Math.max(0, Math.min(MAX_GAIN_DB, Number(localStorage.getItem(GAIN_KEY)) || 0))
export const gainFactor = () => 10 ** (getGainDb() / 20)
export const getMonitor = () => localStorage.getItem(MON_KEY) === '1'

export function setGainDb(db: number) {
  localStorage.setItem(GAIN_KEY, String(db))
  listeners.forEach((l) => l())
}

export function setMonitor(on: boolean) {
  localStorage.setItem(MON_KEY, on ? '1' : '0')
  listeners.forEach((l) => l())
}

/**
 * Liga a entrada a um AudioContext passando pelo ganho extra e, se o
 * retorno estiver ligado, também à saída. Acompanha mudanças nos ajustes.
 */
export function inputChain(ctx: AudioContext, stream: MediaStream) {
  const src = ctx.createMediaStreamSource(stream)
  const gain = ctx.createGain()
  gain.gain.value = gainFactor()
  src.connect(gain)
  let monitoring = false
  const sync = () => {
    gain.gain.value = gainFactor()
    const want = getMonitor()
    if (want && !monitoring) gain.connect(ctx.destination)
    if (!want && monitoring) gain.disconnect(ctx.destination)
    monitoring = want
  }
  void applySink(ctx)
  sync()
  // Troca de entrada é tratada por quem abriu o stream; aqui só ganho, retorno e saída.
  const off = onDeviceChange(() => {
    sync()
    void applySink(ctx)
  })
  return {
    node: gain as AudioNode,
    dispose: () => {
      off()
      src.disconnect()
      gain.disconnect()
    },
  }
}
