import { describe, expect, it } from 'vitest'
import type { AppData, ISODate, WorkoutSession } from '../types'
import { challengeProgress, countsAsExercise, exerciseStreak } from './challenge'
import { createDefaultAppData } from './storage'

const set = { exerciseId: 'plank', setNumber: 1, completedAt: '2026-12-10T05:00:00Z' }
function session(date: ISODate, status: WorkoutSession['status'] = 'completed', sets = 1): WorkoutSession {
  return {
    id: `s-${date}-${status}`,
    routineId: 'a',
    date,
    startedAt: `${date}T05:00:00Z`,
    endedAt: `${date}T05:20:00Z`,
    status,
    completedSets: Array.from({ length: sets }, () => set),
  } as WorkoutSession
}
function data(sessions: WorkoutSession[], restDays: ISODate[] = []): AppData {
  return { ...createDefaultAppData(), sessions, restDays }
}

describe('countsAsExercise', () => {
  it('cuenta lo completado y lo terminado antes con alguna serie', () => {
    expect(countsAsExercise(session('2026-12-08'))).toBe(true)
    expect(countsAsExercise(session('2026-12-08', 'ended-early', 2))).toBe(true)
    expect(countsAsExercise(session('2026-12-08', 'ended-early', 0))).toBe(false)
  })
})

describe('challengeProgress', () => {
  it('antes de empezar no cuenta nada', () => {
    const p = challengeProgress(data([session('2026-12-05')]), '2026-12-06')
    expect(p.started).toBe(false)
    expect(p.days).toBe(0)
  })

  it('cuenta días con ejercicio desde el 7 dic; un descanso no suma ni rompe', () => {
    const d = data([session('2026-12-06'), session('2026-12-07'), session('2026-12-09')], ['2026-12-08'])
    const p = challengeProgress(d, '2026-12-10')
    expect(p.days).toBe(2)
    expect(p.today).toBe('pending')
    expect(p.remaining).toBe(58)
    // Hoy falta: si lo hace hoy y no falla, termina 57 días después de hoy.
    expect(p.endsOn).toBe('2027-02-05')
  })

  it('un día sin nada reinicia el reto', () => {
    const p = challengeProgress(data([session('2026-12-07'), session('2026-12-09')]), '2026-12-10')
    expect(p.days).toBe(1)
    const p2 = challengeProgress(data([session('2026-12-07')]), '2026-12-10')
    expect(p2.days).toBe(0)
    expect(p2.restarted).toBe(true)
  })

  it('hoy hecho cuenta y termina al llegar a 60', () => {
    const sessions = Array.from({ length: 60 }, (_, i) => {
      const d = new Date(Date.UTC(2026, 11, 7 + i))
      return session(d.toISOString().slice(0, 10) as ISODate)
    })
    const p = challengeProgress(data(sessions), '2027-02-04')
    expect(p.today).toBe('done')
    expect(p.days).toBe(60)
    expect(p.completed).toBe(true)
  })
})

describe('exerciseStreak', () => {
  it('días seguidos con ejercicio, incluye hoy si ya entrenó', () => {
    const d = data([session('2026-12-08'), session('2026-12-09')])
    expect(exerciseStreak(d, '2026-12-09')).toBe(2)
    expect(exerciseStreak(d, '2026-12-10')).toBe(2)
    expect(exerciseStreak(d, '2026-12-11')).toBe(0)
    expect(exerciseStreak(data([]), '2026-12-11')).toBe(0)
  })
})
