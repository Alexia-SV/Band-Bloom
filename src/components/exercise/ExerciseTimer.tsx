import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { playDoneSound, playPhaseSound, unlockSound } from '../../lib/sound'
import {
  formatClock,
  initialTimerState,
  PREP_SECONDS,
  timerReducer,
  totalSeconds,
  type TimerAction,
  type TimerPhase,
  type TimerState,
} from '../../lib/timer'
import { cn } from '../../lib/tones'
import { useWakeLock } from '../../state/useWakeLock'

const SOUND_KEY = 'band-and-bloom:timer-sound'

function readSoundPreference(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

interface ExerciseTimerProps {
  title: string
  phases: TimerPhase[]
  /** Mensaje al terminar. */
  doneMessage: string
  /** Opciones de duración (por ejemplo, descanso de 60 o 90 s). */
  options?: { label: string; selected: boolean; onSelect: () => void }[]
  /** Arranca solo al aparecer (por ejemplo, el descanso entre series del entrenamiento guiado). */
  autoStart?: boolean
  /** Se llama cuando el tiempo termina solo. */
  onDone?: () => void
}

const SIZE = 240
const RING_RADIUS = 100
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
const GAP = 6

/** Tramos de recuperación (plano, descanso…) van en olivo; los de esfuerzo, en rosa. */
const isEasy = (label: string) => /plano|descans|recuper|enfr|suave/i.test(label)

interface Segment {
  start: number
  length: number
  easy: boolean
}

/** Divide el anillo en un arco por fase, proporcional a su duración. */
function ringSegments(phases: TimerPhase[]): Segment[] {
  const total = totalSeconds(phases)
  const gap = phases.length > 1 ? GAP : 0
  let offset = 0
  return phases.map((phase) => {
    const full = (phase.seconds / total) * RING_LENGTH
    const segment = { start: offset, length: Math.max(0, full - gap), easy: isEasy(phase.label) }
    offset += full
    return segment
  })
}

/** Temporizador con las fases exactas del ejercicio: preparar 3 s, contar, avisar con sonido y terminar. */
export function ExerciseTimer({ title, phases, doneMessage, options, autoStart, onDone }: ExerciseTimerProps) {
  const reducer = useMemo(() => (state: TimerState, action: TimerAction) => timerReducer(phases, state, action), [phases])
  const [state, dispatch] = useReducer(reducer, phases, initialTimerState)
  const [now, setNow] = useState(() => Date.now())
  const [soundOn, setSoundOn] = useState(readSoundPreference)
  const [announcement, setAnnouncement] = useState('')
  const previous = useRef(state)

  const active = state.status === 'running' || state.status === 'prep'
  useWakeLock(active)

  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  // Reinicia si cambian las fases (por ejemplo, al elegir 60 o 90 s de descanso).
  // Con `autoStart`, vuelve a arrancar solo con la nueva duración.
  useEffect(() => {
    dispatch({ type: 'reset' })
    if (autoStart) dispatch({ type: 'start', now: Date.now(), skipPrep: true })
  }, [phases, autoStart])

  // Mientras corre, revisamos la hora varias veces por segundo y al volver a la app.
  useEffect(() => {
    if (!active) return
    const tick = () => {
      const time = Date.now()
      setNow(time)
      dispatch({ type: 'tick', now: time })
    }
    const interval = window.setInterval(tick, 200)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [active])

  // Sonido y anuncio para lectores de pantalla en cada cambio de fase.
  useEffect(() => {
    const before = previous.current
    previous.current = state
    const phaseStarted =
      state.status === 'running' && (before.status === 'prep' || state.phaseIndex !== before.phaseIndex)
    if (phaseStarted) {
      const phase = phases[state.phaseIndex]
      if (soundOn) playPhaseSound()
      setAnnouncement(`${phase.label}: ${phase.seconds} segundos`)
    } else if (state.status === 'done' && before.status !== 'done') {
      if (soundOn) playDoneSound()
      setAnnouncement(doneMessage)
      onDoneRef.current?.()
    }
  }, [state, phases, soundOn, doneMessage])

  function toggleSound() {
    setSoundOn((value) => {
      const next = !value
      try {
        window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off')
      } catch {
        // Preferencia solo para esta sesión.
      }
      if (next) unlockSound()
      return next
    })
  }

  function primaryAction() {
    const time = Date.now()
    setNow(time)
    if (state.status === 'idle' || state.status === 'done') {
      if (soundOn) unlockSound()
      dispatch({ type: 'start', now: time })
    } else if (state.status === 'paused') {
      dispatch({ type: 'resume', now: time })
    } else {
      dispatch({ type: 'pause', now: time })
    }
  }

  const phase = phases[state.phaseIndex]
  const remainingMs =
    state.endsAt !== null ? Math.max(0, state.endsAt - now) : state.status === 'idle' ? phase.seconds * 1000 : state.remainingMs
  const isPrep = state.status === 'prep' || (state.status === 'paused' && state.pausedFrom === 'prep')
  const phaseMs = isPrep ? PREP_SECONDS * 1000 : phase.seconds * 1000
  const progress = state.status === 'done' ? 1 : state.status === 'idle' ? 0 : 1 - remainingMs / phaseMs
  const nextPhase = phases[state.phaseIndex + 1]

  const primaryLabel =
    state.status === 'idle' ? 'Iniciar' : state.status === 'done' ? 'Otra vez' : state.status === 'paused' ? 'Reanudar' : 'Pausar'
  const PrimaryIcon = state.status === 'running' || state.status === 'prep' ? Pause : state.status === 'done' ? RotateCcw : Play

  const segments = ringSegments(phases)
  const total = totalSeconds(phases)
  const elapsedBefore = phases.slice(0, state.phaseIndex).reduce((sum, p) => sum + p.seconds, 0)
  const overall =
    state.status === 'done' ? 1 : state.status === 'idle' || isPrep ? 0 : (elapsedBefore + phase.seconds * Math.min(1, Math.max(0, progress))) / total
  const filled = overall * RING_LENGTH
  const angle = overall * 2 * Math.PI - Math.PI / 2
  const knob = { x: SIZE / 2 + RING_RADIUS * Math.cos(angle), y: SIZE / 2 + RING_RADIUS * Math.sin(angle) }
  const control =
    'inline-flex size-[52px] items-center justify-center rounded-full border-[1.5px] border-bloom-600 bg-white text-bloom-600 transition hover:bg-ink-100 disabled:opacity-30'

  return (
    <section aria-label={title} className="box p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="cap text-bloom-600">{title}</h2>
          <p className="text-sm font-semibold text-ink-500">{formatClock(totalSeconds(phases))} en total</p>
        </div>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label="Sonido del temporizador"
          className="inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-ink-200 bg-white text-bloom-600 transition hover:bg-ink-100"
        >
          {soundOn ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
        </button>
      </div>

      {options && options.length > 1 && (
        <div role="group" aria-label="Duración" className="mt-3 flex justify-center gap-2">
          {options.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={option.selected}
              // En un descanso que arranca solo, cambiar la duración lo reinicia con el nuevo tiempo.
              disabled={active && !autoStart}
              onClick={option.onSelect}
              className={cn(
                'min-h-10 rounded-full border-[1.5px] border-bloom-600 px-4 text-sm font-extrabold transition-colors disabled:opacity-50',
                option.selected ? 'bg-bloom-600 text-bloom-50' : 'bg-white text-bloom-600 hover:bg-ink-100',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      <div className="relative mx-auto mt-3 size-60">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full" aria-hidden="true">
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {segments.map((segment, i) => (
              <circle
                key={i}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke={segment.easy ? 'var(--color-sage-100)' : 'var(--color-ink-100)'}
                strokeWidth="16"
                strokeDasharray={`${segment.length} ${RING_LENGTH}`}
                strokeDashoffset={-segment.start}
              />
            ))}
            {filled > 0 && (
              <circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="var(--color-bloom-600)"
                strokeWidth="16"
                strokeDasharray={`${filled} ${RING_LENGTH}`}
              />
            )}
          </g>
          {state.status !== 'idle' && state.status !== 'done' && !isPrep && (
            <circle cx={knob.x} cy={knob.y} r="10" fill="var(--color-peach-500)" stroke="var(--color-white)" strokeWidth="3" />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="cap">{state.status === 'done' ? 'Listo' : isPrep ? 'Prepárate' : 'Quedan'}</span>
          <p role="timer" className="font-serif text-[56px] font-semibold leading-none text-bloom-800 tabular-nums">
            {state.status === 'done' ? '0:00' : isPrep ? Math.ceil(remainingMs / 1000) : formatClock(remainingMs / 1000)}
          </p>
          <p className="mt-1 max-w-36 text-sm font-bold leading-tight text-ink-500">
            {state.status === 'done' ? '¡Lo lograste!' : isPrep ? 'Acomódate' : phase.label}
          </p>
        </div>
      </div>

      {phases.length > 1 && (
        <ol className="mt-2 flex flex-wrap justify-center gap-1.5" aria-label="Partes">
          {phases.map((p, i) => {
            const current = i === state.phaseIndex && state.status !== 'idle' && state.status !== 'done'
            return (
              <li
                key={i}
                aria-current={current ? 'step' : undefined}
                className={cn(
                  'inline-flex h-8 items-center rounded-full px-3 text-xs font-extrabold',
                  current
                    ? 'bg-bloom-600 text-bloom-50'
                    : isEasy(p.label)
                      ? 'border-[1.5px] border-sage-600 text-sage-700'
                      : 'border-[1.5px] border-ink-200 text-bloom-600',
                )}
              >
                {p.label} · {formatClock(p.seconds)}
              </li>
            )
          })}
        </ol>
      )}

      <p className="mt-3 min-h-5 text-center text-sm font-semibold text-ink-700">
        {state.status === 'done'
          ? doneMessage
          : phases.length > 1
            ? `Parte ${state.phaseIndex + 1} de ${phases.length}${nextPhase ? ` · Sigue: ${nextPhase.label.toLowerCase()}` : ''}`
            : state.status === 'idle'
              ? `Empieza con ${PREP_SECONDS} segundos para acomodarte.`
              : ''}
      </p>

      <div className="mt-4 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={() => dispatch({ type: 'reset' })}
          disabled={state.status === 'idle'}
          aria-label="Reiniciar temporizador"
          className={control}
        >
          <RotateCcw size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={primaryAction}
          aria-label={primaryLabel}
          className="inline-flex size-[74px] flex-col items-center justify-center rounded-full bg-bloom-600 text-bloom-50 shadow-lift transition hover:bg-bloom-800"
        >
          <PrimaryIcon size={24} className={PrimaryIcon === Play ? 'fill-current' : undefined} aria-hidden="true" />
          <span className="text-[10px] font-extrabold uppercase tracking-[0.08em]" aria-hidden="true">
            {primaryLabel}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            const time = Date.now()
            setNow(time)
            dispatch({ type: 'skip', now: time })
          }}
          disabled={state.status === 'idle' || state.status === 'done'}
          aria-label={phases.length > 1 ? 'Saltar a la siguiente parte' : 'Terminar ahora'}
          className={control}
        >
          <SkipForward size={20} aria-hidden="true" />
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  )
}
