import type { Hit } from '../engine/combat'
import { beatSeconds, createMixer, playBeat, playHit, type Mixer } from './synth'

export const defaults = {
  bgm: { enabled: true, volume: 35 },
  se: { enabled: true, volume: 55 },
}
export type Levels = typeof defaults
export type Channel = keyof Levels

export function gainFor(level: Levels[Channel]) {
  return level.enabled ? Math.max(0, Math.min(100, level.volume)) / 100 : 0
}

export class Sound {
  private ctx?: AudioContext
  private mixer?: Mixer
  private timer?: number
  private next = 0
  private beat = 0
  private levels = defaults

  setLevels(levels: Levels) {
    this.levels = levels
    if (!this.ctx || !this.mixer) return
    for (const channel of ['bgm', 'se'] as const) {
      const gain = this.mixer[channel].gain
      gain.cancelScheduledValues(this.ctx.currentTime)
      gain.setTargetAtTime(gainFor(levels[channel]), this.ctx.currentTime, .012)
    }
  }

  hit(hit: Hit) {
    if (this.ctx?.state === 'running' && this.mixer && gainFor(this.levels.se)) {
      playHit(this.mixer, hit, this.ctx.currentTime)
    }
  }

  private schedule = () => {
    if (this.ctx?.state !== 'running' || !this.mixer) return
    const now = this.ctx.currentTime
    if (this.next < now) this.next = now + .015
    while (this.next < now + .18) {
      if (gainFor(this.levels.bgm)) playBeat(this.mixer, this.beat, this.next)
      this.next += beatSeconds
      this.beat = (this.beat + 1) % 32
    }
  }

  attach(onReady: (ready: boolean) => void) {
    const sync = () => {
      const running = this.ctx?.state === 'running'
      onReady(running)
      if (running && this.timer === undefined) {
        this.schedule()
        this.timer = window.setInterval(this.schedule, 75)
      } else if (!running) {
        window.clearInterval(this.timer)
        this.timer = undefined
      }
    }
    const unlock = () => {
      if (document.hidden || this.ctx?.state === 'running') return
      try {
        if (!this.ctx) {
          const ctx = new AudioContext()
          this.mixer = createMixer(ctx)
          this.ctx = ctx
          ctx.onstatechange = sync
          this.mixer.bgm.gain.value = gainFor(this.levels.bgm)
          this.mixer.se.gain.value = gainFor(this.levels.se)
        }
        // Run both calls synchronously inside the gesture, including on iOS touchend.
        const ctx = this.ctx
        void ctx.resume().catch(() => { /* retry on the next gesture */ })
        const silent = ctx.createBufferSource()
        silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
        silent.connect(ctx.destination)
        silent.start()
        sync()
      } catch {
        onReady(false)
      }
    }
    const visibility = () => {
      if (!this.ctx) return
      if (document.hidden) void this.ctx.suspend().catch(() => {})
      else unlock()
    }
    const gestures = ['pointerdown', 'touchend', 'click', 'keydown']
    const options = { capture: true, passive: true }
    for (const event of gestures) document.addEventListener(event, unlock, options)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      for (const event of gestures) document.removeEventListener(event, unlock, options)
      document.removeEventListener('visibilitychange', visibility)
      window.clearInterval(this.timer)
      this.timer = undefined
      if (this.ctx) {
        this.ctx.onstatechange = null
        void this.ctx.close()
      }
      this.ctx = undefined
      this.mixer = undefined
      this.next = this.beat = 0
    }
  }
}
