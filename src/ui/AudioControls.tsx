import { useEffect, useState } from 'react'
import { defaults, type Channel, type Levels, type Sound } from '../audio/sound'

const channels = ['bgm', 'se'] as const

export function AudioControls({ sound }: { sound: Sound }) {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [levels, setLevels] = useState(defaults)
  useEffect(() => sound.attach(setReady), [sound])

  function change(channel: Channel, update: Partial<Levels[Channel]>) {
    const next = { ...levels, [channel]: { ...levels[channel], ...update } }
    sound.setLevels(next)
    setLevels(next)
  }

  return (
    <div className="audio" onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>
      {channels.map(channel => (
        <button key={channel} aria-pressed={levels[channel].enabled}
          onClick={() => change(channel, { enabled: !levels[channel].enabled })}>
          {channel.toUpperCase()}
        </button>
      ))}
      <button aria-label="音量設定" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M3 6H21M3 12H21M3 18H21" />
          <g fill="var(--abyss)">
            <circle cx="8" cy="6" r="2" /><circle cx="16" cy="12" r="2" /><circle cx="10" cy="18" r="2" />
          </g>
        </svg>
      </button>
      {!ready && !open && <span className="audio-hint">タップで音声開始</span>}
      {open && (
        <div className="levels">
          {channels.map(channel => (
            <label key={channel}>
              {channel.toUpperCase()}
              <input type="range" min="0" max="100" aria-label={channel.toUpperCase() + '音量'}
                value={levels[channel].volume}
                onChange={event => change(channel, { volume: event.target.valueAsNumber })} />
              <span>{levels[channel].volume}%</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
