import { expect, test } from 'vitest'
import { createInitialSave, saveSchema, type Weapon } from './types'

const weapon: Weapon = {
  id: 'one', definitionId: 'blade', kind: 'demonic', element: 'blood', rarity: 'Mythic',
  baseAttack: 20, enhancement: 99, limitBreak: 5, awakened: true, locked: true,
  affixes: [{ id: 'quick', slot: 'prefix', stat: 'attackSpeed', value: 0.2 }],
  curse: 'bloodPact',
}

test('validates fresh saves and equipment references', () => {
  const data = createInitialSave()
  expect(saveSchema.parse(data)).toEqual(data)
  data.equipped.main = weapon.id
  expect(saveSchema.safeParse(data).success).toBe(false)
  data.inventory.push(weapon)
  expect(saveSchema.parse(data)).toEqual(data)
  data.equipped.sub = weapon.id
  expect(saveSchema.safeParse(data).success).toBe(false)
  data.equipped.sub = null
  data.inventory.push(weapon)
  expect(saveSchema.safeParse(data).success).toBe(false)
})

test('rejects out-of-range stats and unsafe currency values', () => {
  const data = createInitialSave()
  data.inventory.push({ ...weapon, enhancement: 100 })
  expect(saveSchema.safeParse(data).success).toBe(false)
  data.inventory = []
  data.currencies.soulCoins = Number.MAX_SAFE_INTEGER + 1
  expect(saveSchema.safeParse(data).success).toBe(false)
})
