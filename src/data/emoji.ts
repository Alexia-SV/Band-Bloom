/**
 * Emoji planos de Microsoft Fluent Emoji (licencia MIT, ver src/assets/flat/LICENSE-fluent-emoji.txt),
 * los mismos que usa Mi Semana. Van dentro de la app para que funcionen sin internet.
 * Los nombres son los de siempre; algunos apuntan a un dibujo más cálido que el emoji original
 * (por ejemplo, "party-popper" es una flor de cerezo y "stopwatch" es una taza de té).
 */
import bell from '../assets/flat/bell_flat.svg'
import catFace from '../assets/flat/cat_face_flat.svg'
import cherryBlossom from '../assets/flat/cherry_blossom_flat.svg'
import crescentMoon from '../assets/flat/crescent_moon_flat.svg'
import fallenLeaf from '../assets/flat/fallen_leaf_flat.svg'
import fire from '../assets/flat/fire_flat.svg'
import flexedBiceps from '../assets/flat/flexed_biceps_flat.svg'
import glowingStar from '../assets/flat/glowing_star_flat.svg'
import herb from '../assets/flat/herb_flat.svg'
import house from '../assets/flat/house_with_garden_flat.svg'
import laptop from '../assets/flat/laptop_flat.svg'
import pawPrints from '../assets/flat/paw_prints_flat.svg'
import seedling from '../assets/flat/seedling_flat.svg'
import sparkles from '../assets/flat/sparkles_flat.svg'
import calendar from '../assets/flat/spiral_calendar_flat.svg'
import sun from '../assets/flat/sun_flat.svg'
import teacup from '../assets/flat/teacup_without_handle_flat.svg'
import tulip from '../assets/flat/tulip_flat.svg'

export const EMOJI = {
  'bell': bell,
  'calendar': calendar,
  'crescent-moon': crescentMoon,
  'fire': fire,
  'flexed-biceps': flexedBiceps,
  'floppy-disk': laptop,
  'gear': house,
  'glowing-star': glowingStar,
  'hourglass-not-done': teacup,
  'light-bulb': sun,
  'party-popper': cherryBlossom,
  'person-in-lotus-position': herb,
  'pink-heart': tulip,
  'purple-heart': catFace,
  'red-question-mark': pawPrints,
  'seedling': seedling,
  'sparkles': sparkles,
  'spiral-notepad': fallenLeaf,
  'stopwatch': teacup,
} as const

export type EmojiName = keyof typeof EMOJI
