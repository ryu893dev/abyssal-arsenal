import { useEffect, useRef, useState } from 'react'
import { formatLargeNumber } from '../engine/numbers'
import { runBattle } from '../renderer/battle'
import { ArsenalMark } from './ArsenalMark'
import { MetalFrame } from './MetalFrame'

export function App({ saveError = false }: { saveError?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [stats, setStats] = useState({ kills: 0, highest: 0, total: 0 })
  useEffect(() => runBattle(canvas.current!, setStats), [])

  return (
    <main className="game-shell">
      <section className="battle">
        <canvas ref={canvas} aria-label="深淵の祭壇での自動戦闘" />
      </section>
      <MetalFrame className="console">
        <header className="wordmark">
          <ArsenalMark className="crest" />
          <div>
            <h1 lang="en">ABYSSAL ARSENAL</h1>
            <p>アビサル・アーセナル</p>
          </div>
        </header>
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
