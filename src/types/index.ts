/** Fecha local en formato 'YYYY-MM-DD' (sin hora ni zona horaria). */
export type ISODate = string

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

/**
 * Rutinas de entrenamiento: A piernas · B tren superior · C cuerpo completo ·
 * D cardio sin saltos · E glúteos · F core · G superior empujar · H superior jalar ·
 * I caminadora subidas · J caminadora paseo largo · K hotel con mancuernas.
 * Todas cuentan para la meta semanal.
 */
export type StrengthRoutineId = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k'
/** `stretch` = estiramiento de domingo; `mobility-full` = movilidad completa (plan B de días difíciles). */
export type RoutineId = StrengthRoutineId | 'short' | 'mobility' | 'stretch' | 'mobility-full'
export type RoutineKind = 'strength' | 'short' | 'mobility'

/** Color de acento de cada tarjeta, alineado con los tokens de diseño. */
export type Tone = 'peach' | 'lavender' | 'sky' | 'sage' | 'rose'

/** Qué toca un día de la semana según el plan. */
export type PlanSlot =
  | { type: 'strength'; routineId: StrengthRoutineId }
  | { type: 'mobility-optional' }
  /** Estiramiento completo (por ejemplo, el domingo). */
  | { type: 'stretch' }
  | { type: 'rest' }

export type WeeklyPlan = Record<WeekdayKey, PlanSlot>

export type ExerciseKind = 'strength' | 'mobility' | 'warmup'

export interface Exercise {
  id: string
  name: string
  nameEn?: string
  kind: ExerciseKind
  /** Qué es y para qué sirve, en una o dos frases. */
  description: string
  muscles: string[]
  equipment: string[]
  /** Qué liga usar (o "Sin liga"). */
  band: string
  startingSets: number
  /** Repeticiones o duración: "8–12", "30 s por lado"… */
  target: string
  rest?: string
  steps: string[]
  safety: string[]
  mistakes: string[]
  easier: string
  progression: string
  beginnerFriendly: boolean
  /** Etiqueta corta del equipo cuando no es una liga: "Mochila o mancuernas", "Caminadora". */
  gear?: string
}

export interface RoutineItem {
  exerciseId: string
  sets: number
  /** Objetivo legible: "8–12", "6–8 por lado", "1 min"… */
  target: string
  /** Liga para este ejercicio en esta rutina, si es distinta de la del ejercicio. */
  band?: 'pink' | 'purple' | 'none'
  /** Indicación para hacerlo más intenso: "Baja en 3 s", "Pausa 2 s arriba"… */
  cue?: string
}

/** Grupo principal que trabaja una rutina; sirve para no repetir el mismo dos días seguidos. */
export type RoutineFocus = 'legs' | 'upper' | 'full' | 'cardio' | 'core' | 'mobility'

export interface Routine {
  id: RoutineId
  kind: RoutineKind
  /** Letra que se muestra en las rutinas de fuerza (A, B, C). */
  letter?: string
  name: string
  durationLabel: string
  muscleGroups: string[]
  equipment: string[]
  focus: RoutineFocus
  tone: Tone
  items: RoutineItem[]
  /** Sin descansos entre series (caminadora: el calentamiento y el enfriamiento van incluidos). */
  continuous?: boolean
  /** Una frase de para qué es la rutina (se muestra en la vista previa). */
  about?: string
}

export interface CompletedSet {
  exerciseId: string
  setNumber: number
  completedAt: string
}

export interface WorkoutSession {
  id: string
  routineId: RoutineId
  date: ISODate
  startedAt: string
  endedAt: string
  /** Solo 'completed' cuenta como sesión terminada en el progreso. */
  status: 'completed' | 'ended-early'
  completedSets: CompletedSet[]
  note?: string
}

/** 'full' = rutinas de 15–25 min; 'short' = rutina corta de 10 min. */
export type PreferredSession = 'full' | 'short'

export interface UserPreferences {
  /** Opcional; solo se usa para el saludo. */
  name: string
  weeklyStrengthGoal: number
  plan: WeeklyPlan
  /**
   * 2 = conoce las rutinas A–F. 3 = conoce caminadora, tren superior con mochila y estiramiento (dic 2026).
   * Los planes de antes que seguían el plan diario pasan una sola vez al plan nuevo.
   */
  planVersion?: 2 | 3
  preferredSession: PreferredSession
  favoriteRoutineIds: RoutineId[]
  /** false hasta terminar (o saltar) la configuración inicial. */
  onboardingCompleted: boolean
  /** Plan para principiantes: las primeras dos semanas se priorizan técnica y 1–2 series. */
  beginnerPlan: boolean
  /** Día en que empezó el plan para principiantes (para saber cuándo terminan las dos semanas). */
  beginnerPlanStartedOn?: ISODate
}

export type ReminderMessageId = 'care' | 'small-step' | 'energy' | 'custom'

/** Hora local en formato 'HH:MM' (24 horas). */
export type TimeOfDay = string

export interface ReminderSettings {
  /** Aviso dentro de la app al abrirla después de la hora elegida. */
  enabled: boolean
  time: TimeOfDay
  messageId: ReminderMessageId
  customMessage: string
  /** Días en que aplica el recordatorio. */
  days: WeekdayKey[]
  /** Último día en que se cerró el aviso con "Ahora no". */
  lastDismissedOn?: ISODate
}

export interface PersonalNote {
  id: string
  createdAt: string
  text: string
}

export interface AppData {
  version: 1
  preferences: UserPreferences
  sessions: WorkoutSession[]
  /** Días que la persona marcó como descanso. */
  restDays: ISODate[]
  notes: PersonalNote[]
  reminders: ReminderSettings
}
