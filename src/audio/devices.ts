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

export function setInputId(id: string) {
  localStorage.setItem(IN_KEY, id)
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
