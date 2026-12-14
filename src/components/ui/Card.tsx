import type { ReactNode } from 'react'
import { cn, TONE_STYLES } from '../../lib/tones'
import type { Tone } from '../../types'

interface CardProps {
  tone?: Tone | 'white'
  className?: string
  children: ReactNode
  as?: 'div' | 'section' | 'article' | 'figure'
  'aria-labelledby'?: string
}

export function Card({ tone = 'white', className, children, as: Tag = 'div', ...rest }: CardProps) {
  // Blanca: caja con contorno vino, como Mi Semana. Con color: fondo suave sin contorno.
  const toneClass = tone === 'white' ? 'box' : cn('rounded-card', TONE_STYLES[tone].card)
  return (
    <Tag className={cn(toneClass, className)} {...rest}>
      {children}
    </Tag>
  )
}
