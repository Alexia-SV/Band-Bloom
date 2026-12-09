import { CloudOff, LogIn, RefreshCw } from 'lucide-react'
import { routeHref } from '../../lib/router'
import { useAppData } from '../../state/useAppData'
import { Card } from '../ui/Card'

/**
 * Aviso en Inicio cuando los entrenamientos no llegan a la nube: sin cuenta no se palomea Mi Semana
 * ni se actualiza el widget del iPhone.
 */
export function SyncBanner() {
  const { account, syncNow } = useAppData()
  if (account.email && account.status !== 'offline') return null

  if (!account.email) {
    return (
      <Card tone="peach" as="section" className="flex gap-3 p-4" aria-label="Sin cuenta">
        <LogIn size={20} className="mt-0.5 shrink-0 text-peach-700" aria-hidden="true" />
        <div className="text-sm text-ink-700">
          <p className="font-semibold">No has entrado a tu cuenta en este dispositivo</p>
          <p className="mt-0.5">
            Tus entrenamientos se guardan solo aquí: no se palomean en Mi Semana ni cuentan en el widget.
          </p>
          <a href={routeHref({ name: 'more-section', section: 'datos' })} className="mt-2 inline-block font-semibold text-bloom-700 underline">
            Entrar con tu cuenta de Mi Semana
          </a>
        </div>
      </Card>
    )
  }

  return (
    <Card tone="peach" as="section" className="flex gap-3 p-4" aria-label="Sin conexión">
      <CloudOff size={20} className="mt-0.5 shrink-0 text-peach-700" aria-hidden="true" />
      <div className="text-sm text-ink-700">
        <p className="font-semibold">Sin conexión con la nube</p>
        <p className="mt-0.5">Tus entrenamientos se suben y se palomean en Mi Semana en cuanto vuelva el internet.</p>
        <button type="button" onClick={syncNow} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-bloom-700 underline">
          <RefreshCw size={14} aria-hidden="true" /> Reintentar ahora
        </button>
      </div>
    </Card>
  )
}
