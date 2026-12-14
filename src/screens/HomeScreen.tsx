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

/** Encabezado: gatita, "Band & Bloom" y la fecha, como "Mi Semana". */
function Brand({ date, name }: { date: Date; name: string }) {
  return (
    <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-2.5">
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

      {/* Frase del día en papelito pegado */}
      <p className="note mx-1.5 !mt-3.5 -rotate-1 px-4 pb-2.5 pt-3.5 text-[21px]">{messageForDate(day)} ♥</p>

      <TodayCard
        summary={summary}
        now={day}
        onMarkRest={() => markRestDay(today)}
        onUndoRest={() => clearRestDay(today)}
      />

      <WeekStrip week={summary.week} done={summary.strengthDoneThisWeek} goal={summary.weeklyGoal} />

      <ChallengeCard progress={challenge} streak={streak} />

      <UpcomingCard today={day} />

      <QuickAccess />

      <p className="flex items-center justify-center gap-4 pt-4 font-script text-[28px] text-bloom-600" aria-hidden="true">
        <span className="h-px w-16 bg-ink-200" />
        pasito a pasito
        <span className="h-px w-16 bg-ink-200" />
      </p>
    </div>
  )
}
