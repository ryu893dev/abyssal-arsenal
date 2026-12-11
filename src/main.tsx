import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { openSaveSession } from './storage/session'
import { App } from './ui/App'
import './index.css'

const element = document.getElementById('root')
if (!element) throw new Error('Missing #root element')

const root = createRoot(element)
function render(saveError = false) {
  root.render(
    <StrictMode>
      <App saveError={saveError} />
    </StrictMode>,
  )
}

function reportSaveError() {
  render(true)
}

render()
const autosave = openSaveSession()
  .then(session => session.startAutoSave(reportSaveError))
  .catch(reportSaveError)

import.meta.hot?.dispose(() => {
  void autosave.then(stop => stop?.())
  root.unmount()
})
