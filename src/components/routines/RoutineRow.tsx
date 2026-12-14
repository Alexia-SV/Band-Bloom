import { Check, ChevronRight } from 'lucide-react'
import { routeHref } from '../../lib/router'
import { cn } from '../../lib/tones'
import type { Routine } from '../../types'
import { RoutineBadge } from './RoutineBadge'

interface RoutineRowProps {
  routine: Routine
  /** Qué día o para qué es: "Lunes", "Plan B · viajes…". */
  eyebrow?: string
  selected: boolean
  doneThisWeek?: boolean
}

/** Fila compacta de la lista de rutinas en computadora; al elegirla se abre a la derecha. */
export function RoutineRow({ routine, eyebrow, selected, doneThisWeek = false }: RoutineRowProps) {
  return (
    <a
      href={routeHref({ name: 'routine', id: routine.id })}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'flex min-h-16 items-center gap-3 rounded-2xl px-3 py-2 transition',
        selected ? 'border-2 border-bloom-600 bg-blush' : 'border-[1.5px] border-ink-200 bg-white hover:border-bloom-600',
      )}
    >
      <RoutineBadge routine={routine} />
      <span className="grid min-w-0 flex-1 leading-tight">
        {eyebrow && <span className="cap truncate text-[10px]">{eyebrow}</span>}
        <span className="mt-0.5 text-[14.5px] font-extrabold text-ink-900">{routine.name}</span>
        <span className="text-[12.5px] text-ink-500">
          {routine.durationLabel}
          {doneThisWeek && (
            <span className="ml-1.5 inline-flex items-center gap-1 font-bold text-sage-700">
              <Check size={13} strokeWidth={3} aria-hidden="true" /> hecha esta semana
            </span>
          )}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-ink-500" aria-hidden="true" />
    </a>
  )
}
