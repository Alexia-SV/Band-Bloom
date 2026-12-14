import type { Tone } from '../types'

/** Clases completas (no concatenadas) para que Tailwind las detecte al compilar. */
export const TONE_STYLES: Record<Tone, { card: string; bubble: string; icon: string; text: string }> = {
  peach: {
    card: 'bg-peach-100',
    bubble: 'bg-peach-100',
    icon: 'text-peach-700',
    text: 'text-peach-700',
  },
  lavender: {
    card: 'bg-blush',
    bubble: 'bg-blush',
    icon: 'text-bloom-700',
    text: 'text-bloom-700',
  },
  sky: {
    card: 'bg-sky-100',
    bubble: 'bg-sky-100',
    icon: 'text-sky-700',
    text: 'text-sky-700',
  },
  sage: {
    card: 'bg-sage-100',
    bubble: 'bg-sage-100',
    icon: 'text-sage-700',
    text: 'text-sage-700',
  },
  rose: {
    card: 'bg-rose-100',
    bubble: 'bg-rose-100',
    icon: 'text-rose-700',
    text: 'text-rose-700',
  },
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

/** Color del chip de equipo: liga rosa en rosa, mochila y caminadora en naranja, lo demás neutro. */
export function gearTone(item: string): string {
  const text = item.toLowerCase()
  if (text.includes('rosa')) return 'bg-rose-100 text-rose-700'
  if (text.includes('morada')) return 'bg-sky-100 text-sky-700'
  if (text.includes('mochila') || text.includes('mancuerna') || text.includes('caminadora')) return 'bg-peach-100 text-peach-700'
  return 'bg-ink-100 text-ink-700'
}
