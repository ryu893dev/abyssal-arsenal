import { createInitialSave, type SaveData } from '../engine/types'
import { exportSaveCode, importSaveCode } from './codec'
import { loadSave, writeSave } from './store'

export const AUTOSAVE_MS = 15_000

export async function openSaveSession() {
  const saved = await loadSave()
  let lastSeen = saved?.savedAt ?? -1
  let current = saved ?? createInitialSave()
  let pending = Promise.resolve()

  // Serialize timer, lifecycle, event and restore writes. A failed write can be retried.
  function enqueue(replacement?: SaveData) {
    const operation = pending.then(async () => {
      const snapshot = { ...(replacement ?? current), savedAt: Math.max(Date.now(), lastSeen + 1) }
      await writeSave(snapshot, lastSeen)
      lastSeen = snapshot.savedAt
      if (replacement) current = snapshot
      else current.savedAt = snapshot.savedAt
    })
    pending = operation.catch(() => {})
    return operation
  }

  function startAutoSave(onError: (reason: unknown) => void) {
    const save = () => { void enqueue().catch(onError) }
    const timer = setInterval(save, AUTOSAVE_MS)
    document.addEventListener('visibilitychange', save)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', save)
    }
  }

  return {
    get data() { return current },
    saveNow: () => enqueue(),
    startAutoSave,
    exportCode: () => exportSaveCode(current),
    async importCode(code: string) {
      await enqueue(importSaveCode(code))
    },
  }
}
