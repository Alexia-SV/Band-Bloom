import { CHALLENGE, type ChallengeProgress } from '../../lib/challenge'
import { parseISODate } from '../../lib/dates'
import { Card } from '../ui/Card'
import { Emoji } from '../ui/Emoji'
import { ProgressBar } from '../ui/ProgressBar'

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(parseISODate(iso)).replace('.', '')

function message(p: ChallengeProgress, streak: number): string {
  if (!p.started) return `Empieza el ${shortDate(CHALLENGE.start)}.`
  if (p.completed) return `¡Lo lograste! ${p.goal} días. Ahora le toca a ${CHALLENGE.next} 💪`
  if (p.restarted) return 'Volver a empezar también es parte del reto. Hoy es el día 1.'
  if (p.today === 'done') return streak >= 2 ? `Hoy ya cuenta. Llevas ${streak} días seguidos 🔥` : 'Hoy ya cuenta ✨'
  if (p.today === 'rest') return 'Hoy es descanso: no suma, pero tampoco rompe el reto 🌙'
  return p.days ? `Hoy toca sumar el día ${p.days + 1}. Diez minutos cuentan.` : 'Hoy es un gran día para empezar.'
}

/** Reto de 60 días: los descansos no suman ni rompen; un día sin nada lo reinicia. */
export function ChallengeCard({ progress, streak }: { progress: ChallengeProgress; streak: number }) {
  const p = progress
  return (
    <Card tone="sage" as="section" className="p-5" aria-labelledby="challenge-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="challenge-title" className="font-bold">
            Reto de {p.goal} días
          </h2>
          <p className="mt-2">
            <span className="text-3xl font-bold tracking-tight">{p.days}</span>{' '}
            <span className="text-sm text-ink-500">de {p.goal} días con ejercicio</span>
          </p>
        </div>
        <Emoji name={p.completed ? 'party-popper' : streak >= 2 ? 'fire' : 'flexed-biceps'} size={36} />
      </div>
      <div className="mt-3">
        <ProgressBar value={p.days} max={p.goal} label={`${p.days} de ${p.goal} días del reto`} />
      </div>
      <p className="mt-3 text-sm font-medium text-ink-700">{message(p, streak)}</p>
      {p.started && !p.completed && (
        <p className="mt-1 text-xs text-ink-500">
          Si no fallas ningún día, terminas el {shortDate(p.endsOn)}. Un descanso marcado no rompe el reto.
        </p>
      )}
    </Card>
  )
}
