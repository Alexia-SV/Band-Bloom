import { Heart } from 'lucide-react'
import { Fragment } from 'react'

/** Corazoncito de línea relleno, del color del texto que lo rodea (en lugar del emoji ♥). */
export function HeartMark() {
  return (
    <Heart aria-hidden="true" className="inline-block size-[0.8em] -translate-y-[0.05em] fill-current align-baseline" strokeWidth={2} />
  )
}

/** Muestra un texto cambiando cada "♥" por el corazoncito de línea. */
export function HeartText({ text }: { text: string }) {
  const parts = text.split('♥')
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && <HeartMark />}
          {part}
        </Fragment>
      ))}
    </>
  )
}
