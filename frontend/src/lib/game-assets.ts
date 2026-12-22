export const FESTIVAL_SYMBOLS = ['🪔', '🌸', '🪷', '🥭', '🦚', '🔔', '🌻', '🏵️', '🪁']
export const FESTIVAL_LABELS = [
  'Diya', 'Blossom', 'Lotus', 'Mango', 'Peacock', 'Bell', 'Sunflower', 'Marigold', 'Kite',
]

export const RANGOLI_SYMBOLS = ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '🟤', '⚪', '⚫']
export const RANGOLI_LABELS = [
  'Crimson', 'Saffron', 'Turmeric', 'Emerald', 'Indigo', 'Lotus', 'Terracotta', 'Ivory', 'Charcoal',
]

export interface SpiceItem {
  id: number
  name: string
  hindi: string
  emoji: string
  color: string
  bg: string
}

export const SPICE_ITEMS: SpiceItem[] = [
  { id: 0, name: 'Turmeric', hindi: 'Haldi', emoji: '🟡', color: '#a16207', bg: '#fef9c3' },
  { id: 1, name: 'Red Chili', hindi: 'Lal Mirch', emoji: '🌶️', color: '#b91c1c', bg: '#fee2e2' },
  { id: 2, name: 'Cardamom', hindi: 'Elaichi', emoji: '🌿', color: '#15803d', bg: '#dcfce7' },
  { id: 3, name: 'Cinnamon', hindi: 'Dalchini', emoji: '🪵', color: '#92400e', bg: '#ffedd5' },
  { id: 4, name: 'Clove', hindi: 'Laung', emoji: '🟤', color: '#78350f', bg: '#f5e6d3' },
  { id: 5, name: 'Star Anise', hindi: 'Chakra Phool', emoji: '⭐', color: '#9a3412', bg: '#ffedd5' },
  { id: 6, name: 'Saffron', hindi: 'Kesar', emoji: '🧡', color: '#c2410c', bg: '#fff7ed' },
  { id: 7, name: 'Ginger', hindi: 'Adrak', emoji: '🫚', color: '#a16207', bg: '#fef3c7' },
  { id: 8, name: 'Garlic', hindi: 'Lehsun', emoji: '🧄', color: '#475569', bg: '#f1f5f9' },
]

export interface TablaPad {
  id: number
  bol: string
  desc: string
  freq: number
  pitchEnd: number
  color: string
  accent: string
  keyHint: string
}

export const TABLA_PADS: TablaPad[] = [
  { id: 0, bol: 'Dha', desc: 'Deep resonant', freq: 110, pitchEnd: 68, color: '#854d0e', accent: '#fef08a', keyHint: '1' },
  { id: 1, bol: 'Dhin', desc: 'Warm sustained', freq: 145, pitchEnd: 92, color: '#9a3412', accent: '#fed7aa', keyHint: '2' },
  { id: 2, bol: 'Tin', desc: 'Bright ringing', freq: 290, pitchEnd: 245, color: '#1e40af', accent: '#bfdbfe', keyHint: '3' },
  { id: 3, bol: 'Ta', desc: 'Crisp rim stroke', freq: 380, pitchEnd: 210, color: '#166534', accent: '#bbf7d0', keyHint: '4' },
  { id: 4, bol: 'Ge', desc: 'Soft bass glide', freq: 88, pitchEnd: 118, color: '#6b21a8', accent: '#e9d5ff', keyHint: '5' },
  { id: 5, bol: 'Na', desc: 'Sharp accent', freq: 440, pitchEnd: 290, color: '#9f1239', accent: '#fecdd3', keyHint: '6' },
]

export interface VillageLandmark {
  id: number
  name: string
  emoji: string
  position: [number, number, number]
  roofColor: string
  wallColor: string
  shape: 'temple' | 'well' | 'tree' | 'house' | 'stall' | 'school' | 'bridge' | 'grove' | 'mill'
}

export const VILLAGE_LANDMARKS: VillageLandmark[] = [
  { id: 0, name: 'Temple', emoji: '🛕', position: [0, 0, -4.5], roofColor: '#c2410c', wallColor: '#fef3c7', shape: 'temple' },
  { id: 1, name: 'Stepwell', emoji: '💧', position: [-3.8, 0, -2.5], roofColor: '#0369a1', wallColor: '#e0f2fe', shape: 'well' },
  { id: 2, name: 'Banyan Tree', emoji: '🌳', position: [3.8, 0, -2.5], roofColor: '#15803d', wallColor: '#78350f', shape: 'tree' },
  { id: 3, name: 'Chai Stall', emoji: '🍵', position: [-4.4, 0, 1.2], roofColor: '#b45309', wallColor: '#ffedd5', shape: 'stall' },
  { id: 4, name: 'Courtyard Hut', emoji: '🏡', position: [0, 0, 0.2], roofColor: '#b91c1c', wallColor: '#fef9c3', shape: 'house' },
  { id: 5, name: 'Schoolhouse', emoji: '🏫', position: [4.4, 0, 1.2], roofColor: '#1d4ed8', wallColor: '#e0e7ff', shape: 'school' },
  { id: 6, name: 'Stone Bridge', emoji: '🌉', position: [-2.6, 0, 4.2], roofColor: '#475569', wallColor: '#cbd5e1', shape: 'bridge' },
  { id: 7, name: 'Mango Grove', emoji: '🥭', position: [2.6, 0, 4.2], roofColor: '#16a34a', wallColor: '#a16207', shape: 'grove' },
  { id: 8, name: 'Grain Mill', emoji: '🌾', position: [0, 0, 4.8], roofColor: '#ca8a04', wallColor: '#fef3c7', shape: 'mill' },
]

export interface BazaarItem {
  id: number
  name: string
  emoji: string
  price: number
  stallColor: string
  itemColor: string
  position: [number, number, number]
}

export const BAZAAR_ITEMS: BazaarItem[] = [
  { id: 0, name: 'Silk Saree', emoji: '🥻', price: 120, stallColor: '#be185d', itemColor: '#f472b6', position: [-4.2, 0, -2.6] },
  { id: 1, name: 'Brass Lamp', emoji: '🪔', price: 65, stallColor: '#b45309', itemColor: '#facc15', position: [0, 0, -3.2] },
  { id: 2, name: 'Clay Pot', emoji: '🏺', price: 40, stallColor: '#9a3412', itemColor: '#ea580c', position: [4.2, 0, -2.6] },
  { id: 3, name: 'Mangoes', emoji: '🥭', price: 50, stallColor: '#15803d', itemColor: '#fbbf24', position: [-4.6, 0, 1.0] },
  { id: 4, name: 'Marigolds', emoji: '🌼', price: 30, stallColor: '#d97706', itemColor: '#f97316', position: [0, 0, 0.4] },
  { id: 5, name: 'Sweets Box', emoji: '🍬', price: 75, stallColor: '#7e22ce', itemColor: '#e879f9', position: [4.6, 0, 1.0] },
  { id: 6, name: 'Bamboo Flute', emoji: '🪈', price: 55, stallColor: '#0f766e', itemColor: '#2dd4bf', position: [-3.2, 0, 3.8] },
  { id: 7, name: 'Assam Tea', emoji: '🍵', price: 45, stallColor: '#166534', itemColor: '#4ade80', position: [0, 0, 3.8] },
  { id: 8, name: 'Spice Jar', emoji: '🌶️', price: 60, stallColor: '#b91c1c', itemColor: '#f87171', position: [3.2, 0, 3.8] },
]

export const GAME_ARTWORK: Record<string, string> = {
  'rangoli-memory': '🎨',
  'masala-match': '🌶️',
  'festival-sequence': '🪔',
  'tabla-rhythm': '🥁',
  'village-explorer': '🏡',
  'bazaar-challenge': '🛍️',
}

export const GAME_ACCENTS: Record<string, string> = {
  'rangoli-memory': '#e9f1e8',
  'masala-match': '#f8ead6',
  'festival-sequence': '#f6e4d8',
  'tabla-rhythm': '#eae6f5',
  'village-explorer': '#e3f1ea',
  'bazaar-challenge': '#faebd7',
}

export const ACHIEVEMENT_ICONS: Record<string, string> = {
  trophy: '🏆',
  brain: '🧠',
  star: '⭐',
  medal: '🏅',
  award: '🎖️',
}

export const SKILL_DISPLAY_NAMES: Record<string, string> = {
  VISUAL_MEMORY: 'Visual Memory',
  RECOGNITION: 'Recognition',
  SEQUENTIAL_MEMORY: 'Sequential Memory',
  AUDITORY_MEMORY: 'Auditory Memory',
  SPATIAL_MEMORY: 'Spatial Memory',
  ATTENTION_PLANNING: 'Attention & Planning',
}

export const SUPPORTED_GAME_CODES = [
  'rangoli-memory',
  'masala-match',
  'festival-sequence',
  'tabla-rhythm',
  'village-explorer',
  'bazaar-challenge',
] as const

export function formatSkill(skill?: string): string {
  if (!skill) return 'Cognitive Skill'
  return SKILL_DISPLAY_NAMES[skill] || skill.replaceAll('_', ' ')
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || Number.isNaN(seconds)) return '—'
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s === 0 ? `${m}m` : `${m}m ${s}s`
}
