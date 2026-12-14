import type { LucideIcon } from 'lucide-react'
import type { Tone } from '../../types'
import { Card } from '../ui/Card'
import { IconBubble } from '../ui/IconBubble'

interface StatCardProps {
  icon: LucideIcon
  tone: Tone
  value: string
  label: string
}

/** Ícono y número arriba, etiqueta abajo a todo lo ancho para que no se parta en tarjetas angostas. */
export function StatCard({ icon, tone, value, label }: StatCardProps) {
  return (
    <Card className="p-4">
      <p className="flex items-center gap-3">
        <IconBubble icon={icon} tone={tone} size="sm" />
        <span className="font-serif text-[28px] font-semibold leading-tight text-bloom-600 tabular-nums">{value}</span>
      </p>
      <p className="mt-1.5 text-sm font-bold leading-snug text-ink-500">{label}</p>
    </Card>
  )
}
