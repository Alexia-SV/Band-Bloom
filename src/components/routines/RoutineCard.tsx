import { ChevronRight, CircleCheck, Timer } from 'lucide-react'
import { routeHref } from '../../lib/router'
import { cn, gearTone } from '../../lib/tones'
import type { Routine } from '../../types'
import { FavoriteButton } from '../ui/FavoriteButton'
import { RoutineBadge } from './RoutineBadge'

interface RoutineCardProps {
  routine: Routine
  /** Texto pequeño arriba del título, por ejemplo "Lunes" u "Opcional". */
  eyebrow?: string
  /** Muestra "Hecha esta semana". */
  doneThisWeek?: boolean
}

/**
 * Tarjeta de rutina: caja con contorno vino, la letra de la rutina y lo que necesitas.
 * Toda la tarjeta es clicable (el enlace del título se extiende con ::after),
 * pero el botón de favorita queda por encima para no anidar elementos interactivos.
 */
export function RoutineCard({ routine, eyebrow, doneThisWeek = false }: RoutineCardProps) {
  return (
    <article className="box p-4 transition hover:bg-ink-100/50 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-[#b0475a]">
      <div className="flex items-start gap-3 pr-12">
        <RoutineBadge routine={routine} />
        <div className="min-w-0 flex-1">
          {(eyebrow || doneThisWeek) && (
            <p className="flex flex-wrap items-center gap-2">
              {eyebrow && <span className="cap text-bloom-600">{eyebrow}</span>}
              {doneThisWeek && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2 py-0.5 text-xs font-extrabold text-sage-700">
                  <CircleCheck size={13} aria-hidden="true" /> Hecha esta semana
                </span>
              )}
            </p>
          )}
          <h3 className="mt-0.5 font-serif text-xl font-semibold leading-snug text-bloom-800">
            <a
              href={routeHref({ name: 'routine', id: routine.id })}
              className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
            >
              {routine.name}
            </a>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink-500">
            <Timer size={15} aria-hidden="true" />
            {routine.durationLabel} · {routine.items.length} ejercicios
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm text-ink-700">{routine.muscleGroups.join(' · ')}</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {routine.equipment.map((item) => (
          <li key={item} className={cn('rounded-full px-2.5 py-1 text-xs font-extrabold', gearTone(item))}>
            {item}
          </li>
        ))}
      </ul>

      <p className="mt-3 flex items-center gap-1 text-sm font-extrabold text-bloom-600" aria-hidden="true">
        Ver rutina <ChevronRight size={16} />
      </p>

      <FavoriteButton routineId={routine.id} className="absolute right-3 top-3 z-10" />
    </article>
  )
}
