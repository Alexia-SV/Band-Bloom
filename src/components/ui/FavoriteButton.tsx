import { Heart } from 'lucide-react'
import { getRoutine, routineTitle } from '../../data/routines'
import { cn } from '../../lib/tones'
import { useAppData } from '../../state/useAppData'
import type { RoutineId } from '../../types'

export function FavoriteButton({ routineId, className }: { routineId: RoutineId; className?: string }) {
  const { data, toggleFavorite } = useAppData()
  const isFavorite = data.preferences.favoriteRoutineIds.includes(routineId)
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(routineId)}
      aria-pressed={isFavorite}
      aria-label={`Favorita: ${routineTitle(getRoutine(routineId))}`}
      className={cn(
        'inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-bloom-600 bg-white transition hover:bg-ink-100',
        className,
      )}
    >
      <Heart
        size={20}
        aria-hidden="true"
        className={isFavorite ? 'fill-bloom-600 text-bloom-600' : 'text-bloom-600'}
      />
    </button>
  )
}
