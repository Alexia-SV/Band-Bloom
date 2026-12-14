import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import catBlack from '../../assets/cats/gata-negra-asoma.svg'
import catSleep from '../../assets/cats/gata-calica-dormida.svg'
import catSitting from '../../assets/cats/gata-calica.svg'
import { goBack, type Route } from '../../lib/router'

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  /** Si se indica, muestra el botón de regresar (va aquí si no hay pantalla previa). */
  backTo?: Route
  /** Botón o enlace opcional a la derecha (por ejemplo, favoritos o ajustes). */
  action?: ReactNode
  /** Gatita decorativa a la derecha del título (solo en pantallas sin botón de regresar). */
  cat?: 'sitting' | 'sleep' | 'black'
}

const CATS = {
  sitting: { src: catSitting, className: 'h-[68px] w-[62px]' },
  sleep: { src: catSleep, className: 'h-[59px] w-[92px]' },
  black: { src: catBlack, className: 'h-9 w-16' },
}

export function ScreenHeader({ title, subtitle, backTo, action, cat }: ScreenHeaderProps) {
  const titleBlock = (
    <div className="min-w-0">
      <h1 className="font-serif text-[30px] font-semibold leading-tight text-bloom-800">{title}</h1>
      {subtitle && <p className="mt-1.5 font-hand text-[22px] leading-tight text-bloom-600">{subtitle}</p>}
    </div>
  )

  // Sin botón de regresar, la acción va a la derecha del título (como el engrane de "Más" en el mockup).
  if (!backTo) {
    return (
      <header className="flex items-start justify-between gap-3">
        {titleBlock}
        {action ?? (cat && <img src={CATS[cat].src} alt="" className={`shrink-0 self-end ${CATS[cat].className}`} />)}
      </header>
    )
  }

  return (
    <header className="space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => goBack(backTo)}
          aria-label="Regresar"
          className="inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-bloom-600 bg-white text-bloom-600 transition hover:bg-ink-100"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        {action}
      </div>
      {titleBlock}
    </header>
  )
}
