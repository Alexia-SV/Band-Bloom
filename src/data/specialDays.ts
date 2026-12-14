import { addDays, toISODate } from '../lib/dates'
import type { ISODate, RoutineId } from '../types'

/** Un día fuera de lo normal (viaje, fiestas): cambia lo que toca o agrega un plan B. */
export interface SpecialDay {
  /** Etiqueta corta: "Viaje", "Navidad". */
  label: string
  /** Qué hacer y cómo, en una o dos frases. */
  note: string
  /** Rutina de ese día. Sin ella se sigue el plan de la semana. */
  routineId?: RoutineId
  /** Plan B si el día se complica (cuenta igual para el reto). */
  fallback?: RoutineId
}

const TRIP: Record<ISODate, SpecialDay> = {
  '2026-12-17': {
    label: 'Viaje · día de ida',
    routineId: 'mobility-full',
    note:
      'Hoy solo movilidad completa (15 min) en el cuarto, para soltar el cuerpo después del camino. Si llegas con energía y el gimnasio está abierto, súmale 20 min de caminadora suave.',
  },
  '2026-12-18': {
    label: 'Viaje · gimnasio',
    routineId: 'i',
    fallback: 'mobility-full',
    note:
      'Subidas en la caminadora del gimnasio. Si la caminadora no tiene inclinación, en cada subida camina a 6–6.5 km/h, rápido pero sin correr.',
  },
  '2026-12-19': {
    label: 'Viaje · gimnasio',
    routineId: 'k',
    fallback: 'mobility-full',
    note:
      'Tren superior con las mancuernas del gimnasio. Si no hay, usa tus ligas (empácalas, no pesan): remo sentada, press de hombros con liga y lagartijas apoyada en una banca.',
  },
  '2026-12-20': {
    label: 'Viaje · regreso',
    routineId: 'stretch',
    fallback: 'mobility-full',
    note: 'Estiramiento de domingo en la mañana, antes de salir. Regresas en la noche: no hace falta más.',
  },
}

/** Del 23 de diciembre al 2 de enero: la rutina del día si puedes; si no, movilidad completa. */
const HOLIDAYS = { from: '2026-12-23' as ISODate, to: '2027-01-02' as ISODate }

/** Días de fiesta en que solo toca movilidad. */
const MOBILITY_ONLY: Record<ISODate, string> = {
  '2026-12-24': 'Nochebuena',
  '2026-12-25': 'Navidad',
  '2026-12-31': 'Fin de año',
  '2027-01-01': 'Año Nuevo',
}

export function getSpecialDay(date: ISODate): SpecialDay | null {
  if (TRIP[date]) return TRIP[date]
  if (MOBILITY_ONLY[date]) {
    return {
      label: MOBILITY_ONLY[date],
      routineId: 'mobility-full',
      note: 'Hoy toca nada más movilidad: 15 minutos, sin equipo, donde estés. Cuenta para tu reto.',
    }
  }
  if (date >= HOLIDAYS.from && date <= HOLIDAYS.to) {
    return {
      label: 'Fiestas',
      fallback: 'mobility-full',
      note: 'Si puedes, haz la rutina de hoy. Si el día se complica, la movilidad completa de 15 minutos también cuenta para tu reto.',
    }
  }
  return null
}

export interface UpcomingSpecialDay {
  date: ISODate
  special: SpecialDay
}

/** Días especiales (viaje, fechas de solo movilidad) que vienen en las próximas 3 semanas. */
export function upcomingSpecialDays(today: Date, limit = 3): UpcomingSpecialDay[] {
  const found: UpcomingSpecialDay[] = []
  for (let i = 1; i <= 21 && found.length < limit; i++) {
    const date = toISODate(addDays(today, i))
    const special = getSpecialDay(date)
    // "Fiestas" a secas sigue el plan normal: no hace falta avisar.
    if (special && special.label !== 'Fiestas') found.push({ date, special })
  }
  return found
}
