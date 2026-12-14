import { Heart } from 'lucide-react'
import { useId, useMemo, useState, type ReactNode } from 'react'
import { RoutineCard } from '../components/routines/RoutineCard'
import { RoutineRow } from '../components/routines/RoutineRow'
import { EmptyState } from '../components/ui/EmptyState'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SegmentedTabs } from '../components/ui/SegmentedTabs'
import { getRoutine, ROUTINES } from '../data/routines'
import { capitalize, isInSameWeek, WEEK_ORDER, WEEKDAY_NAME } from '../lib/dates'
import { buildDashboard } from '../lib/recommendation'
import { useAppData } from '../state/useAppData'
import { useIsDesktop } from '../state/useMediaQuery'
import { useDay } from '../state/useNow'
import type { Routine, RoutineId } from '../types'
import { RoutinePreviewScreen } from './RoutinePreviewScreen'

type View = 'week' | 'all' | 'favorites'

const VIEWS: Array<{ value: View; label: string }> = [
  { value: 'week', label: 'Esta semana' },
  { value: 'all', label: 'Todas' },
  { value: 'favorites', label: 'Favoritas' },
]

interface Entry {
  key: string
  routine: Routine
  eyebrow?: string
  doneThisWeek?: boolean
}

/**
 * Lista de rutinas. En el teléfono son tarjetas y cada una abre su pantalla; en computadora la lista va a la
 * izquierda y la rutina elegida (`selectedId`, o la de hoy) se abre a la derecha.
 */
export function RoutinesScreen({ selectedId }: { selectedId?: RoutineId }) {
  const { data } = useAppData()
  const now = useDay()
  const isDesktop = useIsDesktop()
  const [view, setView] = useState<View>('week')
  const panelId = useId()

  const doneThisWeek = useMemo(() => {
    const ids = new Set<RoutineId>()
    for (const session of data.sessions) {
      if (session.status === 'completed' && isInSameWeek(session.date, now)) ids.add(session.routineId)
    }
    return ids
  }, [data.sessions, now])

  // Días del plan con rutina, en orden de la semana: "Lunes → I", "Martes → G"…, "Domingo → estiramiento".
  const plannedDays = WEEK_ORDER.flatMap((day): Array<{ day: typeof day; routineId: RoutineId }> => {
    const slot = data.preferences.plan[day]
    if (slot.type === 'strength') return [{ day, routineId: slot.routineId }]
    if (slot.type === 'stretch') return [{ day, routineId: 'stretch' }]
    return []
  })
  const favorites = ROUTINES.filter((routine) => data.preferences.favoriteRoutineIds.includes(routine.id))

  const entries: Entry[] =
    view === 'week'
      ? [
          ...plannedDays.map(({ day, routineId }) => ({
            key: day,
            routine: getRoutine(routineId),
            eyebrow: capitalize(WEEKDAY_NAME[day]),
            doneThisWeek: doneThisWeek.has(routineId),
          })),
          { key: 'plan-b', routine: getRoutine('mobility-full'), eyebrow: 'Plan B · viajes, fiestas y días difíciles' },
          { key: 'mobility', routine: getRoutine('mobility'), eyebrow: 'Opcional · cualquier día' },
          { key: 'short', routine: getRoutine('short'), eyebrow: 'Para días con poco tiempo' },
        ]
      : (view === 'all' ? ROUTINES : favorites).map((routine) => ({ key: routine.id, routine }))

  // En computadora, sin rutina elegida se abre la de hoy (la del viaje o fiesta, si toca).
  const todayRoutine = useMemo(
    () => (isDesktop && !selectedId ? buildDashboard(data, now).week.find((day) => day.isToday)?.routineId : undefined),
    [isDesktop, selectedId, data, now],
  )
  const selected: RoutineId = selectedId ?? todayRoutine ?? plannedDays[0]?.routineId ?? 'mobility'

  const empty: ReactNode = (
    <EmptyState icon={Heart} tone="rose" title="Aún no tienes favoritas">
      Toca el corazón de cualquier rutina para tenerla a la mano aquí.
    </EmptyState>
  )

  const header = <ScreenHeader title="Rutinas" subtitle="Elige una o deja que Inicio te sugiera la de hoy." cat="sitting" />
  const tabs = <SegmentedTabs label="Ver rutinas" options={VIEWS} value={view} onChange={setView} panelId={panelId} />
  const panelLabel = VIEWS.find((v) => v.value === view)?.label

  if (isDesktop) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid grid-cols-[340px_minmax(0,1fr)] items-start gap-7 xl:grid-cols-[360px_minmax(0,1fr)]">
          <div className="space-y-4">
            {tabs}
            <div id={panelId} role="tabpanel" aria-label={panelLabel}>
              {entries.length > 0 ? (
                <ul className="grid gap-2">
                  {entries.map((entry) => (
                    <li key={entry.key}>
                      <RoutineRow
                        routine={entry.routine}
                        eyebrow={entry.eyebrow}
                        selected={entry.routine.id === selected}
                        doneThisWeek={entry.doneThisWeek}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                empty
              )}
            </div>
          </div>
          <div className="box px-7 pb-7 pt-6">
            <RoutinePreviewScreen key={selected} routineId={selected} embedded />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {header}
      {tabs}
      <div id={panelId} role="tabpanel" aria-label={panelLabel} className="space-y-4">
        {entries.length > 0
          ? entries.map((entry) => (
              <RoutineCard key={entry.key} routine={entry.routine} eyebrow={entry.eyebrow} doneThisWeek={entry.doneThisWeek} />
            ))
          : empty}
      </div>
    </div>
  )
}
