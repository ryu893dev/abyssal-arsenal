import type { CriticalTier, Hit } from '../engine/combat'
import { formatLargeNumber } from '../engine/numbers'
import { glow, shape, type Brush } from './art'

export const tierNames = ['通常', '痛撃', '烈撃', '血撃', '神撃'] as const
const colors = ['#fff9ee', '#ffdf51', '#ff912f', '#ff4146', '#fff8cf']
const sparks = { demonic: '#ff3440', sacred: '#8cffff', greatsword: '#ffae53', twinBlades: '#b9d6ff' }

export function stopDuration(hit: Hit) {
  return Math.max(hit.killed ? (hit.overkill > 0 ? 45 : 25) : 0, hit.tier === 4 ? 55 : hit.tier === 3 ? 35 : 0)
}

export function numberPosition(ageMs: number, direction: number, tier: CriticalTier) {
  const t = ageMs / 1000
  return { x: 273 + direction * 73 * t, y: 188 - (275 + tier * 23) * t + 415 * t * t }
}

function slash(c: Brush, hit: Hit, t: number) {
  const color = sparks[hit.kind]
  c.save()
  c.translate(270, 218)
  c.globalAlpha = (1 - t) ** 1.6
  const size = .87 + .46 * t
  c.scale(size, size)
  glow(c, 0, 0, 85, color + 'bd')
  c.shadowColor = color
  c.shadowBlur = 8
  switch (hit.kind) {
    case 'demonic':
      c.rotate(-.28 + t * .66)
      shape(c, 'M-131 20Q52 59 78-107Q68 75-131 20Z', '#0a0613')
      shape(c, 'M-138 24Q32 36 86-105Q64 57-138 24Z', '#f3102e')
      shape(c, 'M-131 24Q32 45 86-105Q48 49-131 24Z', '#fff4d8')
      shape(c, 'M-73 54Q44 47 80-57Q49 53-73 54Z', '#ff4735')
      break
    case 'sacred':
      c.rotate(-.16 + t * .22)
      for (let i = 0; i < 2; i++) {
        shape(c, 'M-126 0L-15-6L0-16L15-6L104 0L15 6L0 16L-15 6Z', '#79eaff')
        shape(c, 'M-132 0L-6-4L0-12L6-4L115 0L6 4L0 12L-6 4Z', '#fffce4', '#fff2a1')
        c.rotate(Math.PI / 2)
      }
      break
    case 'greatsword':
      c.rotate(.87)
      shape(c, 'M-126 0L-53-13L-71-21L46-15L95 0L18 19L-85 26L-53 14Z', '#fe6a18')
      shape(c, 'M-155 0L-33-9L87 0L-38 14Z', '#fff9ce')
      c.beginPath()
      c.ellipse(0, 0, 14 + t * 72, 32 + t * 134, 0, 0, Math.PI * 2)
      c.strokeStyle = '#ffd487'
      c.lineWidth = 6 * (1 - t)
      c.stroke()
      break
    case 'twinBlades':
      for (let i = 0; i < 4; i++) {
        const phase = t - i * .14
        if (phase < 0) continue
        c.save()
        c.translate(phase * 60 - 20, (i - 1.5) * 15)
        c.rotate(i % 2 ? .23 : -.34)
        shape(c, 'M-125 1L-12-6L99 0L-19 5Z', i % 2 ? '#9185fb' : '#51cfff')
        shape(c, 'M-112 0L-13-2L107 0L-13 2Z', '#ffffff')
        c.restore()
      }
  }
  c.restore()
}

function popup(c: Brush, hit: Hit, age: number, direction: number) {
  const tier = hit.tier
  const { x, y } = numberPosition(age, direction, tier)
  c.save()
  c.translate(x, y)
  const scale = 1 + .32 * Math.sin(Math.min(1, age / 170) * Math.PI)
  c.scale(scale, scale)
  c.globalAlpha = Math.min(1, (810 - age) / 230)
  c.font = 'italic bold ' + (22 + tier * 5) + 'px monospace'
  c.textAlign = 'center'
  c.lineJoin = 'round'
  c.lineWidth = 4
  c.strokeStyle = '#120a11'
  c.fillStyle = colors[tier]
  c.shadowColor = tier === 4 ? '#ffbe32' : colors[tier]
  c.shadowBlur = tier * 3
  const value = formatLargeNumber(hit.damage)
  c.strokeText(value, 0, 0, 110)
  c.fillText(value, 0, 0, 110)
  if (tier > 0) {
    c.font = 'bold 14px serif'
    c.strokeText(tierNames[tier], 0, -24 - tier * 4)
    c.fillText(tierNames[tier], 0, -24 - tier * 4)
  }
  c.restore()
}

function burst(hit: Hit, direction: number) {
  const particles = Array.from({ length: (hit.killed ? 31 : 13) + hit.tier * 5 }, () => {
    const angle = Math.random() * Math.PI * 2
    const velocity = 70 + Math.random() * 310
    return {
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 80,
      life: .2 + Math.random() * .4,
    }
  })
  return { hit, direction, age: 0, particles }
}

export class Effects {
  private bursts: ReturnType<typeof burst>[] = []
  private direction = 1
  private stop = 0
  private shake = 0
  private flash = 0

  impact(hit: Hit) {
    this.direction *= -1
    this.bursts.push(burst(hit, this.direction))
    if (this.bursts.length > 12) this.bursts.shift()
    const duration = stopDuration(hit)
    this.stop = Math.max(this.stop, duration)
    this.shake = Math.max(this.shake, duration ? duration / 7 : hit.kind === 'greatsword' ? 3 : 1.3)
    if (duration) this.flash = 68
  }

  // Only the flash runs during hit stop. Never feed frozen time back into the simulation.
  advance(delta: number) {
    this.flash = Math.max(0, this.flash - delta)
    const active = Math.max(0, delta - this.stop)
    this.stop = Math.max(0, this.stop - delta)
    this.shake *= Math.exp(-active / 78)
    for (const b of this.bursts) b.age += active
    while (this.bursts.length && this.bursts[0].age >= 810) this.bursts.shift()
    return active
  }

  shakeScene(c: Brush, elapsed: number) {
    c.translate(Math.cos(elapsed * .15) * this.shake, Math.sin(elapsed * .21) * this.shake * .64)
  }

  draw(c: Brush) {
    for (const { age, hit, particles } of this.bursts) {
      if (age < 320) slash(c, hit, age / 320)
      const t = age / 1000
      for (const { vx, vy, life } of particles) {
        if (t >= life) continue
        c.globalAlpha = 1 - t / life
        const x = 270 + vx * t
        const y = 218 + vy * t + 380 * t * t
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + vx * .035, y + (vy + 760 * t) * .035)
        c.strokeStyle = vx > 0 ? sparks[hit.kind] : '#fff6c8'
        c.lineWidth = 2
        c.stroke()
      }
      c.globalAlpha = 1
    }
    if (this.flash > 0) {
      c.save()
      c.globalCompositeOperation = 'difference'
      c.fillStyle = 'rgba(255,245,228,' + this.flash / 175 + ')'
      c.fillRect(0, 0, 390, 372)
      c.restore()
    }
    for (const b of this.bursts) popup(c, b.hit, b.age, b.direction)
  }
}
