import { Check, ChevronLeft, ChevronRight, House, Infinity as BandIcon, SkipForward, TrendingUp, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ExerciseAnimation } from '../components/exercise/ExerciseAnimation'
import { ExerciseFigure } from '../components/exercise/ExerciseFigure'
import { ExerciseTimer } from '../components/exercise/ExerciseTimer'
import { LinkButton } from '../components/ui/Buttons'
import { Card } from '../components/ui/Card'
import catSitting from '../assets/cats/gata-calica.svg'
import { getExercise } from '../data/exercises'
import { getRoutine, routineTitle } from '../data/routines'
import { CHALLENGE, challengeProgress, countsAsExercise, exerciseStreak } from '../lib/challenge'
import { createId } from '../lib/id'
import { miSemanaDay } from '../lib/miSemana'
import { goBack, routeHref } from '../lib/router'
import { unlockSound } from '../lib/sound'
import { STORAGE_KEY } from '../lib/storage'
import type { TimerPhase } from '../lib/timer'
import { cn, gearTone } from '../lib/tones'
import { buildSession, buildWorkout, resumableProgress, type WorkoutProgress, type WorkoutStep } from '../lib/workout'
import { useAppData } from '../state/useAppData'
import { useWakeLock } from '../state/useWakeLock'
import type { RoutineId, WorkoutSession } from '../types'
import { HeartMark, HeartText } from '../components/ui/HeartText'

/**
 * Entrenamiento a medias, para retomarlo si sales de la app (en iPhone pasa seguido).
 * Uno por rutina: abrir otra rutina no borra el avance de la que dejaste a medias.
 */
const progressKey = (routineId: RoutineId) => `${STORAGE_KEY}:entreno:${routineId}`

function loadProgress(routineId: RoutineId, stepCount: number): WorkoutProgress | null {
  try {
    const raw = window.localStorage.getItem(progressKey(routineId))
    return raw ? resumableProgress(JSON.parse(raw), routineId, new Date(), stepCount) : null
  } catch {
    return null
  }
}

function saveProgress(routineId: RoutineId, progress: WorkoutProgress | null): void {
  try {
    if (progress) window.localStorage.setItem(progressKey(routineId), JSON.stringify(progress))
    else window.localStorage.removeItem(progressKey(routineId))
  } catch {
    // Sin almacenamiento: el entrenamiento sigue, solo no se puede retomar.
  }
}

const PRIMARY =
  'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-bloom-600 px-6 text-base font-extrabold uppercase tracking-[0.08em] text-bloom-50 transition hover:bg-bloom-800 active:scale-[0.98]'
const QUIET =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-ink-500 transition hover:bg-ink-100 hover:text-ink-900'

function bandLabel(override: Extract<WorkoutStep, { kind: 'exercise' }>['band'], exercise: { band: string; gear?: string }): string {
  if (override === 'purple') return 'Liga morada'
  if (exercise.gear) return exercise.gear
  if (override === 'none' || (!override && exercise.band === 'Sin liga')) return 'Sin liga'
  return 'Liga rosa'
}

function isReps(target: string): boolean {
  return /^[\d–-]+$/.test(target)
}

function stepTitle(step: Extract<WorkoutStep, { kind: 'exercise' }>): string {
  const base = step.part === 'warmup' ? `Calentamiento · ${step.position} de ${step.total}` : `Ejercicio ${step.position} de ${step.total}`
  return step.sets > 1 ? `${base} · Serie ${step.set} de ${step.sets}` : base
}

function RestStep({ step, onNext }: { step: Extract<WorkoutStep, { kind: 'rest' }>; onNext: () => void }) {
  const [seconds, setSeconds] = useState(step.min)
  const phases = useMemo<TimerPhase[]>(() => [{ label: 'Descanso', seconds }], [seconds])
  const next = getExercise(step.next.exerciseId)

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h1 className="font-serif text-[32px] font-semibold text-bloom-800">Descansa</h1>
        <p className="mt-1 font-hand text-[22px] leading-tight text-bloom-600">Respira hondo. Al terminar el tiempo pasamos a la siguiente serie.</p>
      </div>
      <ExerciseTimer
        title="Descanso"
        phases={phases}
        autoStart
        onDone={onNext}
        doneMessage="Descanso terminado: vamos con la siguiente."
        options={
          step.max > step.min
            ? [step.min, step.max].map((value) => ({
                label: `${value} s`,
                selected: seconds === value,
                onSelect: () => setSeconds(value),
              }))
            : undefined
        }
      />
      {next && (
        <Card className="flex items-center gap-3 p-3">
          <span className="block size-16 shrink-0 overflow-hidden rounded-xl bg-white">
            <ExerciseFigure exerciseId={next.id} frame={1} ghost className="size-full" />
          </span>
          <span className="min-w-0 text-sm text-ink-700">
            <span className="cap block text-sage-700">Sigue</span>
            <strong className="block text-base font-extrabold text-ink-900">{next.name}</strong>
            {step.next.sets > 1 && `Serie ${step.next.set} de ${step.next.sets}`}
          </span>
        </Card>
      )}
      <button type="button" onClick={onNext} className={cn(QUIET, 'mx-auto flex')}>
        <SkipForward size={18} aria-hidden="true" /> Saltar descanso
      </button>
    </div>
  )
}

function ExerciseStep({
  step,
  tone,
  onDone,
}: {
  step: Extract<WorkoutStep, { kind: 'exercise' }>
  tone: Parameters<typeof ExerciseAnimation>[0]['tone']
  onDone: () => void
}) {
  const exercise = getExercise(step.exerciseId)
  if (!exercise) return null

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <p className={cn('cap', step.part === 'warmup' ? 'text-sage-700' : 'text-bloom-600')}>{stepTitle(step)}</p>
          <span className={cn('ml-auto inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-extrabold', gearTone(bandLabel(step.band, exercise)))}>
            <BandIcon size={13} aria-hidden="true" /> {bandLabel(step.band, exercise)}
          </span>
        </div>
        <h1 className="mt-1.5 font-serif text-[30px] font-semibold leading-tight text-bloom-800">{exercise.name}</h1>
        {!step.phases && (
          <p className="mt-1 text-lg font-extrabold text-ink-900">
            {step.target}
            {isReps(step.target) && ' repeticiones'}
          </p>
        )}
        {step.cue && <p className="note mx-1 mt-6 rotate-1 px-4 pb-2.5 pt-4 text-[21px]">{step.cue}</p>}
      </div>

      <ExerciseAnimation exerciseId={exercise.id} name={exercise.name} tone={tone} />

      {step.phases && (
        <ExerciseTimer title="Temporizador" phases={step.phases} doneMessage="¡Listo! Pasa al siguiente cuando quieras." />
      )}

      <button type="button" onClick={onDone} className={PRIMARY}>
        <Check size={22} aria-hidden="true" />
        {step.part === 'warmup' ? 'Hecho, siguiente' : 'Serie hecha'}
      </button>

      <details className="box p-4">
        <summary className="cursor-pointer font-extrabold text-bloom-600">Cómo se hace</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-700">
          {exercise.steps.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ol>
        {exercise.safety.length > 0 && (
          <p className="mt-3 border-t border-dashed border-ink-200 pt-3 text-sm text-ink-500">
            <strong className="text-ink-700">Cuida:</strong> {exercise.safety[0]}
          </p>
        )}
      </details>
    </div>
  )
}

function streakCheer(streak: number): string {
  if (streak >= 30) return 'Ya es parte de ti.'
  if (streak >= 14) return 'Dos semanas sin parar, qué orgullo.'
  if (streak >= 7) return 'Una semana completa. Imparable.'
  if (streak >= 3) return 'Ya se está volviendo costumbre.'
  if (streak === 2) return 'Mañana van tres.'
  return 'Mañana le sumas otro.'
}

function Summary({ session, onSaveNote }: { session: WorkoutSession; onSaveNote: (note: string) => void }) {
  const { account, data } = useAppData()
  const routine = getRoutine(session.routineId)
  const counts = countsAsExercise(session)
  const today = miSemanaDay(new Date(session.endedAt))
  const streak = exerciseStreak(data, today)
  const challenge = challengeProgress(data, today)
  const [note, setNote] = useState(session.note ?? '')
  const [saved, setSaved] = useState(false)
  const minutes = Math.max(1, Math.round((Date.parse(session.endedAt) - Date.parse(session.startedAt)) / 60_000))
  const completed = session.status === 'completed'

  return (
    <div className="space-y-5 text-center">
      <img src={catSitting} alt="" className="mx-auto h-[110px] w-[100px]" />
      <div>
        <h1 className="font-serif text-[32px] font-semibold leading-tight text-bloom-800">{completed ? '¡Rutina completada!' : 'Buen trabajo por hoy'}</h1>
        <p className="mt-2 font-bold text-ink-500">
          {routineTitle(routine)} · {minutes} min
          {session.completedSets.length > 0 && ` · ${session.completedSets.length} series`}
        </p>
        {counts && (
          <div className="mx-auto mt-5 max-w-sm rounded-card bg-bloom-600 px-4 py-4 text-bloom-50">
            <p className="font-hand text-[28px] leading-none">{streak >= 2 ? `¡${streak} días seguidos!` : '¡Primer día de tu racha!'}</p>
            <p className="mt-1.5 text-sm opacity-90">
              <HeartText
                text={
                  challenge.completed
                    ? `Reto de ${challenge.goal} días logrado. Ahora le toca a ${CHALLENGE.next} ♥`
                    : `Reto: ${challenge.days} de ${challenge.goal} días. ${streakCheer(streak)}`
                }
              />
            </p>
          </div>
        )}
        {counts && account.email && (
          <p className="mt-2 text-sm font-semibold text-sage-700">
            «Hacer ejercicio» se palomea en Mi Semana <HeartMark />
            {account.status === 'offline' && ' en cuanto vuelva el internet'}
          </p>
        )}
        {counts && !account.email && (
          <p className="mt-2 text-sm font-semibold text-rose-700">
            Sin cuenta, este entrenamiento no llega a Mi Semana ni al widget. Entra en Más → Mis datos.
          </p>
        )}
        {!completed && <p className="mt-2 text-sm text-ink-500">Lo que hiciste cuenta. Parar a tiempo también es cuidarte.</p>}
      </div>

      <Card className="p-4 text-left">
        <label htmlFor="workout-note" className="font-serif text-lg font-semibold text-bloom-800">
          ¿Cómo te sentiste? <span className="font-normal text-ink-500">(opcional)</span>
        </label>
        <textarea
          id="workout-note"
          value={note}
          maxLength={280}
          rows={3}
          placeholder="Ej. La sentadilla salió más fácil, subo la liga la próxima."
          onChange={(event) => {
            setNote(event.target.value)
            setSaved(false)
          }}
          className="mt-2 w-full resize-y rounded-xl border-[1.5px] border-ink-200 bg-cream p-3 text-base placeholder:text-ink-400"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span role="status" className="text-sm text-sage-700">
            {saved && 'Guardado'}
          </span>
          <button
            type="button"
            disabled={!note.trim()}
            onClick={() => {
              onSaveNote(note)
              setSaved(true)
            }}
            className="inline-flex min-h-11 items-center rounded-full bg-bloom-600 px-5 font-extrabold text-bloom-50 transition hover:bg-bloom-800 disabled:bg-ink-100 disabled:text-ink-500"
          >
            Guardar nota
          </button>
        </div>
      </Card>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <LinkButton href={routeHref({ name: 'home' })} icon={House}>
          Ir a Inicio
        </LinkButton>
        <LinkButton href={routeHref({ name: 'progress' })} icon={TrendingUp} variant="secondary">
          Ver mi progreso
        </LinkButton>
      </div>
    </div>
  )
}

/**
 * Entrenamiento guiado: calentamiento y cada serie con su descanso, uno a la vez.
 * Se guarda el avance por si sales de la app; al terminar se guarda la sesión
 * (y con cuenta, se palomea "Hacer ejercicio" en Mi Semana).
 */
export function WorkoutScreen({ routineId }: { routineId: RoutineId }) {
  const { addSession } = useAppData()
  const routine = getRoutine(routineId)
  const steps = useMemo(() => buildWorkout(routineId), [routineId])
  const [progress, setProgress] = useState<WorkoutProgress>(
    () => loadProgress(routineId, steps.length) ?? { routineId, step: 0, startedAt: new Date().toISOString(), completedSets: [] },
  )
  const [session, setSession] = useState<WorkoutSession | null>(null)
  const [confirmingEnd, setConfirmingEnd] = useState(false)

  useWakeLock(!session)

  useEffect(() => {
    saveProgress(routineId, session ? null : progress)
  }, [progress, session, routineId])

  function finish(status: WorkoutSession['status'], completedSets = progress.completedSets) {
    const done = buildSession({ id: createId(), routineId, startedAt: progress.startedAt, endedAt: new Date(), completedSets, status })
    addSession(done)
    setSession(done)
    window.scrollTo({ top: 0 })
  }

  function next() {
    // Este toque permite que suene el aviso del descanso que arranca solo.
    unlockSound()
    const current = steps[progress.step]
    const completedSets =
      current.kind === 'exercise' && current.part === 'main'
        ? [...progress.completedSets, { exerciseId: current.exerciseId, setNumber: current.set, completedAt: new Date().toISOString() }]
        : progress.completedSets
    if (progress.step + 1 >= steps.length) {
      finish('completed', completedSets)
      return
    }
    setProgress({ ...progress, step: progress.step + 1, completedSets })
    window.scrollTo({ top: 0 })
  }

  function back() {
    if (progress.step === 0) return
    const previous = steps[progress.step - 1]
    // Al regresar a una serie, deja de contar como hecha.
    const completedSets =
      previous.kind === 'exercise' && previous.part === 'main'
        ? progress.completedSets.filter((s) => !(s.exerciseId === previous.exerciseId && s.setNumber === previous.set))
        : progress.completedSets
    setProgress({ ...progress, step: progress.step - 1, completedSets })
  }

  function endNow() {
    if (progress.completedSets.length === 0) {
      saveProgress(routineId, null)
      goBack({ name: 'routine', id: routineId })
      return
    }
    finish('ended-early')
  }

  const step = steps[progress.step]
  const percent = session ? 100 : Math.round((progress.step / steps.length) * 100)

  return (
    <div className="min-h-dvh">
      <main className="mx-auto w-full max-w-md px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] md:max-w-xl md:pt-8">
        <header className="mb-5">
          <div className="flex items-center gap-3">
            {!session && (
              <button
                type="button"
                onClick={() => setConfirmingEnd(true)}
                aria-label="Terminar entrenamiento"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-bloom-600 bg-white text-bloom-600 transition hover:bg-ink-100"
              >
                <X size={20} aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0 flex-1">
              <p className="cap truncate text-bloom-600">{routineTitle(routine)}</p>
              <div
                className="mt-1.5 h-[7px] overflow-hidden rounded-full bg-ink-100"
                role="progressbar"
                aria-label="Avance del entrenamiento"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span className="block h-full rounded-full bg-bloom-600 transition-all" style={{ width: `${percent}%` }} />
              </div>
            </div>
          </div>

          {confirmingEnd && !session && (
            <div role="group" aria-labelledby="end-title" className="box mt-4 p-4">
              <p id="end-title" className="font-serif text-lg font-semibold text-bloom-800">
                ¿Terminar ahora?
              </p>
              <p className="mt-1 text-sm text-ink-500">
                {progress.completedSets.length > 0
                  ? `Se guarda lo que llevas (${progress.completedSets.length} series) como entrenamiento terminado antes.`
                  : 'Todavía no hay series hechas, así que no se guarda nada.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => setConfirmingEnd(false)} className="min-h-11 rounded-full border-[1.5px] border-bloom-600 px-4 font-bold text-bloom-600 hover:bg-ink-100">
                  Seguir entrenando
                </button>
                <button type="button" onClick={endNow} className="min-h-11 rounded-full bg-bloom-600 px-4 font-bold text-bloom-50 hover:bg-bloom-800">
                  Terminar
                </button>
              </div>
            </div>
          )}
        </header>

        {session ? (
          <Summary session={session} onSaveNote={(note) => addSession({ ...session, note: note.trim() })} />
        ) : (
          <div key={progress.step}>
            {step.kind === 'rest' ? (
              <RestStep step={step} onNext={next} />
            ) : (
              <ExerciseStep step={step} tone={step.part === 'warmup' ? 'sage' : routine.tone} onDone={next} />
            )}
            <div className="mt-6 flex items-center justify-between text-sm text-ink-500">
              <button type="button" onClick={back} disabled={progress.step === 0} className={cn(QUIET, 'disabled:opacity-30')}>
                <ChevronLeft size={18} aria-hidden="true" /> Anterior
              </button>
              <span className="tabular-nums">
                Paso {progress.step + 1} de {steps.length}
              </span>
              <button type="button" onClick={() => setConfirmingEnd(true)} className={QUIET}>
                Terminar <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
