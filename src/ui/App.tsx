import { useEffect, useRef, useState } from 'react'
import { AudioControls } from './AudioControls'
import { Sound } from '../audio/sound'
import { formatLargeNumber } from '../engine/numbers'
import { tierNames } from '../renderer/effects'
import { WeaponMark } from './WeaponMark'
import { demoWeapon, runBattle, weapons } from '../renderer/battle'
import { ArsenalMark } from './ArsenalMark'
import { MetalFrame } from './MetalFrame'

export function App({ saveError = false }: { saveError?: boolean }) {
  const [sound] = useState(() => new Sound())
  const canvas = useRef<HTMLCanvasElement>(null)
  const [stats, setStats] = useState({ kills: 0, highest: 0, total: 0 })
  const [kind, setKind] = useState<keyof typeof weapons>('demonic')
  const [tier, setTier] = useState(-1)
  const weapon = useRef(demoWeapon(kind, tier))
  useEffect(() => { weapon.current = demoWeapon(kind, tier) }, [kind, tier])
  useEffect(() => runBattle(canvas.current!, setStats, () => weapon.current, hit => sound.hit(hit)), [sound])

  return (
    <main className="game-shell">
      <section className="battle">
        <canvas ref={canvas} aria-label="深淵の祭壇での自動戦闘" />
        <AudioControls sound={sound} />
      </section>
      <MetalFrame className="console">
        <header className="wordmark">
          <ArsenalMark className="crest" />
          <div>
            <h1 lang="en">ABYSSAL ARSENAL</h1>
            <p>アビサル・アーセナル</p>
          </div>
        </header>
        <h2 className="divider">試し斬り</h2>
        <div className="weapons" role="group" aria-label="武器種">
          {(Object.keys(weapons) as (keyof typeof weapons)[]).map(key => (
            <button key={key} aria-pressed={kind === key} onClick={() => setKind(key)}>
              <WeaponMark kind={key} />
              {weapons[key].name}
            </button>
          ))}
        </div>
        <div className="tiers" role="group" aria-label="クリティカル階層">
          {['自動', ...tierNames].map((name, i) => (
            <button key={name} aria-pressed={tier === i - 1} onClick={() => setTier(i - 1)}>{name}</button>
          ))}
        </div>
        <h2 className="divider">戦闘記録</h2>
        <dl className="records">
          <div><dt>討伐数</dt><dd>{formatLargeNumber(stats.kills)}</dd></div>
          <div><dt>最大ダメージ</dt><dd>{formatLargeNumber(stats.highest)}</dd></div>
          <div><dt>総ダメージ</dt><dd>{formatLargeNumber(stats.total)}</dd></div>
        </dl>
        {saveError && <p role="alert">セーブデータを読み書きできません</p>}
      </MetalFrame>
    </main>
  )
}
