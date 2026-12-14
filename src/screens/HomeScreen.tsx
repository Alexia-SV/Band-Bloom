import { UserRound } from 'lucide-react'
import { useMemo } from 'react'
import catSitting from '../assets/cats/gata-calica.svg'
import { ChallengeCard } from '../components/home/ChallengeCard'
import { QuickAccess } from '../components/home/QuickAccess'
import { ReminderBanner } from '../components/home/ReminderBanner'
import { SyncBanner } from '../components/home/SyncBanner'
import { TodayCard } from '../components/home/TodayCard'
import { UpcomingCard } from '../components/home/UpcomingCard'
import { WeekStrip } from '../components/home/WeekStrip'
import { messageForDate } from '../data/messages'
import { dayOf, formatLongDate, parseISODate, toISODate } from '../lib/dates'
import { challengeProgress, exerciseStreak } from '../lib/challenge'
import { buildDashboard } from '../lib/recommendation'
import { routeHref } from '../lib/router'
import { useAppData } from '../state/useAppData'
import { useNow } from '../state/useNow'
import { HeartMark } from '../components/ui/HeartText'

/** Encabezado: gatita, "Band & Bloom" y la fecha, como "Mi Semana". */
function Brand({ date, name }: { date: Date; name: string }) {
  return (
    <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-2.5 lg:hidden">
      <img src={catSitting} alt="" className="h-[68px] w-[62px] object-contain object-bottom" />
      <div className="min-w-0">
        <h1 className="whitespace-nowrap leading-[0.9] text-bloom-800">
          <span className="font-serif text-[29px] font-bold">Band &amp; </span>
          <span className="font-script text-[38px] font-semibold text-bloom-600">Bloom</span>
        </h1>
        <p className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-bloom-600">
          {name ? `Hola, ${name} · ` : ''}
          {formatLongDate(date)}
        </p>
      </div>
      <a
        href={routeHref({ name: 'more-section', section: 'datos' })}
        aria-label="Tu cuenta y sincronización"
        className="inline-flex size-10 items-center justify-center self-start rounded-full border-[1.5px] border-bloom-600 bg-white text-bloom-600 transition hover:bg-ink-100"
      >
        <UserRound size={18} aria-hidden="true" />
      </a>
    </header>
  )
}

/**
 * Encabezado en computadora: el logo ya está en la barra lateral, así que aquí va el saludo
 * y, a la derecha, la frase del día en papelito.
 */
function DesktopGreeting({ date, name, message }: { date: Date; name: string; message: string }) {
  return (
    <header className="hidden items-start gap-x-7 gap-y-5 lg:flex">
      <div className="min-w-0">
        <p className="cap text-bloom-600">{formatLongDate(date)}</p>
        <h1 className="mt-1 leading-none text-bloom-800">
          <span className="font-serif text-[40px] font-bold">{name ? 'Hola, ' : 'Hola'}</span>
          {name && <span className="font-script text-5xl font-semibold text-bloom-600">{name}</span>}
        </h1>
      </div>
      <div className="ml-auto flex max-w-[380px] flex-1 items-start gap-4">
        <p className="note mt-2 flex-1 -rotate-[1.2deg] px-[18px] pb-2.5 pt-3.5 text-[22px]">{message} <HeartMark /></p>
        <a
          href={routeHref({ name: 'more-section', section: 'datos' })}
          aria-label="Tu cuenta y sincronización"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-bloom-600 bg-white text-bloom-600 transition hover:bg-ink-100"
        >
          <UserRound size={18} aria-hidden="true" />
        </a>
      </div>
    </header>
  )
}

export function HomeScreen() {
  const { data, markRestDay, clearRestDay } = useAppData()
  const now = useNow()
  // El día cambia a las 4 a. m.: a las 12:30 a. m. Inicio sigue mostrando el día anterior.
  const today = toISODate(dayOf(now))
  // `day` solo cambia cuando cambia la fecha, así no recalculamos cada minuto.
  const day = useMemo(() => parseISODate(today), [today])
  const summary = useMemo(() => buildDashboard(data, day), [data, day])
  const challenge = useMemo(() => challengeProgress(data, today), [data, today])
  const streak = useMemo(() => exerciseStreak(data, today), [data, today])
  const name = data.preferences.name.trim()

  return (
    <div className="space-y-4">
      <SyncBanner />
      <ReminderBanner />
      <Brand date={day} name={name} />
      <DesktopGreeting date={day} name={name} message={messageForDate(day)} />

      {/* Frase del día en papelito pegado (en computadora va en el encabezado) */}
      <p className="note mx-1.5 !mt-3.5 -rotate-1 px-4 pb-2.5 pt-3.5 text-[21px] lg:hidden">{messageForDate(day)} <HeartMark /></p>

      {/* Teléfono: una columna. Computadora: lo de hoy a la izquierda; reto, lo que viene y atajos a la derecha. */}
      <div className="space-y-4 lg:!mt-11 lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
        <div className="space-y-4 lg:space-y-5">
          <TodayCard
            summary={summary}
            now={day}
            onMarkRest={() => markRestDay(today)}
            onUndoRest={() => clearRestDay(today)}
          />

          <WeekStrip week={summary.week} done={summary.strengthDoneThisWeek} goal={summary.weeklyGoal} />
        </div>

        <div className="space-y-4 lg:space-y-5">
          <ChallengeCard progress={challenge} streak={streak} />

          <UpcomingCard today={day} />

          <QuickAccess />
        </div>
      </div>

      <p className="flex items-center justify-center gap-4 pt-4 font-script text-[28px] text-bloom-600 lg:hidden" aria-hidden="true">
        <span className="h-px w-16 bg-ink-200" />
        pasito a pasito
        <span className="h-px w-16 bg-ink-200" />
      </p>
    </div>
  )
}
