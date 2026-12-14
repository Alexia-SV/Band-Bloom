import { getRoutine, STRENGTH_ROTATION } from '../data/routines'
import { getSpecialDay, type SpecialDay } from '../data/specialDays'
import type {
  AppData,
  ISODate,
  PlanSlot,
  RoutineId,
  StrengthRoutineId,
  WeekdayKey,
  WorkoutSession,
} from '../types'
import { addDays, isInSameWeek, toISODate, weekDates, weekdayKey } from './dates'


export type TodayRecommendation =
  /**
   * `planned` es false cuando la rutina del día ya se hizo esta semana y se sugiere otra.
   * `preferShort` es true si la persona prefiere sesiones de 10 minutos.
   */
  | { kind: 'strength'; routineId: StrengthRoutineId; planned: boolean; preferShort: boolean }
  /** Rutina fija del día: un día especial (viaje, fiesta) o el estiramiento del domingo. */
  | { kind: 'routine'; routineId: RoutineId }
  | { kind: 'done-today'; routineId: RoutineId }
  | { kind: 'rest-marked' }
  | { kind: 'weekly-goal-met' }
  | { kind: 'light-day' }
  | { kind: 'rest-day' }

export interface DayStatus {
  date: ISODate
  weekday: WeekdayKey
  slot: PlanSlot
  /** Día de viaje o de fiesta, si lo es. */
  special: SpecialDay | null
  /** Rutina que toca ese día (la del día especial o la del plan), si hay una. */
  routineId: RoutineId | null
  isToday: boolean
  strengthDone: boolean
  mobilityDone: boolean
  restMarked: boolean
}

export interface DashboardSummary {
  today: TodayRecommendation
  /** Si hoy es un día especial: su nota y su plan B. */
  special: SpecialDay | null
  strengthDoneThisWeek: number
  weeklyGoal: number
  mobilityDoneToday: boolean
  nextSession: { date: ISODate; routineId: RoutineId } | null
  week: DayStatus[]
}

/** La rutina corta también es entrenamiento de fuerza y cuenta para la meta semanal. */
function isStrengthSession(session: WorkoutSession): boolean {
  const kind = getRoutine(session.routineId).kind
  return kind === 'strength' || kind === 'short'
}

function isMobilitySession(session: WorkoutSession): boolean {
  return getRoutine(session.routineId).kind === 'mobility'
}

/** Lo que toca un día: la rutina del día especial o la del plan. */
function routineForDay(slot: PlanSlot, special: SpecialDay | null): RoutineId | null {
  if (special?.routineId) return special.routineId
  if (slot.type === 'strength') return slot.routineId
  if (slot.type === 'stretch') return 'stretch'
  return null
}

/**
 * Decide qué mostrar en Inicio. Es una función pura: misma entrada, misma salida,
 * para poder probarla sin navegador.
 *
 * Reglas:
 * - Solo cuentan sesiones con status 'completed' (abrir una rutina no cuenta).
 * - Saltarse un día no genera pendientes: cada día se sugiere lo que toca ese día.
 * - Un día especial (viaje, fiestas) manda sobre el plan y puede traer un plan B.
 * - Si la rutina del día ya se hizo esta semana tantas veces como aparece en el plan,
 *   se sugiere la siguiente del plan que falte.
 */
export function buildDashboard(data: AppData, now: Date): DashboardSummary {
  const today = toISODate(now)
  const { plan, weeklyStrengthGoal } = data.preferences
  const completed = data.sessions.filter((session) => session.status === 'completed')
  const thisWeek = completed.filter((session) => isInSameWeek(session.date, now))
  const restDays = new Set(data.restDays)

  const strengthThisWeek = thisWeek.filter(isStrengthSession)
  const doneThisWeek = (id: RoutineId) => strengthThisWeek.filter((session) => session.routineId === id).length
  const timesPlanned = (id: RoutineId) =>
    Object.values(plan).filter((slot) => slot.type === 'strength' && slot.routineId === id).length
  const sessionsToday = completed.filter((s) => s.date === today)
  const strengthToday = sessionsToday.filter(isStrengthSession)
  const mobilityDoneToday = sessionsToday.some(isMobilitySession)

  const todaySlot = plan[weekdayKey(now)]
  const special = getSpecialDay(today)
  const dayRoutine = routineForDay(todaySlot, special)
  // Lo del día (o su plan B) ya hecho hoy.
  const doneOfDay = sessionsToday.find((s) => s.routineId === dayRoutine || (special?.fallback && s.routineId === special.fallback))
  let recommendation: TodayRecommendation

  if (strengthToday.length > 0) {
    recommendation = { kind: 'done-today', routineId: strengthToday[strengthToday.length - 1].routineId }
  } else if (doneOfDay) {
    recommendation = { kind: 'done-today', routineId: doneOfDay.routineId }
  } else if (restDays.has(today)) {
    recommendation = { kind: 'rest-marked' }
  } else if (special?.routineId) {
    recommendation = { kind: 'routine', routineId: special.routineId }
  } else if (todaySlot.type === 'strength') {
    if (strengthThisWeek.length >= weeklyStrengthGoal) {
      recommendation = { kind: 'weekly-goal-met' }
    } else {
      // Primero las rutinas que están en el plan, luego las demás (menos la del hotel).
      const inPlan = new Set(Object.values(plan).flatMap((slot) => (slot.type === 'strength' ? [slot.routineId] : [])))
      const others = STRENGTH_ROTATION.filter((id) => id !== todaySlot.routineId && id !== 'k')
      const candidates = [
        todaySlot.routineId,
        ...others.filter((id) => inPlan.has(id)),
        ...others.filter((id) => !inPlan.has(id)),
      ]
      const routineId =
        candidates.find((id) => doneThisWeek(id) < Math.max(1, timesPlanned(id))) ?? todaySlot.routineId
      recommendation = {
        kind: 'strength',
        routineId,
        planned: routineId === todaySlot.routineId,
        preferShort: data.preferences.preferredSession === 'short',
      }
    }
  } else if (todaySlot.type === 'stretch') {
    recommendation = { kind: 'routine', routineId: 'stretch' }
  } else if (todaySlot.type === 'mobility-optional') {
    recommendation = { kind: 'light-day' }
  } else {
    recommendation = { kind: 'rest-day' }
  }

  let nextSession: DashboardSummary['nextSession'] = null
  for (let offset = 1; offset <= 7; offset++) {
    const day = addDays(now, offset)
    const routineId = routineForDay(plan[weekdayKey(day)], getSpecialDay(toISODate(day)))
    if (routineId && getRoutine(routineId).kind === 'strength') {
      nextSession = { date: toISODate(day), routineId }
      break
    }
  }

  const week = weekDates(now).map((day): DayStatus => {
    const date = toISODate(day)
    const sessionsThatDay = completed.filter((session) => session.date === date)
    const slot = plan[weekdayKey(day)]
    const daySpecial = getSpecialDay(date)
    return {
      date,
      weekday: weekdayKey(day),
      slot,
      special: daySpecial,
      routineId: routineForDay(slot, daySpecial),
      isToday: date === today,
      strengthDone: sessionsThatDay.some(isStrengthSession),
      mobilityDone: sessionsThatDay.some(isMobilitySession),
      restMarked: restDays.has(date),
    }
  })

  return {
    today: recommendation,
    special,
    strengthDoneThisWeek: strengthThisWeek.length,
    weeklyGoal: weeklyStrengthGoal,
    mobilityDoneToday,
    nextSession,
    week,
  }
}
