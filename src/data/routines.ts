import type { Routine, RoutineId, StrengthRoutineId } from '../types'

const PINK_BAND = 'Liga rosa (Light)'
const PURPLE_BAND = 'Liga morada (X-Heavy)'
const SLOW = 'Baja en 3 s'
const BACKPACK = 'Mochila con libros'
const RESERVE = 'Que te sobren 2 repeticiones'

/**
 * Rutinas. Dic 2026: tren superior más ligero con mochila (G, H), caminadora (I, J), hotel (K),
 * estiramiento de domingo y movilidad completa para días de viaje o fiesta.
 * Desde nov 2026 son más intensas (3 series, bajadas lentas y liga morada en piernas)
 * y hay seis para entrenar casi diario sin repetir el mismo grupo dos días seguidos:
 * A piernas · B tren superior · C cuerpo completo · D cardio sin saltos · E glúteos · F core.
 */
export const ROUTINES: Routine[] = [
  {
    id: 'a',
    kind: 'strength',
    letter: 'A',
    name: 'Piernas',
    durationLabel: '25–30 min',
    muscleGroups: ['Cuádriceps', 'Glúteos', 'Pantorrillas'],
    equipment: [PINK_BAND, PURPLE_BAND, 'Pared o silla para apoyo'],
    focus: 'legs',
    tone: 'peach',
    items: [
      { exerciseId: 'band-squat', sets: 3, target: '12–15', band: 'purple', cue: 'Pausa 2 s abajo' },
      { exerciseId: 'reverse-lunge', sets: 3, target: '8–10 por lado', cue: SLOW },
      { exerciseId: 'sumo-squat', sets: 3, target: '12–15', band: 'purple' },
      { exerciseId: 'lateral-band-walk', sets: 3, target: '10 pasos por lado' },
      { exerciseId: 'calf-raise', sets: 3, target: '15–20', cue: 'Pausa 1 s arriba' },
    ],
  },
  {
    id: 'b',
    kind: 'strength',
    letter: 'B',
    name: 'Tren superior',
    durationLabel: '25–30 min',
    muscleGroups: ['Pecho', 'Espalda', 'Hombros', 'Brazos'],
    equipment: [PINK_BAND, 'Silla firme', 'Tapete'],
    focus: 'upper',
    tone: 'lavender',
    items: [
      { exerciseId: 'incline-push-up', sets: 3, target: '8–12', cue: SLOW },
      { exerciseId: 'band-row', sets: 3, target: '12–15', cue: 'Pausa 1 s atrás' },
      { exerciseId: 'band-overhead-press', sets: 3, target: '10–12' },
      { exerciseId: 'band-pull-apart', sets: 3, target: '12–15' },
      { exerciseId: 'band-biceps-curl', sets: 3, target: '10–12', cue: SLOW },
      { exerciseId: 'chair-dip', sets: 3, target: '8–10' },
    ],
  },
  {
    id: 'c',
    kind: 'strength',
    letter: 'C',
    name: 'Cuerpo completo',
    durationLabel: '25–30 min',
    muscleGroups: ['Piernas', 'Glúteos', 'Pecho', 'Espalda', 'Hombros'],
    equipment: [PINK_BAND, 'Tapete'],
    focus: 'full',
    tone: 'sky',
    items: [
      { exerciseId: 'band-squat', sets: 3, target: '12–15' },
      { exerciseId: 'knee-push-up', sets: 3, target: '6–10' },
      { exerciseId: 'reverse-lunge', sets: 3, target: '8 por lado' },
      { exerciseId: 'band-row', sets: 3, target: '12–15' },
      { exerciseId: 'single-leg-bridge', sets: 3, target: '8–10 por lado' },
      { exerciseId: 'band-overhead-press', sets: 3, target: '10–12' },
    ],
  },
  {
    id: 'd',
    kind: 'strength',
    letter: 'D',
    name: 'Cardio sin saltos',
    durationLabel: '20 min',
    muscleGroups: ['Corazón', 'Piernas', 'Cuerpo completo'],
    equipment: ['Sin equipo', 'Tenis'],
    focus: 'cardio',
    tone: 'rose',
    items: [
      { exerciseId: 'step-jack', sets: 3, target: '40 s' },
      { exerciseId: 'high-knees', sets: 3, target: '30 s' },
      { exerciseId: 'skater', sets: 3, target: '30 s' },
      { exerciseId: 'bodyweight-squat', sets: 3, target: '15', cue: 'Rápido y con control' },
      { exerciseId: 'march-in-place', sets: 2, target: '1 min', cue: 'Brazos arriba y rápido' },
    ],
  },
  {
    id: 'e',
    kind: 'strength',
    letter: 'E',
    name: 'Glúteos',
    durationLabel: '25 min',
    muscleGroups: ['Glúteos', 'Cadera', 'Isquiotibiales'],
    equipment: [PINK_BAND, PURPLE_BAND, 'Tapete', 'Silla para apoyo'],
    focus: 'legs',
    tone: 'peach',
    items: [
      { exerciseId: 'band-glute-bridge', sets: 3, target: '15', band: 'purple', cue: 'Pausa 2 s arriba' },
      { exerciseId: 'single-leg-bridge', sets: 3, target: '10 por lado' },
      { exerciseId: 'donkey-kick', sets: 3, target: '12 por lado' },
      { exerciseId: 'standing-hip-abduction', sets: 3, target: '12–15 por lado', cue: SLOW },
      { exerciseId: 'sumo-squat', sets: 3, target: '15', band: 'purple' },
    ],
  },
  {
    id: 'f',
    kind: 'strength',
    letter: 'F',
    name: 'Core y cardio corto',
    durationLabel: '20 min',
    muscleGroups: ['Abdomen', 'Espalda baja', 'Corazón'],
    equipment: ['Tapete'],
    focus: 'core',
    tone: 'lavender',
    items: [
      { exerciseId: 'dead-bug', sets: 3, target: '8 por lado', cue: 'Lento, espalda pegada' },
      { exerciseId: 'plank', sets: 3, target: '30 s' },
      { exerciseId: 'bird-dog', sets: 3, target: '8 por lado', cue: 'Mantén 3 s' },
      { exerciseId: 'mountain-climber', sets: 3, target: '30 s' },
      { exerciseId: 'step-jack', sets: 2, target: '45 s' },
    ],
  },
  {
    id: 'g',
    kind: 'strength',
    letter: 'G',
    name: 'Tren superior: empujar',
    durationLabel: '20–25 min',
    muscleGroups: ['Pecho', 'Hombros', 'Tríceps'],
    equipment: [`${BACKPACK} (3–5 kg)`, 'Silla firme contra la pared', PINK_BAND],
    focus: 'upper',
    tone: 'lavender',
    about:
      'Más ligera que la B: 4 ejercicios, descansos de hasta 90 s y terminas cada serie con 2 repeticiones de sobra. Tienes que acabar cansada, no agotada.',
    items: [
      { exerciseId: 'incline-push-up', sets: 3, target: '8–10', cue: RESERVE },
      { exerciseId: 'weighted-overhead-press', sets: 3, target: '8–10', band: 'none', cue: SLOW },
      { exerciseId: 'band-row', sets: 2, target: '12–15', cue: 'Pausa 1 s atrás' },
      { exerciseId: 'weighted-triceps-extension', sets: 2, target: '10–12', band: 'none' },
    ],
  },
  {
    id: 'h',
    kind: 'strength',
    letter: 'H',
    name: 'Tren superior: espalda y brazos',
    durationLabel: '20–25 min',
    muscleGroups: ['Espalda', 'Bíceps', 'Hombros', 'Postura'],
    equipment: [`${BACKPACK} (4–6 kg)`, PINK_BAND, 'Tapete'],
    focus: 'upper',
    tone: 'sky',
    about:
      'Jalar (espalda y bíceps) para equilibrar los días de empujar. Si al terminar una serie no puedes hablar, descansa los 90 s completos.',
    items: [
      { exerciseId: 'weighted-row', sets: 3, target: '10–12', band: 'none', cue: 'Pausa 1 s arriba' },
      { exerciseId: 'band-pull-apart', sets: 3, target: '12–15' },
      { exerciseId: 'band-biceps-curl', sets: 3, target: '10–12', cue: SLOW },
      { exerciseId: 'weighted-floor-press', sets: 2, target: '10–12', band: 'none' },
    ],
  },
  {
    id: 'i',
    kind: 'strength',
    letter: 'I',
    name: 'Caminadora: subidas',
    durationLabel: '32 min',
    muscleGroups: ['Corazón', 'Glúteos', 'Piernas'],
    equipment: ['Caminadora con inclinación', 'Tenis', 'Agua'],
    focus: 'cardio',
    tone: 'rose',
    continuous: true,
    about:
      'Cuatro subidas de 3 minutos con 2 de recuperación. El temporizador te avisa cuándo cambiar. Trae su propio calentamiento y enfriamiento.',
    items: [
      { exerciseId: 'treadmill-warmup', sets: 1, target: '5 min', band: 'none', cue: '4.5 → 5 km/h · 1%' },
      { exerciseId: 'treadmill-hill-interval', sets: 4, target: '3 min subida + 2 min plano', band: 'none', cue: 'Subida 8–10% · plano 1%' },
      { exerciseId: 'treadmill-cooldown', sets: 1, target: '5 min', band: 'none', cue: '5 → 4 km/h · 0%' },
      { exerciseId: 'calf-stretch', sets: 1, target: '30 s por lado', band: 'none' },
    ],
  },
  {
    id: 'j',
    kind: 'strength',
    letter: 'J',
    name: 'Caminadora: paseo largo',
    durationLabel: '42 min',
    muscleGroups: ['Corazón', 'Piernas', 'Resistencia'],
    equipment: ['Caminadora con inclinación', 'Tenis', 'Agua', 'Tu serie o podcast'],
    focus: 'cardio',
    tone: 'rose',
    continuous: true,
    about: 'Caminata constante en inclinación: mucho cardio sin quedarte sin aire. Ideal para ver un capítulo de tu serie.',
    items: [
      { exerciseId: 'treadmill-warmup', sets: 1, target: '5 min', band: 'none', cue: '4.5 → 5 km/h · 1%' },
      {
        exerciseId: 'treadmill-steady',
        sets: 1,
        target: '10 min inclinación 4% + 10 min inclinación 6% + 10 min inclinación 4%',
        band: 'none',
        cue: '5–5.5 km/h',
      },
      { exerciseId: 'treadmill-cooldown', sets: 1, target: '5 min', band: 'none', cue: '5 → 4 km/h · 0%' },
      { exerciseId: 'calf-stretch', sets: 1, target: '30 s por lado', band: 'none' },
    ],
  },
  {
    id: 'k',
    kind: 'strength',
    letter: 'K',
    name: 'Hotel: tren superior con mancuernas',
    durationLabel: '25 min',
    muscleGroups: ['Pecho', 'Espalda', 'Hombros', 'Brazos'],
    equipment: ['Mancuernas de 3–5 kg (2–4 kg para hombros)', 'Banca o tapete', 'Tus ligas, por si no hay mancuernas'],
    focus: 'upper',
    tone: 'sky',
    about:
      'Para el gimnasio del hotel o del Airbnb. Si no hay mancuernas, usa la liga rosa: remo sentada, press de hombros con liga y lagartijas en la banca.',
    items: [
      { exerciseId: 'weighted-floor-press', sets: 3, target: '10–12', band: 'none', cue: 'En banca si hay' },
      { exerciseId: 'weighted-row', sets: 3, target: '10–12', band: 'none', cue: 'Mancuernas de 4–5 kg' },
      { exerciseId: 'weighted-overhead-press', sets: 3, target: '8–10', band: 'none', cue: 'Sentada, 2–3 kg' },
      { exerciseId: 'band-biceps-curl', sets: 2, target: '12', cue: 'O con mancuernas de 2–3 kg' },
      { exerciseId: 'weighted-triceps-extension', sets: 2, target: '10–12', band: 'none', cue: '1 mancuerna de 3–4 kg' },
    ],
  },
  {
    id: 'short',
    kind: 'short',
    name: 'Rutina corta',
    durationLabel: '10 min',
    muscleGroups: ['Cuerpo completo'],
    equipment: [PINK_BAND, 'Pared', 'Tapete'],
    focus: 'full',
    tone: 'rose',
    items: [
      { exerciseId: 'band-squat', sets: 1, target: '10' },
      { exerciseId: 'band-glute-bridge', sets: 1, target: '12' },
      { exerciseId: 'wall-push-up', sets: 1, target: '8' },
      { exerciseId: 'band-biceps-curl', sets: 1, target: '10' },
      { exerciseId: 'bird-dog', sets: 1, target: '6 por lado' },
    ],
  },
  {
    id: 'mobility',
    kind: 'mobility',
    name: 'Movilidad diaria',
    durationLabel: '7 min',
    muscleGroups: ['Articulaciones', 'Espalda', 'Caderas'],
    equipment: ['Sin equipo', 'Apoyo estable'],
    focus: 'mobility',
    tone: 'sage',
    items: [
      { exerciseId: 'march-in-place', sets: 1, target: '1 min' },
      { exerciseId: 'shoulder-circles', sets: 1, target: '1 min' },
      { exerciseId: 'ankle-circles', sets: 1, target: '1 min' },
      { exerciseId: 'hip-circles', sets: 1, target: '1 min' },
      { exerciseId: 'cat-cow', sets: 1, target: '1 min' },
      { exerciseId: 'hamstring-stretch', sets: 1, target: '1 min' },
      { exerciseId: 'chest-opener', sets: 1, target: '1 min' },
    ],
  },
  {
    id: 'mobility-full',
    kind: 'mobility',
    name: 'Movilidad completa',
    durationLabel: '15 min',
    muscleGroups: ['Cuerpo completo', 'Cadera', 'Espalda', 'Hombros'],
    equipment: ['Sin equipo', 'Un espacio del tamaño de un tapete'],
    focus: 'mobility',
    tone: 'sage',
    about:
      'Tu plan B para días de viaje o de fiesta: mueve cada articulación y activa glúteos y abdomen. Solo tu cuerpo, en cualquier lugar, y cuenta para tu reto.',
    items: [
      { exerciseId: 'march-in-place', sets: 1, target: '1 min' },
      { exerciseId: 'arm-circles', sets: 1, target: '10 adelante + 10 atrás' },
      { exerciseId: 'torso-twists', sets: 1, target: '10 por lado' },
      { exerciseId: 'hip-circles', sets: 1, target: '20 s por dirección' },
      { exerciseId: 'cat-cow', sets: 1, target: '1 min' },
      { exerciseId: 'thread-the-needle', sets: 1, target: '30 s por lado' },
      { exerciseId: 'bird-dog', sets: 1, target: '6 por lado' },
      { exerciseId: 'hip-hinge', sets: 1, target: '10' },
      { exerciseId: 'deep-squat-hold', sets: 1, target: '45 s' },
      { exerciseId: 'lunge-rotation', sets: 1, target: '4 por lado' },
      { exerciseId: 'leg-swings', sets: 1, target: '10 por pierna' },
      { exerciseId: 'ankle-circles', sets: 1, target: '10 s por dirección, cada pie' },
      { exerciseId: 'hamstring-stretch', sets: 1, target: '1 min' },
      { exerciseId: 'chest-opener', sets: 1, target: '1 min' },
    ],
  },
  {
    id: 'stretch',
    kind: 'mobility',
    name: 'Estiramiento de domingo',
    durationLabel: '12 min',
    muscleGroups: ['Cadera', 'Espalda', 'Piernas', 'Pecho'],
    equipment: ['Tapete', 'Pared'],
    focus: 'mobility',
    tone: 'sage',
    about: 'Estiramientos largos y tranquilos para recuperarte de la semana: caminadora, glúteos y tren superior.',
    items: [
      { exerciseId: 'cat-cow', sets: 1, target: '1 min' },
      { exerciseId: 'thread-the-needle', sets: 1, target: '40 s por lado' },
      { exerciseId: 'childs-pose', sets: 1, target: '1 min' },
      { exerciseId: 'hip-flexor-stretch', sets: 1, target: '45 s por lado' },
      { exerciseId: 'figure-four-stretch', sets: 1, target: '45 s por lado' },
      { exerciseId: 'hamstring-stretch', sets: 1, target: '1 min' },
      { exerciseId: 'calf-stretch', sets: 1, target: '30 s por lado' },
      { exerciseId: 'chest-opener', sets: 1, target: '1 min' },
    ],
  },
]

/** Orden en que se sugieren las rutinas si la del día ya se hizo. K (hotel) solo se usa en viajes. */
export const STRENGTH_ROTATION: StrengthRoutineId[] = ['a', 'b', 'd', 'c', 'f', 'e', 'i', 'g', 'j', 'h', 'k']

export function isStrengthRoutineId(value: string): value is StrengthRoutineId {
  return (STRENGTH_ROTATION as string[]).includes(value)
}

const byId = new Map(ROUTINES.map((routine) => [routine.id, routine]))

export function getRoutine(id: RoutineId): Routine {
  const routine = byId.get(id)
  if (!routine) throw new Error(`Rutina desconocida: ${id}`)
  return routine
}

export function isRoutineId(value: string): value is RoutineId {
  return byId.has(value as RoutineId)
}

/** "A · Piernas y glúteos" o "Movilidad diaria". */
export function routineTitle(routine: Routine): string {
  return routine.letter ? `${routine.letter} · ${routine.name}` : routine.name
}
