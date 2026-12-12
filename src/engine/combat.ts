import { safeAdd, safeMultiply } from './numbers'
import type { Enemy, Weapon } from './types'

export const criticalMultipliers = [1, 1.8, 3.5, 8, 20] as const
export type CriticalTier = 0 | 1 | 2 | 3 | 4

/** Percentages use percentage points (125 = guaranteed yellow, 25% orange). */
export function criticalTier(chancePct: number, roll: number): CriticalTier {
  const chance = Math.max(0, Math.min(400, chancePct || 0))
  const guaranteed = Math.floor(chance / 100)
  return (guaranteed + (roll >= 0 && roll < (chance % 100) / 100 ? 1 : 0)) as CriticalTier
}

export interface Attack {
  baseAttack: number
  additivePct?: readonly number[]
  equipmentPct?: number
  skillPct?: number
  cursePct?: number
  weaknessMultiplier?: number
  criticalPct: number
}

export function calculateDamage(attack: Attack, roll: number) {
  const tier = criticalTier(attack.criticalPct, roll)
  const bonus = (pct = 0) => Math.max(0, 1 + pct / 100)
  const value = Math.max(0, attack.baseAttack)
    * bonus(attack.additivePct?.reduce(safeAdd, 0))
    * bonus(attack.equipmentPct)
    * bonus(attack.skillPct)
    * criticalMultipliers[tier]
    * bonus(attack.cursePct)
  // Saturate and round once, after applying reductions and fractional bonuses.
  return { tier, damage: Math.round(safeMultiply(value, Math.max(0, attack.weaknessMultiplier ?? 1))) }
}

export interface CombatWeapon extends Attack {
  kind: Weapon['kind']
  attacksPerSecond: number
}

export interface Encounter {
  main: CombatWeapon
  sub?: CombatWeapon
  maxHp: number
  enemyIntervalMs: number
  enemiesPerStage: number
  spawn: (stage: number, index: number) => Enemy
}

export interface CombatState {
  stage: number
  defeated: number
  hp: number
  enemy: Enemy
  mainMs: number
  subMs: number
  enemyMs: number
  respawnMs: number
}

export interface Hit {
  hand: 'main' | 'sub'
  kind: Weapon['kind']
  tier: CriticalTier
  damage: number
  killed: boolean
  overkill: number
}

export const stepMs = 1000 / 60

export function startCombat(encounter: Encounter, stage = 1, defeated = 0): CombatState {
  return {
    stage, defeated, hp: encounter.maxHp, enemy: encounter.spawn(stage, defeated),
    mainMs: 0, subMs: 0, enemyMs: encounter.enemyIntervalMs, respawnMs: 0,
  }
}

/** One simulation tick. Keep the defeated actor visible until the next spawn. */
export function stepCombat(previous: CombatState, encounter: Encounter, random: () => number) {
  const state = { ...previous }
  const hits: Hit[] = []
  if (state.respawnMs > 0) {
    state.respawnMs = Math.max(0, state.respawnMs - stepMs)
    if (state.respawnMs > 0) return { state, hits }
    const cleared = state.defeated >= encounter.enemiesPerStage
    const next = startCombat(encounter, state.stage + Number(cleared), cleared ? 0 : state.defeated)
    return { state: next, hits }
  }

  // Carry fractional cooldowns across ticks. At most one hit per hand per tick.
  for (const hand of ['main', 'sub'] as const) {
    const weapon = encounter[hand]
    if (!weapon || !(weapon.attacksPerSecond > 0)) continue
    const timer = hand === 'main' ? 'mainMs' : 'subMs'
    const interval = 1000 / Math.min(60, weapon.attacksPerSecond)
    if (state[timer] === 0) state[timer] = interval
    state[timer] -= stepMs
    if (state[timer] > 1e-8) continue
    state[timer] += interval
    const { damage, tier } = calculateDamage(weapon, random())
    const remaining = state.enemy.hp - damage
    const killed = remaining <= 0
    state.enemy = { ...state.enemy, hp: Math.max(0, remaining) }
    hits.push({ hand, kind: weapon.kind, tier, damage, killed, overkill: Math.max(0, -remaining) })
    if (killed) {
      state.defeated++
      state.respawnMs = 450
      return { state, hits }
    }
  }

  state.enemyMs -= stepMs
  if (state.enemyMs <= 1e-8) {
    state.enemyMs += Math.max(stepMs, encounter.enemyIntervalMs)
    state.hp = Math.max(0, state.hp - state.enemy.attack)
    if (state.hp === 0) state.respawnMs = 900
  }
  return { state, hits }
}
