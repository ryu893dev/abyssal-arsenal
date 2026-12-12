import { expect, it } from 'vitest'
import type { Hit } from '../engine/combat'
import { Effects, numberPosition, stopDuration } from './effects'

const normal: Hit = { kind: 'demonic', tier: 0, damage: 100, hand: 'main', killed: false, overkill: 0 }

it('selects the strongest stop without stacking durations', () => {
  expect(stopDuration(normal)).toBe(0)
  expect(stopDuration({ ...normal, tier: 2 })).toBe(0)
  expect(stopDuration({ ...normal, killed: true })).toBe(25)
  expect(stopDuration({ ...normal, tier: 3 })).toBe(35)
  expect(stopDuration({ ...normal, killed: true, overkill: 1, tier: 3 })).toBe(45)
  expect(stopDuration({ ...normal, killed: true, overkill: 1, tier: 4 })).toBe(55)
})

it('carries only time left after the freeze into the simulation', () => {
  const effects = new Effects()
  effects.impact({ ...normal, tier: 4 })
  effects.impact({ ...normal, tier: 3 })
  expect(effects.advance(40)).toBe(0)
  expect(effects.advance(20)).toBe(5)
  expect(effects.advance(16)).toBe(16)
})

it('sends popups to opposite sides on parabolic trajectories', () => {
  expect(numberPosition(400, -1, 4).x).toBeLessThan(numberPosition(400, 1, 4).x)
  const apex = numberPosition(400, 1, 4).y
  expect(apex).toBeLessThan(numberPosition(0, 1, 4).y)
  expect(apex).toBeLessThan(numberPosition(800, 1, 4).y)
  expect(apex).toBeLessThan(numberPosition(400, 1, 0).y)
})
