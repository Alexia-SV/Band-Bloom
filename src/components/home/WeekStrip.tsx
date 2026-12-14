import { Check, Moon } from 'lucide-react'
import { getRoutine } from '../../data/routines'
import { parseISODate, WEEKDAY_INITIAL, WEEKDAY_NAME } from '../../lib/dates'
import type { DayStatus } from '../../lib/recommendation'
import { cn } from '../../lib/tones'
import { HeartText } from '../ui/HeartText'

function describeDay(day: DayStatus): string {
  const parts = [`${WEEKDAY_NAME[day.weekday]} ${parseISODate(day.date).getDate()}`]
  if (day.isToday) parts.push('hoy')
  if (day.special) parts.push(day.special.label.toLowerCase())
  if (day.routineId) parts.push(`${getRoutine(day.routineId).name.toLowerCase()} planeada`)
  else if (day.slot.type === 'mobility-optional') parts.push('movilidad opcional')
  else parts.push('descanso')
  if (day.strengthDone) parts.push('entrenamiento completado')
  if (day.mobilityDone) parts.push('movilidad completada')
  if (day.restMarked) parts.push('marcado como descanso')
  return parts.join(', ')
}

/** Movilidad completa y estiramiento: días ligeros, en olivo. */
const LIGHT_LABEL: Partial<Record<string, string>> = { mobility: 'Mov', 'mobility-full': 'Mov', stretch: 'Est' }

/** Nombre corto de lo que toca, debajo del círculo en computadora: "Subidas", "Empujar", "Estiramiento". */
function shortLabel(day: DayStatus): string {
  if (day.routineId === 'stretch') return 'Estiramiento'
  if (day.routineId && LIGHT_LABEL[day.routineId]) return 'Movilidad'
  if (day.routineId) {
    const name = getRoutine(day.routineId).name
    const after = name.includes(':') ? name.slice(name.indexOf(':') + 1).trim() : name
    return after.charAt(0).toUpperCase() + after.slice(1)
  }
  return day.slot.type === 'mobility-optional' ? 'Libre' : 'Descanso'
}

function DayMarker({ day }: { day: DayStatus }) {
  const base = 'flex size-[30px] items-center justify-center rounded-full text-xs font-extrabold lg:size-10 lg:text-[13px]'
  if (day.strengthDone || day.mobilityDone) {
    return (
      <span className={cn(base, day.strengthDone ? 'bg-bloom-600 text-bloom-50' : 'bg-sage-600 text-sage-50')}>
        <Check size={15} strokeWidth={3} />
      </span>
    )
  }
  if (day.restMarked) {
    return (
      <span className={cn(base, 'bg-ink-100 text-bloom-600')}>
        <Moon size={14} />
      </span>
    )
  }
  const light = day.routineId ? LIGHT_LABEL[day.routineId] : undefined
  const letter = day.routineId && !light ? getRoutine(day.routineId).letter : undefined
  const trip = day.special !== null
  if (day.isToday) {
    return <span className={cn(base, 'bg-peach-500 text-ink-900', light && 'text-[9.5px]')}>{light ?? letter ?? '·'}</span>
  }
  if (light) {
    return (
      <span className={cn(base, 'border-[1.5px] bg-sage-100 text-[9.5px] text-sage-700', trip ? 'border-dashed border-sage-600' : 'border-sage-100')}>
        {light}
      </span>
    )
  }
  if (letter) {
    return (
      <span className={cn(base, trip ? 'border-[1.5px] border-dashed border-peach-500 bg-white text-peach-700' : 'bg-ink-100 text-bloom-600')}>
        {letter}
      </span>
    )
  }
  return <span className={cn(base, 'text-ink-300')}>·</span>
}

function encouragement(done: number, goal: number): string {
  if (done === 0) return 'Tu semana empieza cuando tú decidas.'
  if (done >= goal) return '¡Meta de la semana cumplida! ♥'
  return 'Vas muy bien, sin prisa.'
}

/** Esta semana: un círculo por día con la rutina que toca y lo que ya hiciste. */
export function WeekStrip({ week, done, goal }: { week: DayStatus[]; done: number; goal: number }) {
  const hasTrip = week.some((day) => day.special?.label.startsWith('Viaje'))
  return (
    <section className="box px-3.5 pb-3 pt-3.5 lg:px-5 lg:pb-3.5 lg:pt-4" aria-labelledby="week-title">
      <div className="mb-3 flex items-center gap-2">
        <h2 id="week-title" className="font-serif text-[19px] font-semibold text-bloom-800 lg:text-[21px]">
          Esta semana
        </h2>
        <span className="ml-auto rounded-full bg-blush px-2.5 py-0.5 text-xs font-extrabold text-bloom-600 tabular-nums">
          {done} de {goal}
        </span>
      </div>
      <ol aria-label="Tu semana" className="grid grid-cols-7 gap-1.5 lg:gap-2">
        {week.map((day) => (
          <li
            key={day.date}
            aria-label={describeDay(day)}
            aria-current={day.isToday ? 'date' : undefined}
            className={cn(
              'grid content-start justify-items-center gap-1 text-center lg:gap-[5px] lg:rounded-[14px] lg:px-1 lg:pb-2.5 lg:pt-2',
              day.isToday && 'lg:bg-bloom-50',
            )}
          >
            <span aria-hidden="true" className="text-[10.5px] font-extrabold tracking-[0.1em] text-ink-500">
              {WEEKDAY_INITIAL[day.weekday]}
            </span>
            <span aria-hidden="true" className="font-serif text-[15px] font-semibold text-bloom-800 tabular-nums lg:text-[17px]">
              {parseISODate(day.date).getDate()}
            </span>
            <span aria-hidden="true">
              <DayMarker day={day} />
            </span>
            <span aria-hidden="true" className="hidden text-xs font-bold leading-tight text-ink-700 lg:line-clamp-2">
              {shortLabel(day)}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-dashed border-ink-200 pt-2.5 text-xs font-bold text-ink-500">
        <span className="inline-flex items-center gap-1.5">
          <i className="size-2.5 rounded-full bg-peach-500" aria-hidden="true" />
          Hoy
        </span>
        {hasTrip && (
          <span className="inline-flex items-center gap-1.5">
            <i className="size-2.5 rounded-full border-[1.5px] border-dashed border-peach-700" aria-hidden="true" />
            Viaje
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <i className="size-2.5 rounded-full border-[1.5px] border-sage-600 bg-sage-100" aria-hidden="true" />
          Movilidad
        </span>
        <span className="ml-auto font-semibold"><HeartText text={encouragement(done, goal)} /></span>
      </div>
    </section>
  )
}
