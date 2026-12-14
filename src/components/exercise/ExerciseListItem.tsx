import { ChevronRight } from 'lucide-react'
import { getExercise } from '../../data/exercises'
import { cn, TONE_STYLES } from '../../lib/tones'
import type { Tone } from '../../types'
import { ExerciseFigure } from './ExerciseFigure'

type ExerciseListItemProps = {
  href: string
  exerciseId: string
  tone: Tone
  /** Nota en letra a mano debajo del nombre (por ejemplo "Baja en 3 s"). */
  cue?: string
  detail?: string
} & ({ number: number; sets?: never; target?: never; detail: string } | { sets: number; target: string; number?: never })

/**
 * Fila de ejercicio. Con `sets` muestra "3×" grande a la izquierda (lista de la rutina);
 * con `number`, una fila compacta numerada (calentamiento).
 */
export function ExerciseListItem(props: ExerciseListItemProps) {
  const { href, exerciseId, tone, cue, detail } = props
  const name = getExercise(exerciseId)?.name ?? exerciseId

  if (props.sets === undefined) {
    return (
      <a href={href} className="flex items-center gap-3 rounded-2xl bg-white/80 p-2 pr-3 transition hover:bg-white">
        <span className="block size-14 shrink-0 overflow-hidden rounded-xl bg-white">
          <ExerciseFigure exerciseId={exerciseId} frame={1} ghost className="size-full" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold leading-snug">{name}</span>
          <span className="block text-sm text-ink-500">{detail}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-ink-500" aria-hidden="true" />
      </a>
    )
  }

  return (
    <a href={href} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-ink-100">
      <span className="grid w-[52px] shrink-0 justify-items-center leading-none">
        <b className="font-serif text-[26px] font-semibold text-bloom-600">{props.sets}×</b>
        <span className="mt-1 text-[11.5px] font-extrabold text-ink-500">{props.target}</span>
      </span>
      <span className={cn('block size-14 shrink-0 overflow-hidden rounded-xl', TONE_STYLES[tone].card)}>
        <ExerciseFigure exerciseId={exerciseId} frame={1} ghost className="size-full" />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="text-[15px] font-extrabold leading-snug">{name}</span>
        {detail && <span className="text-[12.5px] font-bold text-ink-500">{detail}</span>}
        {cue && <span className="font-hand text-[19px] leading-none text-bloom-600">{cue.toLowerCase()}</span>}
      </span>
      <ChevronRight size={18} className="shrink-0 text-ink-500" aria-hidden="true" />
    </a>
  )
}
