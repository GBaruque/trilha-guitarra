export default function Tab({ title, text }: { title?: string; text: string }) {
  return (
    <figure className="tab">
      {title && <figcaption>{title}</figcaption>}
      {/* tablatura de verdade fica em letras; lista de notas sem '|' segue a notação escolhida */}
      <pre data-notes={text.includes('|') ? undefined : ''}>{text}</pre>
    </figure>
  )
}
