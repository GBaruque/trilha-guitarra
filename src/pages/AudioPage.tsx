import { useState } from 'react'
import { Link } from 'react-router-dom'
import { canChooseOutput, getGainDb, getMonitor, MAX_GAIN_DB, setGainDb, setInputId, setMonitor, setOutputId, useAudioDevices } from '../audio/devices'
import { playNote } from '../audio/engine'
import { usePitch } from '../audio/mic'

/** Barra de nível da entrada, em dB. */
export function LevelMeter({ level, active }: { level: number; active: boolean }) {
  const db = level > 0 ? 20 * Math.log10(level) : -100
  const pct = Math.max(0, Math.min(100, ((db + 60) / 60) * 100))
  const state = !active ? 'desligado' : db < -55 ? 'sem sinal' : db < -42 ? 'sinal fraco' : db > -3 ? 'muito alto' : 'bom'
  return (
    <div className="level">
      <div className="level-bar"><div className={`level-fill ${state === 'bom' ? 'ok' : ''}`} style={{ width: `${pct}%` }} /></div>
      <span className="muted">Entrada: {active ? `${Math.round(db)} dB, ${state}` : state}</span>
    </div>
  )
}

export default function AudioPage() {
  const dev = useAudioDevices()
  const [note, setNote] = useState<string | null>(null)
  const [gainDb, setGain] = useState(getGainDb())
  const [monitor, setMon] = useState(getMonitor())
  const mic = usePitch((r) => setNote(r ? `${r.freq.toFixed(1)} Hz` : null))

  const start = async () => {
    await mic.start()
    dev.refresh() // os nomes dos dispositivos só aparecem depois da permissão
  }

  return (
    <section>
      <h1>Áudio</h1>
      <p>Escolha por onde o app ouve a guitarra e por onde ele toca o metrônomo e os acompanhamentos. A escolha fica salva neste navegador.</p>

      <h2>Entrada</h2>
      <p>
        <select value={dev.input} onChange={(e) => setInputId(e.target.value)}>
          <option value="">Padrão do sistema</option>
          {dev.inputs.filter((d) => d.deviceId && d.deviceId !== 'default').map((d, i) => (
            <option key={d.deviceId} value={d.deviceId}>{d.label || `Entrada ${i + 1}`}</option>
          ))}
        </select>{' '}
        {mic.listening ? <button onClick={mic.stop}>Parar</button> : <button className="primary" onClick={start}>Testar entrada</button>}
      </p>
      {mic.error && <p className="fail">{mic.error}</p>}
      <LevelMeter level={mic.level} active={mic.listening} />
      <p>
        <label>
          Ganho extra: +{gainDb} dB{' '}
          <input type="range" min={0} max={MAX_GAIN_DB} step={1} value={gainDb} onChange={(e) => { setGain(+e.target.value); setGainDb(+e.target.value) }} />
        </label>
      </p>
      <p>
        <label>
          <input type="checkbox" checked={monitor} onChange={(e) => { setMon(e.target.checked); setMonitor(e.target.checked) }} /> Ouvir a entrada (retorno pelo navegador, com atraso)
        </label>
      </p>
      <p className="muted">Prefira subir o ganho na interface: o ganho extra aumenta também o ruído. Ele vale para o afinador, as provas práticas e as gravações. Se a interface tem botão de monitoramento direto, use ele em vez do retorno pelo navegador, porque não tem atraso. Use fone para o retorno não microfonar.</p>
      <p className="muted">Nota detectada: {mic.listening ? note ?? '–' : '–'}</p>
      <p className="muted">Toque uma corda solta. O nível deve ficar em "bom" e a frequência aparecer. Se a lista só mostra "Entrada 1, 2…", clique em Testar entrada uma vez e permita o microfone.</p>

      <h2>Saída</h2>
      {canChooseOutput() ? (
        <p>
          <select value={dev.output} onChange={(e) => setOutputId(e.target.value)}>
            <option value="">Padrão do sistema</option>
            {dev.outputs.filter((d) => d.deviceId && d.deviceId !== 'default').map((d, i) => (
              <option key={d.deviceId} value={d.deviceId}>{d.label || `Saída ${i + 1}`}</option>
            ))}
          </select>{' '}
          <button onClick={() => playNote(69, 0.8)}>Testar som</button>
        </p>
      ) : (
        <p className="muted">Este navegador não deixa escolher a saída. No Chrome ou no Edge dá.</p>
      )}

      <h2>Usando ASIO4ALL e simulador de amp</h2>
      <p>O ASIO4ALL prende a placa de áudio em modo exclusivo. Com ele ativo, o navegador não ouve a guitarra nem consegue tocar som. O app não tem como contornar isso, mas estas configurações resolvem:</p>
      <ol>
        <li><strong>Driver ASIO do fabricante da interface</strong> (Focusrite, Behringer, M-Audio, Steinberg e outros) em vez do ASIO4ALL. Ele normalmente deixa o Windows usar a placa ao mesmo tempo.</li>
        <li><strong>FlexASIO</strong> em vez do ASIO4ALL. Ele funciona em modo compartilhado, com um pouco mais de latência.</li>
        <li><strong>Fechar o simulador</strong> durante o afinador e as provas práticas. A detecção de notas funciona melhor com o som limpo.</li>
        <li><strong>Cabo virtual</strong> (VB-Cable ou Voicemeeter). Mande a saída do simulador para o cabo e escolha o cabo como Entrada acima. Com o Voicemeeter você também ouve o navegador e o simulador juntos no fone.</li>
      </ol>
      <p className="muted">Guitarra ligada direto na interface entra na entrada de instrumento (Hi-Z). Se o nível ficar fraco, aumente o ganho da interface. <Link to="/ferramentas/afinador">Abrir afinador</Link></p>
    </section>
  )
}
