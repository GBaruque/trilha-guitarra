export default function Tab({ title, text }: { title?: string; text: string }) {
  return (
    <figure className="tab">
      {title && <figcaption>{title}</figcaption>}
      <pre>{text}</pre>
    </figure>
  )
}
