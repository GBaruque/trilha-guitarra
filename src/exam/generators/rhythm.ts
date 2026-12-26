// Figuras rítmicas em compasso 4/4 (duração em tempos de semínima).
export interface Figure {
  id: string
  label: string
  beats: number
  rest: boolean
}

export const FIGURES: Figure[] = [
  { id: 'semibreve', label: 'semibreve', beats: 4, rest: false },
  { id: 'minima', label: 'mínima', beats: 2, rest: false },
  { id: 'seminima', label: 'semínima', beats: 1, rest: false },
  { id: 'colcheia', label: 'colcheia', beats: 0.5, rest: false },
  { id: 'semicolcheia', label: 'semicolcheia', beats: 0.25, rest: false },
  { id: 'p-minima', label: 'pausa de mínima', beats: 2, rest: true },
  { id: 'p-seminima', label: 'pausa de semínima', beats: 1, rest: true },
  { id: 'p-colcheia', label: 'pausa de colcheia', beats: 0.5, rest: true },
]

export const fig = (id: string) => FIGURES.find((f) => f.id === id)!

/** Células de 1 ou 2 tempos usadas nos ditados. */
export const DICTATION_CELLS: string[][] = [
  ['seminima'],
  ['colcheia', 'colcheia'],
  ['p-seminima'],
  ['semicolcheia', 'semicolcheia', 'semicolcheia', 'semicolcheia'],
  ['colcheia', 'semicolcheia', 'semicolcheia'],
  ['semicolcheia', 'semicolcheia', 'colcheia'],
  ['p-colcheia', 'colcheia'],
  ['minima'],
]

export const beatsOf = (ids: string[]) => ids.reduce((s, id) => s + fig(id).beats, 0)
