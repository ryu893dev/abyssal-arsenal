import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createInitialSave } from '../engine/types'
import { exportSaveCode, importSaveCode } from './codec'
import { openSaveSession } from './session'
import { LOCAL_KEY, loadSave, writeSave } from './store'

function mockStorage() {
  let value: string | null = null
  return {
    getItem: vi.fn(() => value),
    setItem: vi.fn((_key: string, json: string) => { value = json }),
  }
}

beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('localStorage', mockStorage())
  vi.stubGlobal('document', new EventTarget())
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('opens a new database and persists important events through IndexedDB', async () => {
  expect(await loadSave()).toBeUndefined()
  const session = await openSaveSession()
  session.data.stage = 20
  await session.saveNow()
  expect((await openSaveSession()).data).toEqual(session.data)
  expect(localStorage.setItem).not.toHaveBeenCalled()
})

test('falls back on transaction abort and reads the newest copy after recovery', async () => {
  await writeSave(createInitialSave(10), -1)
  const put = IDBObjectStore.prototype.put
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(function (this: IDBObjectStore, value, key) {
    const request = put.call(this, value, key)
    this.transaction.abort()
    return request
  })
  await writeSave(createInitialSave(20), 10)
  expect(localStorage.setItem).toHaveBeenCalledOnce()
  expect((await loadSave())?.savedAt).toBe(20)
  await writeSave(createInitialSave(30), 20)
  expect((await loadSave())?.savedAt).toBe(30)
})

test('saves at 15 seconds and on visibility changes, then removes both listeners', async () => {
  vi.stubGlobal('indexedDB', undefined)
  vi.useFakeTimers()
  const session = await openSaveSession()
  const onError = vi.fn()
  const stop = session.startAutoSave(onError)
  await vi.advanceTimersByTimeAsync(14_999)
  expect(localStorage.setItem).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  expect(localStorage.setItem).toHaveBeenCalledOnce()
  session.data.stage = 42
  document.dispatchEvent(new Event('visibilitychange'))
  await vi.advanceTimersByTimeAsync(0)
  expect((await loadSave())?.stage).toBe(42)
  stop()
  document.dispatchEvent(new Event('visibilitychange'))
  await vi.advanceTimersByTimeAsync(30_000)
  expect(localStorage.setItem).toHaveBeenCalledTimes(2)
  expect(onError).not.toHaveBeenCalled()
})

test('a corrupted backup cannot be overwritten by a fresh session', async () => {
  localStorage.setItem(LOCAL_KEY, 'invalid')
  await expect(openSaveSession()).rejects.toThrow()
  expect(localStorage.getItem(LOCAL_KEY)).toBe('invalid')
})

test('failed restore leaves the session intact and later writes still work', async () => {
  vi.stubGlobal('indexedDB', undefined)
  const session = await openSaveSession()
  const initial = session.exportCode()
  await expect(session.importCode('!')).rejects.toThrow()
  const replacement = exportSaveCode({ ...session.data, stage: 10 })
  vi.mocked(localStorage.setItem).mockImplementationOnce(() => { throw new Error('quota') })
  await expect(session.importCode(replacement)).rejects.toThrow()
  expect(session.exportCode()).toBe(initial)
  await Promise.all([session.importCode(replacement), session.saveNow()])
  expect(importSaveCode(session.exportCode()).stage).toBe(10)
  expect((await loadSave())?.stage).toBe(10)
})

test('unavailable storage is reported and does not produce a fake new game', async () => {
  vi.stubGlobal('localStorage', undefined)
  await writeSave(createInitialSave(77), -1)
  expect((await loadSave())?.savedAt).toBe(77)
  vi.stubGlobal('indexedDB', undefined)
  await expect(openSaveSession()).rejects.toThrow()
})

test.each([true, false])('stale autosave cannot overwrite an import (IndexedDB: %s)', async enabled => {
  if (!enabled) vi.stubGlobal('indexedDB', undefined)
  vi.spyOn(Date, 'now').mockReturnValue(100)
  const stale = await openSaveSession()
  await stale.saveNow()
  const active = await openSaveSession()
  await active.importCode(exportSaveCode({ ...active.data, stage: 51 }))
  await expect(stale.saveNow()).rejects.toThrow(/再読み込み/)
  expect((await loadSave())?.stage).toBe(51)
})
