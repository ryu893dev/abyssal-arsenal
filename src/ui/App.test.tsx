import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from './App'

test('初期画面にゲームタイトルと装飾用SVGを表示する', () => {
  const html = renderToStaticMarkup(<App />)

  expect(html).toMatch(/<h1\b[^>]*>ABYSSAL ARSENAL<\/h1>/)
  expect(html).toMatch(/<svg\b[^>]*aria-hidden="true"/)
})
