import type { AppData, ISODate, WorkoutSession } from '../types'
import { addDays, parseISODate, toISODate } from './dates'

/** Reto de 60 días con ejercicio. Al terminarlo, le toca a su esposo. */
export const CHALLENGE = { start: '2026-12-07' as ISODate, goal: 60, next: 'tu esposo' }

/** Una sesión cuenta como día de ejercicio si se completó, o si se terminó antes con al menos una serie hecha. */
export function countsAsExercise(session: WorkoutSession): boolean {
  return session.status === 'completed' || session.completedSets.length > 0
}

export type ExerciseDay = 'done' | 'rest' | 'missed' | 'pending'

/** Cómo quedó cada día: con ejercicio, descanso marcado, sin nada (si ya pasó) o pendiente (hoy). */
export function exerciseDayStatus(data: AppData, today: ISODate): (day: ISODate) => ExerciseDay {
  const done = new Set(data.sessions.filter(countsAsExercise).map((s) => s.date))
  const rest = new Set(data.restDays)
  return (day) => (done.has(day) ? 'done' : rest.has(day) ? 'rest' : day < today ? 'missed' : 'pending')
}

/**
 * Cuenta días con ejercicio hacia atrás, desde hoy (si ya cuenta) o desde ayer.
 * Un descanso no suma ni rompe; un día sin nada corta la cuenta.
 */
function countBack(status: (day: ISODate) => ExerciseDay, today: ISODate, from: ISODate | null) {
  let day = ['done', 'rest'].includes(status(today)) ? today : toISODate(addDays(parseISODate(today), -1))
  let count = 0
  let broken = false
  for (let i = 0; i < 400 && (!from || day >= from); i++) {
    const s = status(day)
    if (s === 'done') count++
    else if (s === 'missed') {
      broken = true
      break
    }
    day = toISODate(addDays(parseISODate(day), -1))
  }
  return { count, broken }
}

/** Días seguidos con ejercicio (los descansos marcados no la rompen). */
export function exerciseStreak(data: AppData, today: ISODate): number {
  const firstSession = data.sessions.filter(countsAsExercise).map((s) => s.date).sort()[0]
  if (!firstSession) return 0
  return countBack(exerciseDayStatus(data, today), today, firstSession).count
}

export interface ChallengeProgress {
  started: boolean
  days: number
  goal: number
  remaining: number
  today: ExerciseDay
  /** Se reinició porque hubo un día sin ejercicio ni descanso. */
  restarted: boolean
  completed: boolean
  /** Fecha aproximada en que termina si no falla ningún día. */
  endsOn: ISODate
}

export function challengeProgress(data: AppData, today: ISODate): ChallengeProgress {
  const status = exerciseDayStatus(data, today)
  const started = today >= CHALLENGE.start
  const { count, broken } = started ? countBack(status, today, CHALLENGE.start) : { count: 0, broken: false }
  const days = Math.min(count, CHALLENGE.goal)
  const remaining = CHALLENGE.goal - days
  const todayStatus = status(today)
  // Si hoy todavía falta, hoy puede ser uno de los días que quedan.
  const endsOn = toISODate(addDays(parseISODate(today), remaining - (todayStatus === 'done' ? 0 : 1)))
  return {
    started,
    days,
    goal: CHALLENGE.goal,
    remaining,
    today: todayStatus,
    restarted: broken && count === 0,
    completed: count >= CHALLENGE.goal,
    endsOn,
  }
}
