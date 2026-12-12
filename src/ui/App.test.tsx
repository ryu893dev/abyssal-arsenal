import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from './App'

test('初期画面にゲームタイトルと装飾用SVGを表示する', () => {
  const html = renderToStaticMarkup(<App />)

  expect(html).toMatch(/<h1\b[^>]*>ABYSSAL ARSENAL<\/h1>/)
  expect(html).toMatch(/<svg\b[^>]*aria-hidden="true"/)
})

test('装飾枠は四隅にリベットを配置し、タイトルはテキストで残す', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html.match(/class="rivet"/g)).toHaveLength(4)
  expect(html).toContain('アビサル・アーセナル')
  expect(html).not.toMatch(/\p{Extended_Pictographic}/u)
})

test('戦闘Canvasと初期戦績を表示し、保存エラー時も戦闘画面を保つ', () => {
  const html = renderToStaticMarkup(<App saveError />)
  expect(html).toContain('<canvas aria-label="深淵の祭壇での自動戦闘"')
  expect(html).toContain('<dt>討伐数</dt><dd>0</dd>')
  expect(html).toContain('role="alert"')
})
