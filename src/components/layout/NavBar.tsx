import { ChartColumn, ClipboardList, House, Menu, Play, type LucideIcon } from 'lucide-react'
import { useMemo } from 'react'
import { dayOf, parseISODate, toISODate } from '../../lib/dates'
import { buildDashboard, type DashboardSummary } from '../../lib/recommendation'
import { routeHref, type Route } from '../../lib/router'
import { cn } from '../../lib/tones'
import { useAppData } from '../../state/useAppData'
import { useNow } from '../../state/useNow'

type TabName = 'home' | 'routines' | 'progress' | 'more'

const TABS: Array<{ name: TabName; label: string; icon: LucideIcon }> = [
  { name: 'home', label: 'Inicio', icon: House },
  { name: 'routines', label: 'Rutinas', icon: ClipboardList },
  { name: 'progress', label: 'Progreso', icon: ChartColumn },
  { name: 'more', label: 'Más', icon: Menu },
]

/** A qué pestaña pertenece cada ruta (el detalle de rutina vive dentro de "Rutinas"). */
function activeTab(route: Route): TabName {
  if (route.name === 'routine' || route.name === 'exercise' || route.name === 'workout') return 'routines'
  if (route.name === 'more-section') return 'more'
  return route.name
}

/** El botón del centro empieza lo que toca hoy; si ya no hay nada, abre las rutinas. */
function startHref(summary: DashboardSummary): { href: string; label: string } {
  const rec = summary.today
  if (rec.kind === 'strength') {
    const id = rec.preferShort ? 'short' : rec.routineId
    return { href: routeHref({ name: 'workout', routineId: id }), label: 'Empezar el entrenamiento de hoy' }
  }
  if (rec.kind === 'routine') return { href: routeHref({ name: 'workout', routineId: rec.routineId }), label: 'Empezar el entrenamiento de hoy' }
  if (rec.kind === 'light-day' && !summary.mobilityDoneToday) {
    return { href: routeHref({ name: 'workout', routineId: 'mobility' }), label: 'Empezar la movilidad de hoy' }
  }
  return { href: routeHref({ name: 'routines' }), label: 'Elegir una rutina' }
}

function Tab({ name, label, icon: Icon, active }: { name: TabName; label: string; icon: LucideIcon; active: boolean }) {
  return (
    <a
      href={routeHref({ name } as Route)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.1em] transition-colors',
        active ? 'text-bloom-50' : 'text-[#e3b3bb] hover:text-bloom-50',
      )}
    >
      <Icon size={20} strokeWidth={active ? 2.4 : 2} aria-hidden="true" className="md:size-[22px]" />
      {label}
      <i className={cn('block size-1.5 rounded-full', active ? 'bg-peach-500' : 'bg-transparent')} aria-hidden="true" />
    </a>
  )
}

export function NavBar({ route }: { route: Route }) {
  const current = activeTab(route)
  const { data } = useAppData()
  const now = useNow()
  const today = toISODate(dayOf(now))
  // Solo se recalcula cuando cambia el día o los datos, no cada minuto.
  const start = useMemo(() => startHref(buildDashboard(data, parseISODate(today))), [data, today])
  const [first, second, third, fourth] = TABS

  const startButton = (
    <a
      href={start.href}
      aria-label={start.label}
      className="mx-auto flex size-[60px] -translate-y-4 items-center justify-center rounded-full border-[3px] border-bloom-600 bg-cream text-bloom-600 shadow-lift transition hover:bg-blush md:translate-y-0"
    >
      <Play size={22} fill="currentColor" aria-hidden="true" />
    </a>
  )

  return (
    <nav
      aria-label="Navegación principal"
      className={cn(
        // Móvil: barra vino abajo con borde de ondas y el botón de empezar al centro.
        'scallop-top fixed inset-x-0 bottom-0 z-20 bg-bloom-600 pb-[env(safe-area-inset-bottom)]',
        // Escritorio/tablet: riel lateral.
        'md:inset-y-0 md:right-auto md:w-24 md:pb-0 md:pt-8 md:before:hidden',
      )}
    >
      <ul className="mx-auto grid max-w-md grid-cols-[1fr_1fr_76px_1fr_1fr] items-center px-2.5 md:max-w-none md:grid-cols-1 md:gap-3 md:px-0">
        <li>
          <Tab {...first} active={current === first.name} />
        </li>
        <li>
          <Tab {...second} active={current === second.name} />
        </li>
        <li className="md:order-first md:mb-4">{startButton}</li>
        <li>
          <Tab {...third} active={current === third.name} />
        </li>
        <li>
          <Tab {...fourth} active={current === fourth.name} />
        </li>
      </ul>
    </nav>
  )
}
