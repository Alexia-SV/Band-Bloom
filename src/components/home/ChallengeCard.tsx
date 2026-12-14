import catBlack from '../../assets/cats/gata-negra-asoma.svg'
import { CHALLENGE, type ChallengeProgress } from '../../lib/challenge'
import { parseISODate } from '../../lib/dates'
import { cn } from '../../lib/tones'
import { HeartText } from '../ui/HeartText'

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(parseISODate(iso)).replace('.', '')

function message(p: ChallengeProgress, streak: number): string {
  if (!p.started) return `Empieza el ${shortDate(CHALLENGE.start)}.`
  if (p.completed) return `¡Lo lograste! ${p.goal} días. Ahora le toca a ${CHALLENGE.next} ♥`
  if (p.restarted) return 'Volver a empezar también es parte del reto. Hoy es el día 1.'
  if (p.today === 'done') return streak >= 2 ? `Hoy ya cuenta. Llevas ${streak} días seguidos.` : 'Hoy ya cuenta ♥'
  if (p.today === 'rest') return 'Hoy es descanso: no suma, pero tampoco rompe el reto.'
  return p.days ? `Hoy toca sumar el día ${p.days + 1}. Diez minutos cuentan.` : 'Hoy es un gran día para empezar.'
}

/** Reto de 60 días en la tarjeta vino: los descansos no suman ni rompen; un día sin nada lo reinicia. */
export function ChallengeCard({ progress, streak }: { progress: ChallengeProgress; streak: number }) {
  const p = progress
  const todayPending = p.started && !p.completed && p.today !== 'done'
  return (
    <section className="relative mt-8 rounded-card bg-bloom-600 px-[18px] py-4 text-bloom-50 lg:mt-0 lg:px-[22px] lg:py-[18px]" aria-labelledby="challenge-title">
      <img src={catBlack} alt="" className="pointer-events-none absolute -top-[27px] left-[22px] h-7 w-[50px]" />
      <div className="flex items-baseline gap-2">
        <h2 id="challenge-title" className="font-serif text-[19px] font-semibold lg:text-[21px]">
          Reto de {p.goal} días
        </h2>
        {p.started && !p.completed && <span className="ml-auto text-xs opacity-85">termina el {shortDate(p.endsOn)}</span>}
      </div>
      <p className="mb-0.5 mt-2 flex items-baseline gap-1.5">
        <b className="font-serif text-[46px] font-semibold leading-none tabular-nums">{p.days}</b>
        <span className="text-[15px] opacity-80">de {p.goal} días con ejercicio</span>
        {streak >= 2 && (
          <em className="ml-auto whitespace-nowrap rounded-full bg-[#8e2a3a] px-2.5 py-0.5 text-xs font-bold not-italic">
            racha de {streak}
          </em>
        )}
      </p>
      <div
        role="progressbar"
        aria-label={`${p.days} de ${p.goal} días del reto`}
        aria-valuemin={0}
        aria-valuemax={p.goal}
        aria-valuenow={p.days}
        className="mt-3 grid grid-cols-30 gap-[3px]"
      >
        {Array.from({ length: p.goal }, (_, i) => (
          <i
            key={i}
            className={cn(
              'block h-[9px] rounded-full',
              i < p.days ? 'bg-bloom-50' : i === p.days && todayPending ? 'border border-dashed border-bloom-50' : 'bg-bloom-500',
            )}
          />
        ))}
      </div>
      <p className="mt-3 font-hand text-xl leading-tight"><HeartText text={message(p, streak)} /></p>
      {p.started && !p.completed && (
        <p className="mt-1 text-xs opacity-80">Movilidad y estiramiento también suman. Un descanso marcado no rompe el reto.</p>
      )}
    </section>
  )
}
