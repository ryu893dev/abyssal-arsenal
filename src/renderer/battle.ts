import { startCombat, stepCombat, stepMs, type CombatState, type CombatWeapon, type Encounter, type Hit } from '../engine/combat'
import { Effects, stopDuration } from './effects'
import { knight, revenant } from './actors'
import { glow, gradient, paintAltar, shape, type Brush } from './art'

export const weapons = {
  demonic: { name: '魔剣', baseAttack: 185, attacksPerSecond: 1.6 },
  sacred: { name: '聖剣', baseAttack: 150, attacksPerSecond: 2 },
  greatsword: { name: '大剣', baseAttack: 325, attacksPerSecond: 1 },
  twinBlades: { name: '双剣', baseAttack: 94, attacksPerSecond: 3.4 },
} as const

export function demoWeapon(kind: CombatWeapon['kind'], tier: number): CombatWeapon {
  return { kind, ...weapons[kind], criticalPct: tier < 0 ? 45 : tier * 100 }
}

const training: Encounter = {
  maxHp: 1200, enemyIntervalMs: 1250, enemiesPerStage: 5,
  main: demoWeapon('demonic', -1),
  spawn(stage, index) {
    const isBoss = index === 4
    const maxHp = (isBoss ? 3600 : 1400) + Math.min(20, stage - 1) * 35
    return {
      id: stage + '-' + index, name: isBoss ? '深淵の主' : '祭壇の亡霊',
      maxHp, hp: maxHp, attack: 72, isBoss, weakness: null,
    }
  },
}

export interface RecordStats {
  kills: number
  highest: number
  total: number
}

function health(c: Brush, x: number, name: string, hp: number, max: number, color: string) {
  c.textAlign = 'left'
  c.font = 'bold 13px serif'
  c.fillStyle = '#f3e3c5'
  c.fillText(name, x, 342)
  c.font = 'bold 12px monospace'
  c.textAlign = 'right'
  c.fillText(hp + ' / ' + max, x + 154, 342)
  c.fillStyle = '#09090c'
  c.fillRect(x, 348, 154, 8)
  c.strokeStyle = '#947047'
  c.lineWidth = 1
  c.strokeRect(x - .5, 347.5, 155, 9)
  c.fillStyle = gradient(c, 349, 356, '#fff6cf', color, '#19151e')
  c.fillRect(x + 1, 349, Math.round(152 * hp / max), 6)
}

function hud(c: Brush, state: CombatState) {
  shape(c, 'M36 10L60 34L36 58L12 34Z', '#13111a', '#cd9b51')
  shape(c, 'M36 15L55 34L36 53L17 34Z', '#321621', '#785238')
  c.textAlign = 'center'
  c.fillStyle = '#ffe5a6'
  c.font = 'bold 19px serif'
  c.fillText(String(state.stage).padStart(2, '0'), 36, 40, 30)
  c.textAlign = 'left'
  c.font = 'bold 16px serif'
  c.fillText('深淵の祭壇', 69, 32)
  for (let i = 0; i < training.enemiesPerStage; i++) {
    c.fillStyle = i < state.defeated ? '#fcce73' : '#52383c'
    c.fillRect(70 + i * 24, 42, 21, 4)
  }
  c.font = 'bold 12px monospace'
  c.fillStyle = '#edc98e'
  c.fillText(state.defeated + ' / ' + training.enemiesPerStage, 196, 48)
  health(c, 20, '黒衣の騎士', state.hp, training.maxHp, '#40cfde')
  health(c, 216, state.enemy.name, state.enemy.hp, state.enemy.maxHp, '#ed3440')
  shape(c, 'M195 330L202 345L195 360L188 345Z', '#47211d', '#c8a24a')
}

export function runBattle(
  canvas: HTMLCanvasElement,
  report: (stats: RecordStats) => void,
  getWeapon: () => CombatWeapon,
  onHit: (hit: Hit) => void,
) {
  const c = canvas.getContext('2d', { alpha: false })!
  const backdrop = document.createElement('canvas')
  const back = backdrop.getContext('2d')!
  let stage = 0
  let dpr = 0
  function resize() {
    const rect = canvas.getBoundingClientRect()
    dpr = window.devicePixelRatio || 1
    backdrop.width = canvas.width = Math.max(1, Math.round(rect.width * dpr))
    backdrop.height = canvas.height = Math.max(1, Math.round(rect.height * dpr))
    for (const ctx of [c, back]) ctx.setTransform(canvas.width / 390, 0, 0, canvas.height / 372, 0, 0)
    stage = 0
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  const encounter = { ...training }
  const effects = new Effects()
  let state = startCombat(encounter)
  const stats = { kills: 0, highest: 0, total: 0 }
  let elapsed = 0
  let lastHit = -1000
  let lastTime = performance.now()
  let remainder = 0
  let frameId = 0

  function frame(now: number) {
    if (dpr !== window.devicePixelRatio) resize()
    remainder += effects.advance(Math.min(100, Math.max(0, now - lastTime)))
    const current = getWeapon()
    if (encounter.main.kind !== current.kind) state.mainMs = stepMs
    encounter.main = current
    lastTime = now
    while (remainder >= stepMs) {
      remainder -= stepMs
      elapsed += stepMs
      const result = stepCombat(state, encounter, Math.random)
      state = result.state
      for (const hit of result.hits) {
        lastHit = elapsed
        effects.impact(hit)
        onHit(hit)
        if (stopDuration(hit)) remainder = 0
        stats.highest = Math.max(stats.highest, hit.damage)
        stats.total += hit.damage
        if (hit.killed) stats.kills++
        report({ ...stats })
      }
    }

    if (stage !== state.stage) {
      stage = state.stage
      paintAltar(back, stage)
    }
    c.save()
    c.fillStyle = '#08090c'
    c.fillRect(0, 0, 390, 372)
    effects.shakeScene(c, elapsed)
    c.drawImage(backdrop, 0, 0, 390, 372)
    for (let i = 0; i < 58; i++) {
      const x = (i * 157 % 390) + Math.sin(i + elapsed / 690) * 13
      const y = 315 - (elapsed * (.015 + i % 4 * .008) + i * 87) % 238
      c.fillStyle = i % 3 === 0 ? '#ffefad' : '#ff7534'
      c.fillRect(x, y, 1.25, 1.5 + i % 3)
    }
    const impact = Math.max(0, 1 - (elapsed - lastHit) / 230)
    c.globalAlpha = state.hp ? 1 : state.respawnMs / 900
    knight(c, impact ** 2, elapsed, current.kind)
    c.globalAlpha = state.enemy.hp ? 1 : state.respawnMs / 450
    revenant(c, impact, elapsed, state.enemy.isBoss)
    if (impact > 0) glow(c, 272, 222, 64, 'rgba(255,160,80,' + impact + ')')
    c.globalAlpha = 1
    effects.draw(c)
    c.restore()
    hud(c, state)
    frameId = requestAnimationFrame(frame)
  }
  frameId = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(frameId)
    observer.disconnect()
  }
}
