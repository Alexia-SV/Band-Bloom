import { CalendarDays, ChevronLeft, ChevronRight, Dumbbell, Hourglass, Moon, Sprout, Timer } from 'lucide-react'
import { useId, useMemo, useState, type ReactNode } from 'react'
import { ActivityLegend } from '../components/progress/ActivityMarker'
import { ActivityCalendar } from '../components/progress/ActivityCalendar'
import { ConsistencyChart } from '../components/progress/ConsistencyChart'
import { SessionHistory } from '../components/progress/SessionHistory'
import { StatCard } from '../components/progress/StatCard'
import { Card } from '../components/ui/Card'
import catFace from '../assets/cats/gata-calica-cara.svg'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SegmentedTabs } from '../components/ui/SegmentedTabs'
import { addDays, capitalize, parseISODate, startOfWeek, toISODate, weekDates } from '../lib/dates'
import {
  activityByDate,
  completedSessions,
  monthGrid,
  periodStats,
  sessionHistory,
  weeklyStrengthCounts,
} from '../lib/progress'
import { useAppData } from '../state/useAppData'
import { useDay } from '../state/useNow'

type View = 'week' | 'month' | 'total'

const VIEWS: Array<{ value: View; label: string }> = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
  { value: 'total', label: 'Total' },
]

function monthLabel(year: number, month: number): string {
  return capitalize(new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' }).format(new Date(year, month, 1)))
}

function Encouragement() {
  return (
    <div className="rounded-card bg-chalk p-[7px]">
      <div className="flex items-center gap-3 rounded-[13px] border-[1.5px] border-dashed border-[#8c6f6a] px-3.5 py-3 text-bloom-50">
        <p className="min-w-0 flex-1">
          <strong className="block font-hand text-[26px] font-medium leading-none">¡Vas muy bien!</strong>
          <span className="mt-1 block text-[12.5px] text-chalk-soft">La constancia también se construye con pasos pequeños.</span>
        </p>
        <img src={catFace} alt="" className="h-[38px] w-[54px] shrink-0" />
      </div>
    </div>
  )
}

/** Teléfono: todo en una columna. Computadora: calendario y números a la izquierda, constancia e historial a la derecha. */
function TwoColumns({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="space-y-5 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
      <div className="space-y-5">{left}</div>
      <div className="space-y-5">{right}</div>
    </div>
  )
}

export function ProgressScreen() {
  const { data } = useAppData()
  const now = useDay()
  const today = toISODate(now)
  const [view, setView] = useState<View>('week')
  // Mes visible en la vista "Mes": desplazamiento respecto al mes actual (0 = este mes).
  const [monthOffset, setMonthOffset] = useState(0)
  const panelId = useId()

  const activity = useMemo(() => activityByDate(data), [data])
  const hasAnySession = completedSessions(data).length > 0
  const goal = data.preferences.weeklyStrengthGoal

  const weekStart = toISODate(startOfWeek(now))
  const weekEnd = toISODate(addDays(startOfWeek(now), 6))
  const week = periodStats(data, weekStart, weekEnd)

  const shown = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1)
  const monthStart = toISODate(shown)
  const monthEnd = toISODate(new Date(shown.getFullYear(), shown.getMonth() + 1, 0))
  const month = periodStats(data, monthStart, monthEnd)

  const total = periodStats(data)
  const firstSession = completedSessions(data)
    .map((session) => session.date)
    .sort()[0]

  return (
    <div className="space-y-5">
      <ScreenHeader title="Mi progreso" subtitle="Solo lo que realmente hiciste, sin números inventados." cat="sleep" />

      <div className="lg:max-w-md">
        <SegmentedTabs label="Periodo" options={VIEWS} value={view} onChange={setView} panelId={panelId} />
      </div>

      <div id={panelId} role="tabpanel" aria-label={VIEWS.find((v) => v.value === view)?.label} className="space-y-5">
        {view === 'week' && (
          <TwoColumns
            left={
              <>
                <Card as="section" className="space-y-4 p-5" aria-labelledby="week-calendar-title">
                  <h2 id="week-calendar-title" className="font-serif font-semibold text-lg text-bloom-800">
                    Semana del {parseISODate(weekStart).getDate()} al {parseISODate(weekEnd).getDate()}
                  </h2>
                  <ActivityCalendar rows={[weekDates(now)]} activity={activity} today={today} label="Actividad de esta semana" />
                  <ActivityLegend />
                </Card>

                <div className="grid grid-cols-2 gap-3">
                  <StatCard
                    icon={Dumbbell}
                    tone="lavender"
                    value={`${week.strength + week.short}/${goal}`}
                    label="Rutinas de fuerza"
                  />
                  <StatCard
                    icon={Sprout}
                    tone="sage"
                    value={String(week.mobility)}
                    label="Sesiones de movilidad"
                  />
                </div>

                {week.strength + week.short + week.mobility > 0 && <Encouragement />}
              </>
            }
            right={
              <>
                <ConsistencyChart weeks={weeklyStrengthCounts(data, now)} goal={goal} />

                <SessionHistory
                  sessions={sessionHistory(data, weekStart, weekEnd)}
                  emptyText="Cuando completes una rutina esta semana, aparecerá aquí."
                />
              </>
            }
          />
        )}

        {view === 'month' && (
          <TwoColumns
            left={
              <>
                <Card as="section" className="space-y-4 p-5" aria-labelledby="month-title">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setMonthOffset((offset) => offset - 1)}
                      aria-label="Mes anterior"
                      className="inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-ink-200 bg-white text-bloom-600 transition hover:bg-ink-100"
                    >
                      <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <h2 id="month-title" className="font-serif font-semibold text-lg text-bloom-800" aria-live="polite">
                      {monthLabel(shown.getFullYear(), shown.getMonth())}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setMonthOffset((offset) => offset + 1)}
                      disabled={monthOffset >= 0}
                      aria-label="Mes siguiente"
                      className="inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-ink-200 bg-white text-bloom-600 transition hover:bg-ink-100 disabled:opacity-30 disabled:hover:bg-white"
                    >
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>
                  </div>
                  <ActivityCalendar
                    rows={monthGrid(shown.getFullYear(), shown.getMonth())}
                    activity={activity}
                    today={today}
                    label={`Actividad de ${monthLabel(shown.getFullYear(), shown.getMonth())}`}
                  />
                  <ActivityLegend />
                </Card>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <StatCard icon={Dumbbell} tone="lavender" value={String(month.strength)} label="Rutinas de fuerza" />
                  <StatCard icon={Timer} tone="rose" value={String(month.short)} label="Rutinas cortas" />
                  <StatCard icon={Sprout} tone="sage" value={String(month.mobility)} label="Movilidad" />
                  <StatCard icon={Moon} tone="lavender" value={String(month.restDays)} label="Descansos marcados" />
                </div>
              </>
            }
            right={
              <SessionHistory
                sessions={sessionHistory(data, monthStart, monthEnd)}
                emptyText="No hay entrenamientos registrados en este mes."
              />
            }
          />
        )}

        {view === 'total' && (
          <TwoColumns
            left={
              <>
                <div className="grid grid-cols-2 gap-3">
                  <StatCard icon={Dumbbell} tone="lavender" value={String(total.strength + total.short)} label="Sesiones de fuerza" />
                  <StatCard icon={Sprout} tone="sage" value={String(total.mobility)} label="Sesiones de movilidad" />
                  <StatCard icon={Hourglass} tone="peach" value={`${total.minutes}`} label="Minutos en movimiento" />
                  <StatCard
                    icon={CalendarDays}
                    tone="sky"
                    value={
                      firstSession
                        ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' })
                            .format(parseISODate(firstSession))
                            .replace('.', '')
                        : '—'
                    }
                    label="Primera sesión"
                  />
                </div>

                {hasAnySession && <Encouragement />}
              </>
            }
            right={
              <SessionHistory
                sessions={sessionHistory(data)}
                emptyText="Cuando completes tu primera rutina, tu historial empezará aquí."
              />
            }
          />
        )}
      </div>
    </div>
  )
}
