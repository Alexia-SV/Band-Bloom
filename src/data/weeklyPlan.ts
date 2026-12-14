import type { WeeklyPlan } from '../types'

/** Plan inicial: tres días de fuerza con descanso entre cada uno. */
export const DEFAULT_WEEKLY_PLAN: WeeklyPlan = {
  mon: { type: 'strength', routineId: 'a' },
  tue: { type: 'mobility-optional' },
  wed: { type: 'strength', routineId: 'b' },
  thu: { type: 'mobility-optional' },
  fri: { type: 'strength', routineId: 'c' },
  sat: { type: 'mobility-optional' },
  sun: { type: 'rest' },
}

export const DEFAULT_WEEKLY_STRENGTH_GOAL = 3

/**
 * Plan diario de nov 2026 (piernas → tren superior → cardio → cuerpo completo → core → glúteos → movilidad).
 * Ya no se ofrece; se guarda para reconocerlo y pasarlo al plan nuevo.
 */
export const PREVIOUS_DAILY_PLAN: WeeklyPlan = {
  mon: { type: 'strength', routineId: 'a' },
  tue: { type: 'strength', routineId: 'b' },
  wed: { type: 'strength', routineId: 'd' },
  thu: { type: 'strength', routineId: 'c' },
  fri: { type: 'strength', routineId: 'f' },
  sat: { type: 'strength', routineId: 'e' },
  sun: { type: 'mobility-optional' },
}

/**
 * Plan diario (dic 2026): un día caminadora y al siguiente fuerza, con más tren superior que piernas
 * (la caminadora ya trabaja piernas y glúteos). El jueves queda glúteos para no perder fuerza de pierna,
 * y el domingo es de estiramiento.
 */
export const DAILY_WEEKLY_PLAN: WeeklyPlan = {
  mon: { type: 'strength', routineId: 'i' },
  tue: { type: 'strength', routineId: 'g' },
  wed: { type: 'strength', routineId: 'j' },
  thu: { type: 'strength', routineId: 'e' },
  fri: { type: 'strength', routineId: 'i' },
  sat: { type: 'strength', routineId: 'h' },
  sun: { type: 'stretch' },
}

export const DAILY_WEEKLY_GOAL = 6
