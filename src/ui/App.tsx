import { ArsenalMark } from './ArsenalMark'
import { MetalFrame } from './MetalFrame'

export function App() {
  return (
    <main className="game-shell">
      <MetalFrame className="title-screen">
        <ArsenalMark className="crest" />
        <div className="wordmark">
          <h1 lang="en">ABYSSAL ARSENAL</h1>
          <p>アビサル・アーセナル</p>
        </div>
        <p className="status">開発中</p>
      </MetalFrame>
    </main>
  )
}
