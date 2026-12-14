import { Leaf, Timer } from 'lucide-react'
import { cn } from '../../lib/tones'
import type { Routine } from '../../types'

/** Círculo con la letra de la rutina: vino para fuerza, naranja para caminadora, olivo para movilidad. */
export function RoutineBadge({ routine, size = 'md' }: { routine: Routine; size?: 'md' | 'lg' }) {
  const color =
    routine.kind === 'mobility' ? 'bg-sage-100 text-sage-700' : routine.continuous ? 'bg-peach-500 text-ink-900' : 'bg-bloom-600 text-bloom-50'
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-serif font-semibold',
        size === 'lg' ? 'size-12 text-2xl' : 'size-10 text-xl',
        color,
      )}
    >
      {routine.letter ??
        (routine.kind === 'short' ? <Timer size={size === 'lg' ? 22 : 18} /> : <Leaf size={size === 'lg' ? 22 : 18} />)}
    </span>
  )
}
