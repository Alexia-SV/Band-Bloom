import { ILLUSTRATIONS, type Illustration, type IllustrationProp } from '../../data/illustrations'
import {
  computeJoints,
  figurePoints,
  jointAt,
  lerp,
  translateJoints,
  type Joints,
  type Point,
  type SideJoints,
} from '../../lib/figure'

// Paleta de las ilustraciones: ropa deportiva en tonos de la app, piel cálida y tenis claros.
// Las extremidades del lado lejano van un tono más oscuro para dar profundidad.
const COLORS = {
  skin: '#f0c19f',
  skinFar: '#d9a07e',
  hair: '#2a1a1c',
  top: '#6e1423', // vino (top deportivo)
  leggings: '#4a3a38', // ink-700
  leggingsFar: '#2a1a1c', // ink-900
  shoe: '#ffffff',
  shoeEdge: '#cfb9b3',
  band: '#f38aa7', // liga rosa
  bandShine: '#ffd6e2',
  prop: '#ebdcd6',
  propDark: '#cfb9b3',
  mat: '#d3dab4', // olivo claro
  arrow: '#e8893a', // naranja
  weight: '#5c4a47',
  belt: '#4a3a38',
  floor: '#e6d2cb',
  shadow: '#4a0b16',
}

const VIEW_W = 220
const VIEW_H = 190
const FLOOR_Y = 176

interface Layout {
  frames: Joints[]
  /** Transformación común a las dos posturas para que no "salten" al alternar. */
  transform: string
  scale: number
  bounds: { minX: number; maxX: number; minY: number }
}

function propExtents(prop: IllustrationProp, j: Joints): Point[] {
  if (prop.type === 'wall') {
    const at = jointAt(j, prop.at)
    return [{ x: at.x + 16, y: at.y }]
  }
  if (prop.type === 'chair') {
    const at = jointAt(j, prop.at)
    return prop.behind ? [{ x: at.x - 36, y: at.y - 34 }] : [{ x: at.x + 36, y: 0 }]
  }
  if (prop.type === 'circle') {
    const at = jointAt(j, prop.at)
    return [
      { x: at.x - prop.r - 4, y: at.y - prop.r - 4 },
      { x: at.x + prop.r + 4, y: at.y + prop.r + 4 },
    ]
  }
  if (prop.type === 'treadmill') {
    // Banda más larga que el paso y consola al frente, a la altura del pecho.
    const feet = [j.near.toe.x, j.far.toe.x, j.near.ankle.x, j.far.ankle.x]
    return [
      { x: Math.min(...feet) - 18, y: 0 },
      { x: Math.max(...feet) + 34, y: j.neck.y - 6 },
    ]
  }
  if (prop.type === 'weights') {
    return [j.near.hand, j.far.hand].flatMap((h) => [
      { x: h.x - 10, y: h.y - 10 },
      { x: h.x + 10, y: h.y + 10 },
    ])
  }
  return []
}

/** Calcula las dos posturas, las apoya en el piso y encuadra ambas con la misma escala. */
function layoutIllustration(illustration: Illustration): Layout {
  const frames = illustration.frames.map((pose) => {
    let joints = computeJoints(pose)
    const anchor = jointAt(joints, illustration.anchor)
    joints = translateJoints(joints, -anchor.x, 0)
    // Apoyar en el piso: el punto más bajo (con su grosor) toca y = 0.
    const lowest = Math.max(...figurePoints(joints).map(({ p, r }) => p.y + r))
    return translateJoints(joints, 0, -lowest)
  })

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  for (const joints of frames) {
    const points = [
      ...figurePoints(joints).flatMap(({ p, r }) => [
        { x: p.x - r, y: p.y - r },
        { x: p.x + r, y: p.y + r },
      ]),
      ...illustration.props.flatMap((prop) => propExtents(prop, joints)),
    ]
    for (const p of points) {
      minX = Math.min(minX, p.x)
      maxX = Math.max(maxX, p.x)
      minY = Math.min(minY, p.y)
    }
  }
  const width = maxX - minX
  const height = -minY
  const scale = Math.min(1.15, (VIEW_W - 24) / width, (FLOOR_Y - 10) / height)
  const centerX = (minX + maxX) / 2
  const transform = `translate(${VIEW_W / 2 - centerX * scale} ${FLOOR_Y}) scale(${scale})`
  return { frames, transform, scale, bounds: { minX, maxX, minY } }
}

function segment(a: Point, b: Point, color: string, width: number) {
  return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={width} strokeLinecap="round" />
}

/** Pierna con leggings y tenis (el tenis lleva un borde para que se distinga del fondo). */
function Leg({ s, far }: { s: SideJoints; far: boolean }) {
  const leggings = far ? COLORS.leggingsFar : COLORS.leggings
  return (
    <>
      {segment(s.hip, s.knee, leggings, 13)}
      {segment(s.knee, s.ankle, leggings, 11)}
      {segment(s.ankle, s.toe, COLORS.shoeEdge, 10)}
      {segment(s.ankle, s.toe, COLORS.shoe, 7)}
    </>
  )
}

/** Brazo: manga corta del top en el hombro y el resto en tono de piel. */
function Arm({ s, far }: { s: SideJoints; far: boolean }) {
  const skin = far ? COLORS.skinFar : COLORS.skin
  return (
    <>
      <polyline
        points={`${s.shoulder.x},${s.shoulder.y} ${s.elbow.x},${s.elbow.y} ${s.hand.x},${s.hand.y}`}
        fill="none"
        stroke={skin}
        strokeWidth={8.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={s.hand.x} cy={s.hand.y} r={4.6} fill={skin} />
    </>
  )
}

/** Cabeza con cabello y coleta. La cara mira hacia el frente del cuerpo. */
function Head({ j, front }: { j: Joints; front: boolean }) {
  const ux = j.head.x - j.neck.x
  const uy = j.head.y - j.neck.y
  const length = Math.hypot(ux, uy) || 1
  const up = { x: ux / length, y: uy / length }
  // De lado, "frente" es perpendicular a la dirección cuello → cabeza.
  const forward = { x: -up.y, y: up.x }
  const at = (dx: number, dy: number) => ({ x: j.head.x + forward.x * dx + up.x * dy, y: j.head.y + forward.y * dx + up.y * dy })

  if (front) {
    const bun = at(0, 12)
    const cap = at(0, 2.5)
    return (
      <>
        {segment(j.neck, j.head, COLORS.skin, 8)}
        <circle cx={bun.x} cy={bun.y} r={5.5} fill={COLORS.hair} />
        <circle cx={cap.x} cy={cap.y} r={11.5} fill={COLORS.hair} />
        <circle cx={j.head.x} cy={j.head.y + 1} r={9.6} fill={COLORS.skin} />
      </>
    )
  }

  const cap = at(-2.5, 1.5)
  const face = at(1.8, -0.8)
  const ponytail = at(-12.5, 0)
  const nose = at(10, -1.5)
  return (
    <>
      {segment(j.neck, j.head, COLORS.skin, 8)}
      <ellipse
        cx={ponytail.x}
        cy={ponytail.y}
        rx={4}
        ry={7}
        transform={`rotate(${(Math.atan2(up.y, up.x) * 180) / Math.PI + 90} ${ponytail.x} ${ponytail.y})`}
        fill={COLORS.hair}
      />
      <circle cx={cap.x} cy={cap.y} r={11.2} fill={COLORS.hair} />
      <circle cx={face.x} cy={face.y} r={9.4} fill={COLORS.skin} />
      <circle cx={nose.x} cy={nose.y} r={2.2} fill={COLORS.skin} />
    </>
  )
}

function Torso({ j, front }: { j: Joints; front: boolean }) {
  const spine = `M ${j.pelvis.x} ${j.pelvis.y} Q ${j.spineControl.x} ${j.spineControl.y} ${j.neck.x} ${j.neck.y}`
  // Cintura de los leggings: el primer tramo del torso desde la pelvis.
  const waist = lerp(j.pelvis, j.neck, 0.22)
  if (front) {
    return (
      <>
        <path d={spine} fill="none" stroke={COLORS.top} strokeWidth={22} strokeLinecap="round" />
        {segment(j.near.shoulder, j.far.shoulder, COLORS.top, 13)}
        {segment(j.near.hip, j.far.hip, COLORS.leggings, 15)}
        {segment(j.pelvis, waist, COLORS.leggings, 22)}
      </>
    )
  }
  return (
    <>
      <path d={spine} fill="none" stroke={COLORS.top} strokeWidth={18} strokeLinecap="round" />
      {segment(j.pelvis, waist, COLORS.leggings, 18)}
    </>
  )
}

/** Orden de dibujo: lado lejano → torso y cabeza → pierna cercana. El brazo cercano se dibuja al final. */
function Body({ j, front }: { j: Joints; front: boolean }) {
  return (
    <>
      <Arm s={j.far} far={!front} />
      <Leg s={j.far} far={!front} />
      <Torso j={j} front={front} />
      <Head j={j} front={front} />
      <Leg s={j.near} far={false} />
    </>
  )
}

/** Silueta clara de una postura (para mostrar desde dónde viene el movimiento). */
function Ghost({ j }: { j: Joints }) {
  const color = '#d9a0a8'
  const limb = (s: SideJoints) => (
    <polyline
      points={[s.shoulder, s.elbow, s.hand].map((p) => `${p.x},${p.y}`).join(' ')}
      fill="none"
      stroke={color}
      strokeWidth={8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
  const leg = (s: SideJoints) => (
    <polyline
      points={[s.hip, s.knee, s.ankle, s.toe].map((p) => `${p.x},${p.y}`).join(' ')}
      fill="none"
      stroke={color}
      strokeWidth={11}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
  return (
    <g opacity={0.55}>
      {limb(j.far)}
      {leg(j.far)}
      <path
        d={`M ${j.pelvis.x} ${j.pelvis.y} Q ${j.spineControl.x} ${j.spineControl.y} ${j.neck.x} ${j.neck.y}`}
        fill="none"
        stroke={color}
        strokeWidth={17}
        strokeLinecap="round"
      />
      <circle cx={j.head.x} cy={j.head.y} r={10.5} fill={color} />
      {leg(j.near)}
      {limb(j.near)}
    </g>
  )
}

/** Sombra suave en el piso bajo los puntos de apoyo. */
function Shadow({ j }: { j: Joints }) {
  const contacts = [j.near.ankle, j.near.toe, j.far.ankle, j.far.toe, j.near.knee, j.far.knee, j.near.hand, j.far.hand, j.head, j.pelvis, j.neck]
    .filter((p) => p.y > -14)
    .map((p) => p.x)
  if (contacts.length === 0) return null
  const minX = Math.min(...contacts)
  const maxX = Math.max(...contacts)
  return <ellipse cx={(minX + maxX) / 2} cy={0} rx={(maxX - minX) / 2 + 16} ry={4} fill={COLORS.shadow} opacity={0.1} />
}

function BackgroundProps({ props, j, bounds }: { props: IllustrationProp[]; j: Joints; bounds: Layout['bounds'] }) {
  return (
    <>
      {props.map((prop, index) => {
        if (prop.type === 'wall') {
          const at = jointAt(j, prop.at)
          return <rect key={index} x={at.x + 5} y={bounds.minY - 40} width={11} height={-bounds.minY + 40} rx={2} fill={COLORS.prop} />
        }
        if (prop.type === 'chair' && prop.behind) {
          // Silla detrás: las manos van en la orilla del asiento y el respaldo queda atrás.
          const at = jointAt(j, prop.at)
          const x = at.x + 6
          const seatY = at.y + 5
          return (
            <g key={index} stroke={COLORS.propDark} strokeWidth={5} strokeLinecap="round" fill="none">
              <line x1={x} y1={seatY} x2={x} y2={0} />
              <line x1={x} y1={seatY} x2={x - 30} y2={seatY} />
              <line x1={x - 30} y1={seatY - 34} x2={x - 30} y2={0} />
            </g>
          )
        }
        if (prop.type === 'chair') {
          const at = jointAt(j, prop.at)
          const x = at.x + 4
          const seatY = Math.min(-44, at.y + 30)
          return (
            <g key={index} stroke={COLORS.propDark} strokeWidth={5} strokeLinecap="round" fill="none">
              <line x1={x} y1={at.y - 2} x2={x} y2={0} />
              <line x1={x} y1={seatY} x2={x + 30} y2={seatY} />
              <line x1={x + 30} y1={seatY} x2={x + 30} y2={0} />
            </g>
          )
        }
        if (prop.type === 'treadmill') {
          // La consola queda en el borde derecho del encuadre (calculado con las dos posturas).
          const postX = bounds.maxX - 6
          const topY = bounds.minY + 4
          return (
            <g key={index}>
              <rect x={bounds.minX - 4} y={-1} width={postX - bounds.minX + 10} height={9} rx={4.5} fill={COLORS.belt} />
              <line x1={postX} y1={4} x2={postX - 4} y2={topY + 10} stroke={COLORS.propDark} strokeWidth={6} strokeLinecap="round" />
              <rect x={postX - 18} y={topY} width={22} height={11} rx={3} fill={COLORS.propDark} />
              <line x1={postX - 6} y1={topY + 24} x2={postX - 30} y2={topY + 28} stroke={COLORS.propDark} strokeWidth={4} strokeLinecap="round" />
            </g>
          )
        }
        if (prop.type === 'mat') {
          return <rect key={index} x={bounds.minX - 6} y={-3} width={bounds.maxX - bounds.minX + 12} height={6} rx={3} fill={COLORS.mat} />
        }
        return null
      })}
    </>
  )
}

function ForegroundProps({ props, j, front }: { props: IllustrationProp[]; j: Joints; front: boolean }) {
  return (
    <>
      {props.map((prop, index) => {
        if (prop.type === 'band-knees') {
          const near = lerp(j.near.hip, j.near.knee, 0.82)
          const far = lerp(j.far.hip, j.far.knee, 0.82)
          if (front) {
            return (
              <line key={index} x1={near.x + 5} y1={near.y} x2={far.x - 5} y2={far.y} stroke={COLORS.band} strokeWidth={5} strokeLinecap="round" />
            )
          }
          const angle = (Math.atan2(j.near.knee.y - j.near.hip.y, j.near.knee.x - j.near.hip.x) * 180) / Math.PI
          return (
            <ellipse
              key={index}
              cx={near.x}
              cy={near.y}
              rx={4}
              ry={9}
              transform={`rotate(${angle} ${near.x} ${near.y})`}
              fill="none"
              stroke={COLORS.band}
              strokeWidth={4}
            />
          )
        }
        if (prop.type === 'band-feet-hands') {
          const foot = (s: SideJoints) => lerp(s.ankle, s.toe, 0.4)
          return (
            <g key={index} stroke={COLORS.band} strokeWidth={3.5} strokeLinecap="round">
              <line x1={foot(j.near).x} y1={foot(j.near).y} x2={j.near.hand.x} y2={j.near.hand.y} />
              {front && <line x1={foot(j.far).x} y1={foot(j.far).y} x2={j.far.hand.x} y2={j.far.hand.y} />}
            </g>
          )
        }
        if (prop.type === 'band-hands') {
          return (
            <line
              key={index}
              x1={j.near.hand.x}
              y1={j.near.hand.y}
              x2={j.far.hand.x}
              y2={j.far.hand.y}
              stroke={COLORS.band}
              strokeWidth={5}
              strokeLinecap="round"
            />
          )
        }
        if (prop.type === 'weights') {
          // Mancuerna perpendicular al antebrazo, centrada en la mano.
          const dumbbell = (s: SideJoints, key: string) => {
            const dx = s.hand.x - s.elbow.x
            const dy = s.hand.y - s.elbow.y
            const len = Math.hypot(dx, dy) || 1
            const px = (-dy / len) * 9
            const py = (dx / len) * 9
            return (
              <g key={key} stroke={COLORS.weight} strokeLinecap="round">
                <line x1={s.hand.x - px} y1={s.hand.y - py} x2={s.hand.x + px} y2={s.hand.y + py} strokeWidth={3.5} />
                <line x1={s.hand.x - px * 1.1} y1={s.hand.y - py * 1.1} x2={s.hand.x - px * 0.7} y2={s.hand.y - py * 0.7} strokeWidth={9} />
                <line x1={s.hand.x + px * 0.7} y1={s.hand.y + py * 0.7} x2={s.hand.x + px * 1.1} y2={s.hand.y + py * 1.1} strokeWidth={9} />
              </g>
            )
          }
          return (
            <g key={index}>
              {dumbbell(j.far, 'far')}
              {dumbbell(j.near, 'near')}
            </g>
          )
        }
        if (prop.type === 'circle') {
          const c = jointAt(j, prop.at)
          const r = prop.r
          // Arco de 300° con punta de flecha.
          const start = { x: c.x + r * Math.cos(-0.5), y: c.y + r * Math.sin(-0.5) }
          const end = { x: c.x + r * Math.cos(-1.4), y: c.y + r * Math.sin(-1.4) }
          return (
            <g key={index} fill="none" stroke={COLORS.arrow} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d={`M ${start.x} ${start.y} A ${r} ${r} 0 1 1 ${end.x} ${end.y}`} strokeDasharray="5 4" />
              <path d={`M ${end.x - 5} ${end.y - 3} L ${end.x} ${end.y} L ${end.x - 2} ${end.y + 6}`} />
            </g>
          )
        }
        return null
      })}
    </>
  )
}

interface ExerciseFigureProps {
  exerciseId: string
  /** Postura a mostrar (0 = inicio, 1 = movimiento). */
  frame: 0 | 1
  className?: string
  /** Texto alternativo; si no se indica, la imagen es decorativa. */
  label?: string
  /** Dibuja las dos posturas y alterna entre ellas con transición suave (para la animación). */
  crossfade?: boolean
  /** En la postura de movimiento, muestra detrás una silueta clara de la postura inicial. */
  ghost?: boolean
}

/** Dibujo de la postura de un ejercicio. Si no hay ilustración, muestra un respaldo neutro. */
export function ExerciseFigure({ exerciseId, frame, className, label, crossfade = false, ghost = false }: ExerciseFigureProps) {
  const illustration = ILLUSTRATIONS[exerciseId]
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const }

  if (!illustration) {
    return (
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className={className} {...a11y}>
        <line x1={20} y1={FLOOR_Y} x2={VIEW_W - 20} y2={FLOOR_Y} stroke={COLORS.floor} strokeWidth={2} />
        <circle cx={110} cy={70} r={14} fill={COLORS.propDark} />
        <line x1={110} y1={86} x2={110} y2={140} stroke={COLORS.propDark} strokeWidth={16} strokeLinecap="round" />
      </svg>
    )
  }

  const layout = layoutIllustration(illustration)
  const front = illustration.frames[0].view === 'front'

  const renderFrame = (index: 0 | 1) => {
    const j = layout.frames[index]
    return (
      <g key={index} style={crossfade ? { opacity: frame === index ? 1 : 0, transition: 'opacity 450ms ease' } : undefined}>
        <BackgroundProps props={illustration.props} j={j} bounds={layout.bounds} />
        <Shadow j={j} />
        {ghost && index === 1 && !crossfade && <Ghost j={layout.frames[0]} />}
        <Body j={j} front={front} />
        <ForegroundProps props={illustration.props} j={j} front={front} />
        {/* El brazo cercano va al final para quedar delante de la liga y del torso. */}
        <Arm s={j.near} far={false} />
      </g>
    )
  }

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className={className} {...a11y}>
      {/* Círculo de fondo suave, como un "spot" detrás de la figura. */}
      <circle cx={VIEW_W / 2} cy={FLOOR_Y - 72} r={74} fill="#ffffff" opacity={0.55} />
      <line x1={14} y1={FLOOR_Y} x2={VIEW_W - 14} y2={FLOOR_Y} stroke={COLORS.floor} strokeWidth={2} strokeLinecap="round" />
      <g transform={layout.transform}>{crossfade ? [renderFrame(0), renderFrame(1)] : renderFrame(frame)}</g>
    </svg>
  )
}
