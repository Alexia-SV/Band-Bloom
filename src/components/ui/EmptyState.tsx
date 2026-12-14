import type { ReactNode } from 'react'
import type { EmojiName } from '../../data/emoji'
import type { Tone } from '../../types'
import { IconBubble } from './IconBubble'

interface EmptyStateProps {
  emoji: EmojiName
  tone?: Tone
  title: string
  children?: ReactNode
}

export function EmptyState({ emoji, tone = 'lavender', title, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-card border-[1.5px] border-dashed border-ink-200 px-6 py-8 text-center">
      <IconBubble emoji={emoji} tone={tone} size="lg" />
      <p className="mt-4 font-serif text-lg font-semibold text-bloom-800">{title}</p>
      {children && <div className="mt-1 max-w-xs text-sm text-ink-500">{children}</div>}
    </div>
  )
}
