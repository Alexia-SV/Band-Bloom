import { CalendarDays, Flower2, LifeBuoy, Moon, Plane, Play, Sparkles, Timer, Undo2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { getExercise } from '../../data/exercises'
import { getWarmUp } from '../../data/warmups'
import { getRoutine, routineTitle } from '../../data/routines'
import { capitalize, parseISODate, WEEKDAY_NAME, weekdayKey } from '../../lib/dates'
import type { DashboardSummary } from '../../lib/recommendation'
import { routeHref } from '../../lib/router'
import { phasesForItem } from '../../lib/timer'
import { cn } from '../../lib/tones'
import type { SpecialDay } from '../../data/specialDays'
import type { Routine, RoutineId } from '../../types'
import catFace from '../../assets/cats/gata-calica-cara.svg'
import catSleep from '../../assets/cats/gata-calica-dormida.svg'
import { LinkButton } from '../ui/Buttons'

interface TodayCardProps {
  summary: DashboardSummary
  now: Date
  onMarkRest: () => void
  onUndoRest: () => void
}

// Los botones de "Comenzar" llevan directo al entrenamiento guiado.
const MOBILITY_HREF = routeHref({ name: 'workout', routineId: 'mobility' })

function NextSessionLine({ next }: { next: DashboardSummary['nextSession'] }) {
  if (!next) return null
  const day = WEEKDAY_NAME[weekdayKey(parseISODate(next.date))]
  return (
    <p className="mt-4 flex items-center gap-2 border-t border-dashed border-ink-200 pt-3 text-sm text-ink-700">
      <CalendarDays size={16} aria-hidden="true" className="shrink-0 text-bloom-600" />
      <span>
        Próxima sesión: <strong className="font-bold">{capitalize(day)}</strong> · {routineTitle(getRoutine(next.routineId))}
      </span>
    </p>
  )
}

/** Nota del día de viaje o de fiesta: papelito pegado con cinta. */
function SpecialNote({ special }: { special: SpecialDay }) {
  const Icon = special.label.startsWith('Viaje') ? Plane : Sparkles
  return (
    <div className="note mx-1 mt-6 -rotate-1 px-4 pb-2.5 pt-4">
      <p className="flex items-center gap-1.5 font-sans text-[11px] font-extrabold uppercase tracking-[0.14em] text-bloom-600">
        <Icon size={14} aria-hidden="true" className="shrink-0" /> {special.label}
      </p>
      <p className="mt-1 text-xl">{special.note}</p>
    </div>
  )
}

/** Plan B para cuando el día se complica (cuenta igual para el reto). */
function FallbackLink({ routineId }: { routineId: RoutineId }) {
  const routine = getRoutine(routineId)
  return (
    <a
      href={routeHref({ name: 'workout', routineId })}
      className="mt-3 flex items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-ink-200 p-3 text-sm leading-snug text-ink-900 transition hover:bg-ink-100"
    >
      <LifeBuoy size={20} aria-hidden="true" className="shrink-0 text-sage-600" />
      <span>
        <strong className="font-extrabold">¿Día complicado?</strong> Haz {routine.name.toLowerCase()}: {routine.durationLabel}, sin
        equipo. También cuenta.
      </span>
    </a>
  )
}

/** Botón discreto subrayado, como "Limpiar" en Mi Semana. */
function TextButton({ onClick, icon: Icon, children }: { onClick: () => void; icon: typeof Moon; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-bold text-ink-500 underline decoration-ink-300 underline-offset-4 transition hover:bg-ink-100 hover:text-ink-900"
    >
      <Icon size={16} aria-hidden="true" />
      {children}
    </button>
  )
}

function Shell({
  eyebrow,
  title,
  cat = 'face',
  special,
  fallback,
  children,
}: {
  eyebrow: string
  title: string
  /** Gatita que se asoma: despierta o dormida (descanso). */
  cat?: 'face' | 'sleep'
  special?: SpecialDay | null
  fallback?: RoutineId
  children: ReactNode
}) {
  return (
    <section className="box mt-9 px-[18px] pb-4 pt-4 lg:mt-0 lg:px-6 lg:pb-[22px] lg:pt-5" aria-labelledby="today-title">
      {cat === 'face' ? (
        <img src={catFace} alt="" className="pointer-events-none absolute -top-[33px] right-[22px] h-11 w-[62px] lg:right-[30px]" />
      ) : (
        <img src={catSleep} alt="" className="pointer-events-none absolute -top-[38px] right-[20px] h-[59px] w-[92px]" />
      )}
      <p className="cap flex items-center gap-2">
        <span className="size-[9px] rounded-full bg-peach-500" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 id="today-title" className="mt-1.5 font-serif text-[26px] font-semibold leading-tight text-bloom-800 lg:text-[34px] lg:leading-[1.1]">
        {title}
      </h2>
      {children}
      {special && <SpecialNote special={special} />}
      {fallback && <FallbackLink routineId={fallback} />}
    </section>
  )
}

/** Tramos tranquilos (calentar, plano, enfriar, estirar) frente a los de esfuerzo. */
const EASY = /plano|tranquil|suave|recuper|enfr|calent|estir/i

/**
 * En computadora, para las rutinas de caminadora: una barrita con cómo se reparten los minutos,
 * con tramos de esfuerzo en vino y tramos tranquilos en olivo.
 */
function TimeSplit({ routine }: { routine: Routine }) {
  const parts: Array<{ seconds: number; easy: boolean }> = []
  for (const item of routine.items) {
    const exercise = getExercise(item.exerciseId)
    const phases = phasesForItem(item.target, exercise?.target ?? '')
    if (!phases) continue
    const wholeEasy = EASY.test(exercise?.name ?? '') || /warmup|cooldown|stretch/.test(item.exerciseId)
    for (let set = 0; set < item.sets; set++) {
      for (const phase of phases) parts.push({ seconds: phase.seconds, easy: wholeEasy || EASY.test(phase.label) })
    }
  }
  // Tramos seguidos del mismo tipo se juntan en uno.
  const merged = parts.reduce<typeof parts>((acc, part) => {
    const last = acc[acc.length - 1]
    if (last && last.easy === part.easy) last.seconds += part.seconds
    else acc.push({ ...part })
    return acc
  }, [])
  const total = merged.reduce((sum, part) => sum + part.seconds, 0)
  if (merged.length < 2 || total === 0) return null
  return (
    <div className="mt-3.5 hidden lg:block">
      <p className="flex justify-between text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink-500">
        <span>Así se reparte</span>
        <span>{routine.durationLabel}</span>
      </p>
      <div className="mt-1.5 flex h-3.5 gap-[3px]" aria-hidden="true">
        {merged.map((part, index) => (
          <i
            key={index}
            style={{ flex: `${part.seconds} 1 0` }}
            className={cn('block rounded-[4px] first:rounded-l-full last:rounded-r-full', part.easy ? 'bg-sage-200' : 'bg-bloom-600')}
          />
        ))}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-ink-500">
        <span className="inline-flex items-center gap-1.5">
          <i className="size-2.5 rounded-[3px] bg-bloom-600" aria-hidden="true" />
          Esfuerzo
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="size-2.5 rounded-[3px] bg-sage-200" aria-hidden="true" />
          Paso tranquilo
        </span>
      </p>
    </div>
  )
}

/** Rutina de hoy: lo que vas a hacer, duración y botones para empezar o descansar. */
function RoutineBody({ routine, onMarkRest, children }: { routine: Routine; onMarkRest: () => void; children?: ReactNode }) {
  const warmUp = getWarmUp(routine.id)
  const shown = routine.items.slice(0, 3)
  const more = routine.items.length - shown.length
  return (
    <>
      <ul className="mt-2.5 flex flex-wrap gap-1.5 text-xs font-extrabold text-bloom-600">
        <li className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-blush px-2.5">
          <Timer size={13} aria-hidden="true" /> {routine.durationLabel}
        </li>
        <li className="inline-flex h-[26px] items-center rounded-full bg-blush px-2.5">{routine.items.length} ejercicios</li>
        {routine.muscleGroups.slice(0, 2).map((group) => (
          <li key={group} className="inline-flex h-[26px] items-center rounded-full bg-blush px-2.5">
            {group}
          </li>
        ))}
      </ul>
      {children}
      <div className="lg:mt-[18px] lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:items-start lg:gap-6">
        <ol className="mt-3.5 space-y-1.5 text-sm lg:mt-0 lg:space-y-2.5 lg:text-[15px]">
          {warmUp && (
            <li className="flex items-baseline gap-2.5 text-ink-500">
              <span className="w-[18px] shrink-0 font-serif text-base font-semibold text-sage-600" aria-hidden="true">~</span>
              Calentamiento · {warmUp.durationLabel}
            </li>
          )}
          {shown.map((item, i) => (
            <li key={`${item.exerciseId}-${i}`} className="flex items-baseline gap-2.5">
              <span className="w-[18px] shrink-0 font-serif text-base font-semibold text-bloom-600">{i + 1}</span>
              <span className="min-w-0 break-words">
                {getExercise(item.exerciseId)?.name}{' '}
                {/* Los tiempos cortos no se parten; los largos (tramos de caminadora) sí, para no encimarse con los botones. */}
                <span className={cn('font-bold text-ink-500', item.target.length <= 24 && 'whitespace-nowrap')}>
                  · {item.sets > 1 ? `${item.sets} × ${item.target}` : item.target}
                </span>
              </span>
            </li>
          ))}
          {more > 0 && (
            <li className="pl-7 text-ink-500">
              <a href={routeHref({ name: 'routine', id: routine.id })} className="font-bold text-bloom-600 underline underline-offset-4">
                y {more} más
              </a>
            </li>
          )}
        </ol>
        <div className="lg:grid lg:gap-2.5">
          <LinkButton href={routeHref({ name: 'workout', routineId: routine.id })} icon={Play} className="mt-4 w-full lg:mt-0">
            Empezar
          </LinkButton>
          <a
            href={routeHref({ name: 'routine', id: routine.id })}
            className="hidden min-h-11 items-center justify-center rounded-full border-[1.5px] border-bloom-600 text-[13px] font-extrabold text-bloom-600 transition hover:bg-ink-100 lg:flex"
          >
            Ver la rutina completa
          </a>
          <div className="mt-1 flex justify-center lg:mt-0">
            <TextButton onClick={onMarkRest} icon={Moon}>
              Hoy prefiero descansar
            </TextButton>
          </div>
        </div>
      </div>
      {routine.continuous && <TimeSplit routine={routine} />}
    </>
  )
}

export function TodayCard({ summary, now, onMarkRest, onUndoRest }: TodayCardProps) {
  const eyebrow = `Hoy toca · ${WEEKDAY_NAME[weekdayKey(now)]}`
  const rec = summary.today
  // La nota del día especial y su plan B se muestran mientras haya algo por hacer.
  const pending = rec.kind !== 'done-today' && rec.kind !== 'rest-marked'
  const special = pending ? summary.special : null
  const fallback = special?.fallback && !summary.mobilityDoneToday ? special.fallback : undefined

  switch (rec.kind) {
    case 'strength': {
      const planned = getRoutine(rec.routineId)
      // Con preferencia de 10 min se propone la rutina corta, sin perder de vista la del día.
      const routine = rec.preferShort ? getRoutine('short') : planned
      return (
        <Shell
          eyebrow={eyebrow}
          title={routineTitle(routine)}
          special={special}
          fallback={fallback}
        >
          <RoutineBody routine={routine} onMarkRest={onMarkRest}>
            {rec.preferShort && (
              <p className="mt-2 text-sm text-ink-700">
                Elegiste sesiones cortas. Si hoy te sobra energía, también puedes hacer la{' '}
                <a href={routeHref({ name: 'routine', id: planned.id })} className="font-semibold text-bloom-700 underline underline-offset-2">
                  rutina {planned.letter} completa
                </a>
                .
              </p>
            )}
            {!rec.planned && !rec.preferShort && (
              <p className="mt-2 text-sm text-ink-700">
                Ya hiciste la rutina de hoy esta semana, así que te sugerimos la que te falta.
              </p>
            )}
          </RoutineBody>
        </Shell>
      )
    }

    case 'routine': {
      const routine = getRoutine(rec.routineId)
      return (
        <Shell
          eyebrow={eyebrow}
          title={routineTitle(routine)}
          special={special}
          fallback={fallback}
        >
          <RoutineBody routine={routine} onMarkRest={onMarkRest} />
        </Shell>
      )
    }

    case 'done-today':
      return (
        <Shell eyebrow={eyebrow} title="¡Listo por hoy!">
          <p className="mt-3 text-sm text-ink-700">
            Completaste <strong className="font-semibold">{routineTitle(getRoutine(rec.routineId))}</strong>. Si te
            apetece, una movilidad suave ayuda a soltar el cuerpo.
          </p>
          {!summary.mobilityDoneToday && (
            <LinkButton href={MOBILITY_HREF} variant="secondary" icon={Flower2} className="mt-3">
              Movilidad de 7 min (opcional)
            </LinkButton>
          )}
          <NextSessionLine next={summary.nextSession} />
        </Shell>
      )

    case 'rest-marked':
      return (
        <Shell cat="sleep" eyebrow={eyebrow} title="Hoy es día de descanso">
          <p className="mt-3 text-sm text-ink-700">
            Descansar también es entrenar: así es como el músculo se recupera y se fortalece.
          </p>
          <div className="mt-2">
            <TextButton onClick={onUndoRest} icon={Undo2}>
              Cambié de opinión
            </TextButton>
          </div>
          <NextSessionLine next={summary.nextSession} />
        </Shell>
      )

    case 'weekly-goal-met':
      return (
        <Shell eyebrow={eyebrow} title="¡Semana completa!" special={special} fallback={fallback}>
          <p className="mt-3 text-sm text-ink-700">
            Ya hiciste tus {summary.weeklyGoal} sesiones. Hoy puedes descansar o hacer movilidad suave.
          </p>
          <LinkButton href={MOBILITY_HREF} icon={Play} className="mt-4 w-full sm:w-auto">
            Movilidad de 7 min
          </LinkButton>
          <NextSessionLine next={summary.nextSession} />
        </Shell>
      )

    case 'light-day':
      return (
        <Shell eyebrow={eyebrow} title="Día ligero" special={special} fallback={fallback}>
          <p className="mt-3 text-sm text-ink-700">
            {summary.mobilityDoneToday
              ? 'Ya hiciste tu movilidad de hoy. ¡Bien hecho!'
              : 'Movilidad suave de 7 minutos si te nace. Descansar también está perfecto.'}
          </p>
          {!summary.mobilityDoneToday && (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <LinkButton href={MOBILITY_HREF} icon={Play} className="w-full sm:w-auto">
                Comenzar movilidad
              </LinkButton>
              <TextButton onClick={onMarkRest} icon={Moon}>
                Hoy prefiero descansar
              </TextButton>
            </div>
          )}
          <NextSessionLine next={summary.nextSession} />
        </Shell>
      )

    case 'rest-day':
      return (
        <Shell cat="sleep" eyebrow={eyebrow} title="Hoy toca descanso" special={special} fallback={fallback}>
          <p className="mt-3 text-sm text-ink-700">Recarga energía. Tu cuerpo también se fortalece mientras descansa.</p>
          {!summary.mobilityDoneToday && (
            <LinkButton href={MOBILITY_HREF} variant="secondary" icon={Flower2} className="mt-3">
              Movilidad suave (opcional)
            </LinkButton>
          )}
          <NextSessionLine next={summary.nextSession} />
        </Shell>
      )
  }
}
