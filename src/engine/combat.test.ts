import { describe, expect, it } from 'vitest'
import { calculateDamage, criticalTier, startCombat, stepCombat, type Encounter } from './combat'

describe('critical promotion', () => {
  it.each([1, 1.8, 3.5, 8, 20])('applies guaranteed multiplier %s', multiplier => {
    const tier = [1, 1.8, 3.5, 8, 20].indexOf(multiplier)
    for (const roll of [0, 0.99999]) {
      expect(calculateDamage({ baseAttack: 100, criticalPct: tier * 100 }, roll))
        .toEqual({ tier, damage: 100 * multiplier })
    }
  })
  it.each([0, 1, 2, 3])('rolls only the excess above tier %i', tier => {
    expect(criticalTier(tier * 100 + 25, 0.24999)).toBe(tier + 1)
    expect(criticalTier(tier * 100 + 25, 0.25)).toBe(tier)
    expect(criticalTier(tier * 100 + 99.99, 0.99999)).toBe(tier)
  })
  it('caps both ends', () => {
    expect(criticalTier(-20, 0)).toBe(0)
    expect(criticalTier(499, 0)).toBe(4)
  })
})

it('adds within the attack bucket and multiplies across buckets before rounding', () => {
  const result = calculateDamage({
    baseAttack: 51, additivePct: [20, 30], equipmentPct: 20, skillPct: 50,
    criticalPct: 180, cursePct: 100, weaknessMultiplier: 1.25,
  }, 0.4)
  expect(result).toEqual({ tier: 2, damage: Math.round(51 * 1.5 * 1.2 * 1.5 * 3.5 * 2 * 1.25) })
})

it('bounds damage', () => {
  const attack = { baseAttack: Number.MAX_SAFE_INTEGER, criticalPct: 400 }
  expect(calculateDamage(attack, 0).damage).toBe(Number.MAX_SAFE_INTEGER)
  expect(calculateDamage({ ...attack, cursePct: -150 }, 0).damage).toBe(0)
})

const encounter: Encounter = {
  main: { kind: 'demonic', attacksPerSecond: 2, baseAttack: 100, criticalPct: 0 },
  sub: { kind: 'sacred', attacksPerSecond: 1, baseAttack: 20, criticalPct: 125 },
  maxHp: 100, enemyIntervalMs: 1000, enemiesPerStage: 2,
  spawn: (stage, index) => ({
    id: stage + '-' + index, name: '影', hp: 500, maxHp: 500, weakness: null, attack: 25, isBoss: false,
  }),
}

function advance(ticks: number, initial = startCombat(encounter), config = encounter) {
  let state = initial
  const hits = []
  for (let i = 0; i < ticks; i++) {
    const result = stepCombat(state, config, () => 0.2)
    state = result.state
    hits.push(...result.hits)
  }
  return { state, hits }
}

it('schedules independent attacks and retaliation without mutating the input', () => {
  const initial = startCombat(encounter)
  const { state, hits } = advance(60, initial)
  expect(hits.map(hit => hit.hand)).toEqual(['main', 'main', 'sub'])
  expect(state.enemy.hp).toBe(230)
  expect(initial.enemy.hp).toBe(500)
  expect(state.hp).toBe(75)
})

it('suppresses extra hits on death, then spawns the next enemy or stage', () => {
  for (const defeated of [0, 1]) {
    const initial = startCombat(encounter, 1, defeated)
    initial.enemy.hp = 190
    const { state, hits } = advance(60, initial)
    expect(hits).toHaveLength(2)
    expect(hits[1]).toMatchObject({ overkill: 10, killed: true })
    expect(state.hp).toBe(100)
    expect(state.enemy.hp).toBe(0)
    expect(advance(30, state).state.enemy.id).toBe(defeated ? '2-0' : '1-1')
  }
})

it('retries the same enemy after player defeat', () => {
  const initial = startCombat(encounter, 3, 1)
  initial.hp = 20
  const { state } = advance(60, initial)
  expect(state.hp).toBe(0)
  expect(advance(55, state).state).toMatchObject({ hp: 100, enemy: initial.enemy })
})
