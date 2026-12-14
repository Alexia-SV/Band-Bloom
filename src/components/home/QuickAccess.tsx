import type { EmojiName } from '../../data/emoji'
import { routeHref } from '../../lib/router'
import type { RoutineId } from '../../types'
import { Emoji } from '../ui/Emoji'

const SHORTCUTS: Array<{ id: RoutineId; label: string; duration: string; emoji: EmojiName }> = [
  { id: 'mobility', label: 'Movilidad', duration: '7 min', emoji: 'person-in-lotus-position' },
  { id: 'short', label: 'Rutina corta', duration: '10 min', emoji: 'stopwatch' },
  { id: 'mobility-full', label: 'Movilidad completa', duration: '15 min', emoji: 'seedling' },
]

export function QuickAccess() {
  return (
    <section aria-labelledby="quick-access-title">
      <h2 id="quick-access-title" className="mb-3 font-serif text-[19px] font-semibold text-bloom-800 lg:text-[21px]">
        ¿Poco tiempo o poca energía?
      </h2>
      <ul className="grid grid-cols-3 gap-2.5">
        {SHORTCUTS.map(({ id, label, duration, emoji }) => (
          <li key={id}>
            <a
              href={routeHref({ name: 'routine', id })}
              className="box flex h-full min-h-28 flex-col items-center justify-center gap-1.5 p-3 text-center transition hover:bg-ink-100"
            >
              <Emoji name={emoji} size={30} />
              <span className="text-sm font-bold leading-tight text-ink-900">{label}</span>
              <span className="text-xs font-semibold text-ink-500">{duration}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
