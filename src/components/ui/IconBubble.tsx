import type { LucideIcon } from 'lucide-react'
import { cn, TONE_STYLES } from '../../lib/tones'
import type { Tone } from '../../types'

interface IconBubbleProps {
  icon: LucideIcon
  tone: Tone
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = {
  sm: { box: 'size-9', icon: 18 },
  md: { box: 'size-12', icon: 22 },
  lg: { box: 'size-16', icon: 28 },
}

/** Ícono de línea decorativo dentro de un círculo suave, en el color de su tono. */
export function IconBubble({ icon: Icon, tone, size = 'md', className }: IconBubbleProps) {
  const dims = SIZES[size]
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full', dims.box, TONE_STYLES[tone].bubble, className)}
    >
      <Icon size={dims.icon} strokeWidth={2} className={TONE_STYLES[tone].icon} />
    </span>
  )
}
