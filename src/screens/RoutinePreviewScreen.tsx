import { ArrowLeft, Info, Leaf, Play } from 'lucide-react'
import catSleep from '../assets/cats/gata-calica-dormida.svg'
import { ExerciseListItem } from '../components/exercise/ExerciseListItem'
import { RoutineBadge } from '../components/routines/RoutineBadge'
import { LinkButton } from '../components/ui/Buttons'
import { FavoriteButton } from '../components/ui/FavoriteButton'
import { getRoutine } from '../data/routines'
import { getWarmUp } from '../data/warmups'
import { goBack, routeHref } from '../lib/router'
import { cn, gearTone } from '../lib/tones'
import type { RoutineId } from '../types'

/**
 * Detalle de la rutina: calentamiento + ejercicios, cada uno con dibujo y enlace a su explicación.
 * `embedded`: va dentro de "Rutinas" en computadora, junto a la lista (sin botón de regresar, con el
 * calentamiento y los ejercicios lado a lado).
 */
export function RoutinePreviewScreen({ routineId, embedded = false }: { routineId: RoutineId; embedded?: boolean }) {
  const routine = getRoutine(routineId)
  const warmUp = getWarmUp(routineId)
  const sets = routine.items.reduce((total, item) => total + item.sets, 0)
  // Dentro de "Rutinas" el título de la página es "Rutinas"; el de la rutina baja a h2.
  const TitleTag = embedded ? 'h2' : 'h1'

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5">
        {!embedded && (
          <button
            type="button"
            onClick={() => goBack({ name: 'routines' })}
            aria-label="Regresar"
            className="inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-bloom-600 bg-white text-bloom-600 transition hover:bg-ink-100"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
        )}
        <span className="cap text-bloom-600">{routine.letter ? `Rutina ${routine.letter}` : 'Rutina'}</span>
        <span className="ml-auto flex items-center gap-2">
          <FavoriteButton routineId={routine.id} />
          <RoutineBadge routine={routine} size="lg" />
        </span>
      </div>

      <header>
        <TitleTag className="font-serif text-[32px] font-semibold leading-[1.08] text-bloom-800 lg:text-4xl">{routine.name}</TitleTag>
        {routine.about && <p className="mt-3 text-[15px] leading-relaxed text-ink-700">{routine.about}</p>}
      </header>

      <dl className="grid grid-cols-3 border-y border-dashed border-ink-200 py-2.5">
        <div className="grid">
          <dd className="font-serif text-xl font-semibold text-bloom-600">{routine.durationLabel.replace(' min', '')}</dd>
          <dt className="cap order-last">minutos</dt>
        </div>
        <div className="grid border-l border-dashed border-ink-200 pl-3">
          <dd className="font-serif text-xl font-semibold text-bloom-600">{routine.items.length}</dd>
          <dt className="cap order-last">ejercicios</dt>
        </div>
        <div className="grid border-l border-dashed border-ink-200 pl-3">
          <dd className="font-serif text-xl font-semibold text-bloom-600">{warmUp ? warmUp.durationLabel : sets}</dd>
          <dt className="cap order-last">{warmUp ? 'calentamiento' : 'series'}</dt>
        </div>
      </dl>

      <section aria-labelledby="gear-title">
        <h2 id="gear-title" className="cap">
          Necesitas
        </h2>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {routine.equipment.map((item) => (
            <li key={item} className={cn('rounded-full px-3 py-1.5 text-[12.5px] font-extrabold', gearTone(item))}>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-ink-500">Trabaja: {routine.muscleGroups.join(' · ')}</p>
      </section>

      <LinkButton href={routeHref({ name: 'workout', routineId })} icon={Play} className={cn('w-full', embedded && 'lg:w-auto lg:px-8')}>
        Empezar rutina
      </LinkButton>

      <div
        className={cn(
          'space-y-5',
          embedded && 'lg:!mt-12 lg:grid lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-5 lg:space-y-0',
        )}
      >
        {warmUp && (
          <section aria-labelledby="warmup-title" className="rounded-card bg-sage-100 p-4">
            <h2 id="warmup-title" className="flex items-center gap-2 text-[15px] font-extrabold text-sage-700">
              <Leaf size={18} aria-hidden="true" />
              Calentamiento · {warmUp.durationLabel}
            </h2>
            <p className="mt-1 text-sm text-sage-700">
              {warmUp.focus} Movimientos suaves y controlados: no se trata de cansarte.
            </p>
            <ol className="mt-3 space-y-2">
              {warmUp.items.map((item, index) => (
                <li key={item.exerciseId}>
                  <ExerciseListItem
                    href={routeHref({ name: 'exercise', routineId, part: 'warmup', index })}
                    exerciseId={item.exerciseId}
                    number={index + 1}
                    detail={item.target}
                    tone="sage"
                  />
                </li>
              ))}
            </ol>
          </section>
        )}

        <section
          aria-labelledby="exercise-list-title"
          className={cn('box !mt-14 px-4 pb-2 pt-3.5', embedded && 'lg:!mt-0', embedded && !warmUp && 'lg:col-span-2')}
        >
          <img src={catSleep} alt="" className="pointer-events-none absolute -top-[38px] right-5 h-[59px] w-[92px]" />
          <h2 id="exercise-list-title" className="font-serif text-[19px] font-semibold text-bloom-800">
            Los ejercicios
          </h2>
          <ol>
            {routine.items.map((item, index) => (
              <li key={item.exerciseId} className="border-t border-dashed border-ink-200 first:border-t-0">
                <ExerciseListItem
                  href={routeHref({ name: 'exercise', routineId, part: 'main', index })}
                  exerciseId={item.exerciseId}
                  sets={item.sets}
                  target={item.target}
                  detail={item.band === 'purple' ? 'Liga morada (X-Heavy)' : undefined}
                  cue={item.cue}
                  tone={routine.tone}
                />
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="flex gap-3 rounded-card bg-blush p-4">
        <Info size={20} className="mt-0.5 shrink-0 text-bloom-600" aria-hidden="true" />
        <p className="text-sm text-ink-700">
          Toca cualquier ejercicio para ver cómo se hace. Con <strong>Empezar rutina</strong> te guiamos serie por serie,
          {routine.continuous ? ' con el temporizador de cada tramo.' : ' con descansos y temporizador.'}
          {warmUp && (
            <>
              {' '}
              Al terminar, si te apetece, la{' '}
              <a href={routeHref({ name: 'routine', id: 'mobility' })} className="font-bold text-bloom-600 underline underline-offset-2">
                movilidad diaria
              </a>{' '}
              tiene estiramientos más largos.
            </>
          )}
        </p>
      </div>

      {!embedded && (
        <p className="text-center font-script text-2xl text-bloom-600" aria-hidden="true">
          pasito a pasito
        </p>
      )}
    </div>
  )
}
