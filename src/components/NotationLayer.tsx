import { useEffect, useState } from 'react'
import { getTheme, setTheme, type Theme } from './theme'
import { getNotation, onNotationChange, setNotation, toSyllabic, type Notation } from '../theory/notation'

// A notação silábica é aplicada sobre o texto já renderizado: o conteúdo,
// as provas e a correção continuam em letras, e só a exibição muda.
// Tablaturas (<pre>), campos de texto e trechos com data-raw ficam como estão.
const SKIP = 'pre:not([data-notes]), textarea, input, script, style, [data-raw]'
const original = new WeakMap<Text, string>()

function convertNode(n: Text) {
  const parent = n.parentElement
  if (!parent || parent.closest(SKIP)) return
  const cur = n.nodeValue ?? ''
  const conv = toSyllabic(cur)
  if (conv !== cur) {
    original.set(n, cur)
    n.nodeValue = conv
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return convertNode(root as Text)
  const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = it.nextNode(); n; n = it.nextNode()) convertNode(n as Text)
}

function restoreAll(root: Node) {
  const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = it.nextNode(); n; n = it.nextNode()) {
    const o = original.get(n as Text)
    if (o !== undefined && (n as Text).nodeValue === toSyllabic(o)) (n as Text).nodeValue = o
  }
}

export function useNotation(): Notation {
  const [n, setN] = useState(getNotation())
  useEffect(() => {
    const off = onNotationChange(() => setN(getNotation()))
    return () => {
      off()
    }
  }, [])
  return n
}

/** Liga a conversão para a notação silábica no documento inteiro. */
export function NotationLayer() {
  const n = useNotation()
  useEffect(() => {
    document.documentElement.lang = 'pt-BR'
    if (n !== 'silabica') {
      restoreAll(document.body)
      return
    }
    walk(document.body)
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'characterData') convertNode(m.target as Text)
        else m.addedNodes.forEach((a) => walk(a))
      }
    })
    obs.observe(document.body, { subtree: true, childList: true, characterData: true })
    return () => obs.disconnect()
  }, [n])
  return null
}

export function NotationToggle() {
  const n = useNotation()
  const [theme, setT] = useState<Theme>(getTheme())
  return (
    <div className="top-settings" data-raw>
      <select value={n} onChange={(e) => setNotation(e.target.value as Notation)} aria-label="Notação das notas" title="Notação dos nomes das notas">
        <option value="alfabetica">C D E (alfabética)</option>
        <option value="silabica">Dó Ré Mi (silábica)</option>
      </select>
      <select
        value={theme}
        onChange={(e) => {
          const t = e.target.value as Theme
          setT(t)
          setTheme(t)
        }}
        aria-label="Tema"
        title="Tema"
      >
        <option value="sistema">Tema do sistema</option>
        <option value="escuro">Tema escuro</option>
        <option value="claro">Tema claro</option>
      </select>
    </div>
  )
}
