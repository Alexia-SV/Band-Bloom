import { upcomingSpecialDays } from '../../data/specialDays'
import { getRoutine } from '../../data/routines'
import { parseISODate } from '../../lib/dates'
import type { ISODate } from '../../types'

const MONTH = new Intl.DateTimeFormat('es-MX', { month: 'short' })

function whenText(today: Date, date: ISODate): string {
  const days = Math.round((parseISODate(date).getTime() - today.getTime()) / 86_400_000)
  if (days === 1) return 'mañana'
  return `en ${days} días`
}

/** "Lo que se acerca", como en Mi Semana. */
export function UpcomingCard({ today }: { today: Date }) {
  const items = upcomingSpecialDays(today)
  if (items.length === 0) return null
  return (
    <section className="rounded-card bg-blush px-4 py-3.5" aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" className="mb-1 font-serif text-[19px] font-semibold text-bloom-800 lg:text-[21px]">
        Lo que se acerca
      </h2>
      <ul>
        {items.map(({ date, special }) => {
          const d = parseISODate(date)
          const routine = special.routineId ? getRoutine(special.routineId) : null
          return (
            <li key={date} className="flex items-center gap-3 border-t border-dashed border-ink-200 py-2 first:border-t-0">
              <span className="w-[38px] shrink-0 text-center leading-none text-bloom-600">
                <small className="block text-[10px] font-extrabold uppercase tracking-[0.1em]">{MONTH.format(d).replace('.', '')}</small>
                <b className="font-serif text-xl font-semibold">{d.getDate()}</b>
              </span>
              <span className="grid min-w-0 flex-1 leading-tight">
                <b className="text-sm font-extrabold">{special.label}</b>
                {routine && (
                  <span className="text-[12.5px] text-ink-500">
                    {routine.name} · {routine.durationLabel}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-[11px] font-extrabold uppercase tracking-[0.06em] text-bloom-600">{whenText(today, date)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
