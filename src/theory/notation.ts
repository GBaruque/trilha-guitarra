// Notação alfabética (C D E F G A B) e silábica (dó ré mi fá sol lá si).
// O app guarda e confere tudo em notação alfabética; a silábica é só de
// exibição, e respostas digitadas em sílabas são convertidas antes de conferir.

export type Notation = 'alfabetica' | 'silabica'

const LETTER_TO_SYL: Record<string, string> = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' }

// Sufixos de cifra que podem vir colados na nota (Am, C7, Gmaj7, F#m7(b5), Csus4, Bdim, E5…).
const SUFFIX = String.raw`(?:maj|min|sus|add|dim|aug|M|m|º|°|ø|\+|\d|\(|\/)`
const ACC = String.raw`(?:#|♯|b|♭)?`

// Nota alfabética: letra maiúscula A-G, acidente opcional, sufixo de cifra opcional
// (resto da cifra até um espaço ou pontuação). Não pode estar colada em outra letra.
const REST = String.raw`(?:maj|min|sus|add|dim|aug|M|m|º|°|ø|\+|\d|\(|\)|#|♯|b|♭)*`
const LETTER_RE = new RegExp(String.raw`(?<![\p{L}\d\u2060])([A-G])(${ACC})((?=${SUFFIX})${REST})?(?![\p{L}])`, 'gu')

/**
 * Converte as notas e cifras de um texto para a notação silábica.
 * "A" e "E" sozinhos antes de palavra minúscula são artigo/conjunção
 * ("A música", "E depois") e "Em" antes de palavra é a preposição ("Em C maior").
 */
export function toSyllabic(text: string): string {
  return text.replace(LETTER_RE, (all, letter: string, acc: string, rest: string | undefined, offset: number, whole: string) => {
    rest = rest ?? ''
    const after = whole.slice(offset + all.length)
    const sentenceStart = /(^|[.!?:]\s+|\n\s*)$/.test(whole.slice(0, offset))
    // "A música", "E depois": artigo e conjunção só aparecem maiúsculos no começo da frase
    if (sentenceStart && !acc && !rest && (letter === 'A' || letter === 'E') && /^\s+["“'(]?\p{Ll}/u.test(after)) return all
    // "Em C maior": preposição no começo da frase, antes de outra palavra ou nota
    if (sentenceStart && !acc && rest === 'm' && letter === 'E' && /^\s+[\p{L}\d]/u.test(after)) return all
    return LETTER_TO_SYL[letter] + (acc === '♯' ? '#' : acc === '♭' ? 'b' : acc) + rest
  })
}

const SYL_TO_LETTER: [RegExp, string][] = [
  ['d[oó]', 'C'],
  ['r[eé]', 'D'],
  ['mi', 'E'],
  ['f[aá]', 'F'],
  ['sol', 'G'],
  ['l[aá]', 'A'],
  ['si', 'B'],
].map(([s, l]) => [new RegExp(String.raw`(?<![\p{L}])${s}(?=(?:#|♯|b|♭)?(?:${SUFFIX}|[\s,;|/)-]|$))`, 'giu'), l])

/** Converte sílabas digitadas (dó, Ré#, lám7, Sib…) para letras (C, D#, Am7, Bb…). */
export function toLetters(text: string): string {
  let out = text
  for (const [re, l] of SYL_TO_LETTER) out = out.replace(re, l)
  return out
}

/** Marca um trecho para nunca ser convertido (ex.: quando o texto fala das próprias letras). */
export const raw = (s: string) => s.replace(/[A-G]/g, (l) => '\u2060' + l)

// ---------- preferência ----------

const KEY = 'notation'
type Listener = () => void
const listeners = new Set<Listener>()

export const getNotation = (): Notation => (localStorage.getItem(KEY) === 'silabica' ? 'silabica' : 'alfabetica')
export function setNotation(n: Notation) {
  localStorage.setItem(KEY, n)
  listeners.forEach((l) => l())
}
export const onNotationChange = (l: Listener) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
