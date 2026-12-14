import { describe, expect, it } from 'vitest'
import { upcomingSpecialDays } from './specialDays'

describe('upcomingSpecialDays ("Lo que se acerca" en Inicio)', () => {
  it('lista los días del viaje que vienen, empezando mañana', () => {
    const items = upcomingSpecialDays(new Date(2026, 11, 14))
    expect(items.map((item) => item.date)).toEqual(['2026-12-17', '2026-12-18', '2026-12-19'])
    expect(items[0].special.label).toMatch(/^Viaje/)
  })

  it('no avisa de los días de "Fiestas" que siguen el plan normal', () => {
    const items = upcomingSpecialDays(new Date(2026, 11, 21), 10)
    expect(items.map((item) => item.date)).toEqual(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'])
  })

  it('no incluye hoy', () => {
    const items = upcomingSpecialDays(new Date(2026, 11, 17))
    expect(items[0].date).toBe('2026-12-18')
  })
})
