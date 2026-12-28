// Tema claro ou escuro. "sistema" segue a preferência do sistema operacional.
export type Theme = 'sistema' | 'escuro' | 'claro'

const KEY = 'theme'
const media = () => window.matchMedia?.('(prefers-color-scheme: light)')

export const getTheme = (): Theme => {
  const v = localStorage.getItem(KEY)
  return v === 'escuro' || v === 'claro' ? v : 'sistema'
}

export function applyTheme(t: Theme = getTheme()) {
  const light = t === 'claro' || (t === 'sistema' && !!media()?.matches)
  document.documentElement.dataset.theme = light ? 'light' : 'dark'
}

export function setTheme(t: Theme) {
  localStorage.setItem(KEY, t)
  applyTheme(t)
}

/** Aplica antes do primeiro render e acompanha a mudança do sistema. */
export function initTheme() {
  applyTheme()
  media()?.addEventListener?.('change', () => getTheme() === 'sistema' && applyTheme())
}
