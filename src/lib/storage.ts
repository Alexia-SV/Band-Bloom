import { CUSTOM_MESSAGE_MAX_LENGTH, DEFAULT_REMINDERS } from '../data/reminders'
import { isRoutineId, isStrengthRoutineId } from '../data/routines'
import {
  DAILY_WEEKLY_GOAL,
  DAILY_WEEKLY_PLAN,
  DEFAULT_WEEKLY_PLAN,
  DEFAULT_WEEKLY_STRENGTH_GOAL,
  PREVIOUS_DAILY_PLAN,
} from '../data/weeklyPlan'
import type {
  AppData,
  PersonalNote,
  PlanSlot,
  ReminderSettings,
  RoutineId,
  UserPreferences,
  WeekdayKey,
  WeeklyPlan,
  WorkoutSession,
} from '../types'
import { isISODate, WEEK_ORDER } from './dates'

export const STORAGE_KEY = 'band-and-bloom:data'

export type LoadProblem = 'none' | 'corrupted' | 'unavailable'

export interface LoadResult {
  data: AppData
  problem: LoadProblem
}

export function createDefaultAppData(): AppData {
  return {
    version: 1,
    preferences: {
      name: '',
      weeklyStrengthGoal: DEFAULT_WEEKLY_STRENGTH_GOAL,
      plan: { ...DEFAULT_WEEKLY_PLAN },
      planVersion: 3,
      preferredSession: 'full',
      favoriteRoutineIds: [],
      onboardingCompleted: false,
      beginnerPlan: true,
    },
    sessions: [],
    restDays: [],
    notes: [],
    reminders: { ...DEFAULT_REMINDERS, days: [...DEFAULT_REMINDERS.days] },
  }
}

/** localStorage puede lanzar error (modo privado, almacenamiento bloqueado). */
function getStorage(): Storage | null {
  try {
    const storage = window.localStorage
    const probe = `${STORAGE_KEY}:probe`
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    return storage
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function sanitizeSlot(value: unknown): PlanSlot | null {
  if (!isRecord(value)) return null
  if (value.type === 'rest' || value.type === 'mobility-optional' || value.type === 'stretch') return { type: value.type }
  if (value.type === 'strength' && typeof value.routineId === 'string' && isStrengthRoutineId(value.routineId)) {
    return { type: 'strength', routineId: value.routineId }
  }
  return null
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export function isTimeOfDay(value: unknown): value is string {
  return typeof value === 'string' && TIME_PATTERN.test(value)
}

function sanitizeReminders(value: unknown): ReminderSettings {
  const defaults = createDefaultAppData().reminders
  if (!isRecord(value)) return defaults
  const messageIds = ['care', 'small-step', 'energy', 'custom'] as const
  const days = Array.isArray(value.days)
    ? WEEK_ORDER.filter((day) => (value.days as unknown[]).includes(day))
    : defaults.days
  return {
    enabled: typeof value.enabled === 'boolean' ? value.enabled : defaults.enabled,
    time: isTimeOfDay(value.time) ? value.time : defaults.time,
    messageId: messageIds.find((id) => id === value.messageId) ?? defaults.messageId,
    customMessage:
      typeof value.customMessage === 'string' ? value.customMessage.slice(0, CUSTOM_MESSAGE_MAX_LENGTH) : '',
    days: days as WeekdayKey[],
    ...(isISODate(value.lastDismissedOn) ? { lastDismissedOn: value.lastDismissedOn } : {}),
  }
}

/** ¿Es un plan hecho antes de las rutinas D, E y F (solo usa A, B y C)? */
function isOldPlan(planVersion: unknown, plan: WeeklyPlan): boolean {
  if (planVersion === 2 || planVersion === 3) return false
  return WEEK_ORDER.every((day) => {
    const slot = plan[day]
    return slot.type !== 'strength' || slot.routineId === 'a' || slot.routineId === 'b' || slot.routineId === 'c'
  })
}

const samePlan = (a: WeeklyPlan, b: WeeklyPlan) => WEEK_ORDER.every((day) => JSON.stringify(a[day]) === JSON.stringify(b[day]))

/**
 * ¿Pasa al plan diario nuevo (caminadora + fuerza)? Los planes de solo A, B y C y el plan diario de
 * noviembre sin cambios, una sola vez. Un plan que la persona armó a mano se respeta.
 */
function movesToDailyPlan(planVersion: unknown, plan: WeeklyPlan): boolean {
  if (planVersion === 3) return false
  return isOldPlan(planVersion, plan) || samePlan(plan, PREVIOUS_DAILY_PLAN)
}

function sanitizePreferences(value: unknown, hasHistory: boolean): UserPreferences {
  const defaults = createDefaultAppData().preferences
  if (!isRecord(value)) return defaults

  const plan = { ...defaults.plan } as WeeklyPlan
  if (isRecord(value.plan)) {
    for (const day of WEEK_ORDER) {
      plan[day] = sanitizeSlot(value.plan[day]) ?? defaults.plan[day]
    }
  }

  // Los planes de antes pasan una sola vez al plan diario. Se hace al leer (aquí y con lo que llega de la
  // nube), así cada dispositivo llega a lo mismo sin pisar lo que el otro tenga guardado.
  const toDaily = isRecord(value.plan) && movesToDailyPlan(value.planVersion, plan)
  const goal = value.weeklyStrengthGoal
  const favorites = Array.isArray(value.favoriteRoutineIds)
    ? value.favoriteRoutineIds.filter((id): id is RoutineId => typeof id === 'string' && isRoutineId(id))
    : []
  const savedGoal =
    typeof goal === 'number' && Number.isInteger(goal) && goal >= 1 && goal <= 7 ? goal : defaults.weeklyStrengthGoal
  return {
    name: typeof value.name === 'string' ? value.name.slice(0, 40) : '',
    weeklyStrengthGoal: toDaily ? Math.max(savedGoal, DAILY_WEEKLY_GOAL) : savedGoal,
    plan: toDaily ? { ...DAILY_WEEKLY_PLAN } : plan,
    planVersion: 3,
    preferredSession: value.preferredSession === 'short' ? 'short' : 'full',
    favoriteRoutineIds: [...new Set(favorites)],
    // Datos guardados antes de existir el onboarding: si ya hay historial, no lo volvemos a pedir.
    onboardingCompleted: typeof value.onboardingCompleted === 'boolean' ? value.onboardingCompleted : hasHistory,
    beginnerPlan: typeof value.beginnerPlan === 'boolean' ? value.beginnerPlan : defaults.beginnerPlan,
    ...(isISODate(value.beginnerPlanStartedOn) ? { beginnerPlanStartedOn: value.beginnerPlanStartedOn } : {}),
  }
}

function sanitizeSession(value: unknown): WorkoutSession | null {
  if (!isRecord(value)) return null
  const { id, routineId, date, startedAt, endedAt, status, completedSets, note } = value
  if (typeof id !== 'string' || typeof routineId !== 'string' || !isRoutineId(routineId)) return null
  if (!isISODate(date) || typeof startedAt !== 'string' || typeof endedAt !== 'string') return null
  if (status !== 'completed' && status !== 'ended-early') return null

  const sets = Array.isArray(completedSets)
    ? completedSets.filter(
        (set): set is WorkoutSession['completedSets'][number] =>
          isRecord(set) &&
          typeof set.exerciseId === 'string' &&
          typeof set.setNumber === 'number' &&
          typeof set.completedAt === 'string',
      )
    : []

  return {
    id,
    routineId,
    date,
    startedAt,
    endedAt,
    status,
    completedSets: sets,
    ...(typeof note === 'string' && note ? { note } : {}),
  }
}

function sanitizeNote(value: unknown): PersonalNote | null {
  if (!isRecord(value)) return null
  const { id, createdAt, text } = value
  if (typeof id !== 'string' || typeof createdAt !== 'string' || typeof text !== 'string' || !text.trim()) return null
  return { id, createdAt, text }
}

/** Valida datos guardados; descarta lo inválido en vez de romper la app. */
export function sanitizeAppData(value: unknown): AppData | null {
  if (!isRecord(value) || value.version !== 1) return null
  const sessions = Array.isArray(value.sessions)
    ? value.sessions.map(sanitizeSession).filter((s): s is WorkoutSession => s !== null)
    : []
  const restDays = Array.isArray(value.restDays) ? [...new Set(value.restDays.filter(isISODate))] : []
  const notes = Array.isArray(value.notes)
    ? value.notes.map(sanitizeNote).filter((n): n is PersonalNote => n !== null)
    : []
  return {
    version: 1,
    preferences: sanitizePreferences(value.preferences, sessions.length > 0),
    sessions,
    restDays,
    notes,
    reminders: sanitizeReminders(value.reminders),
  }
}

export function loadAppData(): LoadResult {
  const storage = getStorage()
  if (!storage) return { data: createDefaultAppData(), problem: 'unavailable' }

  const raw = storage.getItem(STORAGE_KEY)
  if (raw === null) return { data: createDefaultAppData(), problem: 'none' }

  try {
    const data = sanitizeAppData(JSON.parse(raw))
    if (data) return { data, problem: 'none' }
  } catch {
    // JSON inválido: se maneja abajo.
  }

  // Guardamos una copia de lo que no se pudo leer para no perderlo.
  try {
    storage.setItem(`${STORAGE_KEY}:backup-${Date.now()}`, raw)
  } catch {
    // Si tampoco se puede respaldar, seguimos con datos nuevos.
  }
  return { data: createDefaultAppData(), problem: 'corrupted' }
}

/** Borra todo lo que la app guardó en este navegador (datos y respaldos). */
export function clearAllAppData(): void {
  try {
    const keys: string[] = []
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)
      if (key?.startsWith(STORAGE_KEY)) keys.push(key)
    }
    keys.forEach((key) => window.localStorage.removeItem(key))
  } catch {
    // Si el almacenamiento no está disponible, no hay nada que borrar.
  }
}

/** Devuelve false si no se pudo guardar (por ejemplo, almacenamiento lleno o bloqueado). */
export function saveAppData(data: AppData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
