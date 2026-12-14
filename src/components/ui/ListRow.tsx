import { ChevronRight } from 'lucide-react'
import type { EmojiName } from '../../data/emoji'
import type { Tone } from '../../types'
import { IconBubble } from './IconBubble'

interface ListRowProps {
  href: string
  emoji: EmojiName
  tone: Tone
  title: string
  subtitle?: string
}

/** Fila de menú de la pantalla "Más" (va dentro de una caja con contorno). */
export function ListRow({ href, emoji, tone, title, subtitle }: ListRowProps) {
  return (
    <a
      href={href}
      className="flex min-h-16 items-center gap-3.5 rounded-xl px-2 py-2.5 transition hover:bg-ink-100"
    >
      <IconBubble emoji={emoji} tone={tone} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold">{title}</span>
        {subtitle && <span className="block truncate text-sm text-ink-500">{subtitle}</span>}
      </span>
      <ChevronRight size={20} className="shrink-0 text-ink-500" aria-hidden="true" />
    </a>
  )
}
