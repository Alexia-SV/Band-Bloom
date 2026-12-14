import { ChartColumn, ClipboardList, House, Menu, Play, type LucideIcon } from 'lucide-react'
import { useMemo } from 'react'
import catSitting from '../../assets/cats/gata-calica.svg'
import catSleep from '../../assets/cats/gata-calica-dormida.svg'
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

/** El botón de empezar abre lo que toca hoy; si ya no hay nada, abre las rutinas. */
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

function useStart() {
  const { data } = useAppData()
  const now = useNow()
  const today = toISODate(dayOf(now))
  // Solo se recalcula cuando cambia el día o los datos, no cada minuto.
  return useMemo(() => startHref(buildDashboard(data, parseISODate(today))), [data, today])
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
      <Icon size={20} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
      {label}
      <i className={cn('block size-1.5 rounded-full', active ? 'bg-peach-500' : 'bg-transparent')} aria-hidden="true" />
    </a>
  )
}

/** Teléfono: barra vino abajo con borde de ondas y el botón de empezar al centro. */
function BottomBar({ current }: { current: TabName }) {
  const start = useStart()
  const [first, second, third, fourth] = TABS
  return (
    <nav
      aria-label="Navegación principal"
      className="scallop-top fixed inset-x-0 bottom-0 z-20 bg-bloom-600 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-[1fr_1fr_76px_1fr_1fr] items-center px-2.5">
        <li>
          <Tab {...first} active={current === first.name} />
        </li>
        <li>
          <Tab {...second} active={current === second.name} />
        </li>
        <li>
          <a
            href={start.href}
            aria-label={start.label}
            className="mx-auto flex size-[60px] -translate-y-4 items-center justify-center rounded-full border-[3px] border-bloom-600 bg-cream text-bloom-600 shadow-lift transition hover:bg-blush"
          >
            <Play size={22} fill="currentColor" aria-hidden="true" />
          </a>
        </li>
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

/**
 * Tablet y computadora: barra lateral vino con borde de ondas a la derecha.
 * En tablet es angosta (ícono sobre texto); desde 1024 px se ensancha con el logo y las gatitas.
 */
function SideRail({ current }: { current: TabName }) {
  const start = useStart()
  return (
    <aside className="scallop-right fixed inset-y-0 left-0 z-20 hidden w-24 flex-col gap-6 bg-bloom-600 px-3 py-8 text-bloom-50 md:flex lg:w-[248px] lg:gap-[22px] lg:px-5 lg:pb-6 lg:pt-[26px]">
      <a href={routeHref({ name: 'home' })} className="hidden items-end gap-2 text-bloom-50 lg:flex">
        <img src={catSitting} alt="" className="h-[55px] w-[50px] object-contain object-bottom" />
        <span className="whitespace-nowrap leading-[0.9]">
          <span className="font-serif text-2xl font-bold">Band &amp; </span>
          <span className="font-script text-[32px] font-semibold text-[#f5c9cf]">Bloom</span>
        </span>
      </a>

      <a
        href={start.href}
        aria-label={start.label}
        className={cn(
          'mx-auto flex size-[60px] items-center justify-center rounded-full border-[3px] border-bloom-600 bg-cream text-bloom-600 shadow-lift transition hover:bg-blush',
          'lg:mx-0 lg:h-12 lg:w-full lg:gap-2 lg:border-0 lg:px-[18px] lg:text-[13px] lg:font-extrabold lg:uppercase lg:tracking-[0.08em]',
        )}
      >
        <Play size={22} fill="currentColor" aria-hidden="true" className="lg:size-[15px]" />
        <span className="hidden lg:inline" aria-hidden="true">
          Empezar hoy
        </span>
      </a>

      <nav aria-label="Navegación principal">
        <ul className="grid gap-3 lg:gap-1">
          {TABS.map(({ name, label, icon: Icon }) => {
            const active = current === name
            return (
              <li key={name}>
                <a
                  href={routeHref({ name } as Route)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-14 flex-col items-center justify-center gap-1 rounded-[14px] text-[11px] font-extrabold uppercase tracking-[0.1em] transition-colors',
                    'lg:min-h-[46px] lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-[12.5px] lg:tracking-[0.12em]',
                    active ? 'text-bloom-50 lg:bg-[#8e2a3a]' : 'text-[#e3b3bb] hover:text-bloom-50 lg:hover:bg-[#8e2a3a]/60',
                  )}
                >
                  <Icon size={20} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                  {label}
                  <i
                    aria-hidden="true"
                    className={cn('block size-1.5 rounded-full lg:ml-auto lg:size-[7px]', active ? 'bg-peach-500' : 'bg-transparent')}
                  />
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-auto hidden gap-2.5 lg:grid" aria-hidden="true">
        <img src={catSleep} alt="" className="h-[59px] w-[92px]" />
        <p className="font-hand text-2xl leading-none text-[#f5c9cf]">pasito a pasito</p>
      </div>
    </aside>
  )
}

export function NavBar({ route }: { route: Route }) {
  const current = activeTab(route)
  return (
    <>
      <BottomBar current={current} />
      <SideRail current={current} />
    </>
  )
}
