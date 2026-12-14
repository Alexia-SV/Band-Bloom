import { Flower2, Leaf, Timer, type LucideIcon } from 'lucide-react'
import { routeHref } from '../../lib/router'
import type { RoutineId, Tone } from '../../types'
import { IconBubble } from '../ui/IconBubble'

const SHORTCUTS: Array<{ id: RoutineId; label: string; duration: string; icon: LucideIcon; tone: Tone }> = [
  { id: 'mobility', label: 'Movilidad', duration: '7 min', icon: Leaf, tone: 'sage' },
  { id: 'short', label: 'Rutina corta', duration: '10 min', icon: Timer, tone: 'peach' },
  { id: 'mobility-full', label: 'Movilidad completa', duration: '15 min', icon: Flower2, tone: 'lavender' },
]

export function QuickAccess() {
  return (
    <section aria-labelledby="quick-access-title">
      <h2 id="quick-access-title" className="mb-3 font-serif text-[19px] font-semibold text-bloom-800 lg:text-[21px]">
        ¿Poco tiempo o poca energía?
      </h2>
      <ul className="grid grid-cols-3 gap-2.5">
        {SHORTCUTS.map(({ id, label, duration, icon, tone }) => (
          <li key={id}>
            <a
              href={routeHref({ name: 'routine', id })}
              className="box flex h-full min-h-28 flex-col items-center justify-center gap-1.5 p-3 text-center transition hover:bg-ink-100"
            >
              <IconBubble icon={icon} tone={tone} size="md" />
              <span className="text-sm font-bold leading-tight text-ink-900">{label}</span>
              <span className="text-xs font-semibold text-ink-500">{duration}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
