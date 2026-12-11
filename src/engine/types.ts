import { z } from 'zod'
import type { UnitSystem } from './numbers'

const id = z.string().trim().min(1)
const count = z.int().nonnegative()
const element = z.enum(['blood', 'fire', 'ice', 'lightning', 'void', 'holy'])
const rarity = z.enum(['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Astral'])

export type Element = z.infer<typeof element>
export type Rarity = z.infer<typeof rarity>

const affix = z.strictObject({
  id,
  slot: z.enum(['prefix', 'suffix']),
  stat: z.enum(['attack', 'attackSpeed', 'criticalChance', 'criticalDamage', 'lifeSteal']),
  value: z.number(),
})
export type Affix = z.infer<typeof affix>

const curse = z.enum(['bloodPact', 'gravityShackles', 'berserkerBlindness'])
export type Curse = z.infer<typeof curse>

// Store rolled properties and a reference to the weapon definition, not derived damage.
export const weaponSchema = z.strictObject({
  id,
  definitionId: id,
  kind: z.enum(['demonic', 'sacred', 'greatsword', 'twinBlades']),
  element,
  rarity,
  baseAttack: count,
  enhancement: count.max(99),
  limitBreak: count.max(5),
  awakened: z.boolean(),
  locked: z.boolean(),
  affixes: z.array(affix),
  curse: curse.nullable(),
})
export type Weapon = z.infer<typeof weaponSchema>

export interface Enemy {
  id: string
  name: string
  maxHp: number
  hp: number
  attack: number
  weakness: Element | null
  isBoss: boolean
}

const ascension = z.strictObject({
  rebirths: count,
  souls: count,
  awakenings: count,
  abyssCores: count,
  unlockedNodes: z.array(id),
})
export type Ascension = z.infer<typeof ascension>

export const SCHEMA_VERSION = 1
export const saveSchema = z.strictObject({
  schemaVersion: z.literal(SCHEMA_VERSION),
  savedAt: count,
  stage: z.int().positive(),
  currencies: z.strictObject({ soulCoins: count, magicCrystals: count, rebirthStones: count }),
  settings: z.strictObject({ units: z.enum(['ja', 'en'] satisfies UnitSystem[]) }),
  inventory: z.array(weaponSchema),
  equipped: z.strictObject({ main: id.nullable(), sub: id.nullable() }),
  ascension,
}).refine(({ inventory, equipped }) => {
  const ids = new Set(inventory.map(weapon => weapon.id))
  const { main, sub } = equipped
  return ids.size === inventory.length &&
    (main === null || ids.has(main)) &&
    (sub === null || (ids.has(sub) && main !== sub))
}, '武器IDの重複または不正な装備参照')

export type SaveData = z.infer<typeof saveSchema>

export function createInitialSave(now = Date.now()): SaveData {
  return {
    schemaVersion: SCHEMA_VERSION,
    savedAt: now,
    stage: 1,
    currencies: { soulCoins: 0, magicCrystals: 0, rebirthStones: 0 },
    settings: { units: 'ja' },
    inventory: [],
    equipped: { main: null, sub: null },
    ascension: { rebirths: 0, souls: 0, awakenings: 0, abyssCores: 0, unlockedNodes: [] },
  }
}
