import { expect, test } from 'vitest'
import { createInitialSave } from '../engine/types'
import { exportSaveCode, exportSaveJson, importSaveCode, migrateSave } from './codec'

test('Base64 and JSON preserve Japanese text and inventories larger than a call stack', () => {
  const data = createInitialSave(100)
  data.ascension.unlockedNodes = Array.from({ length: 12000 }, (_, i) => '魂の刻印' + i)
  const code = exportSaveCode(data)
  expect(code).toMatch(/^[A-Za-z0-9+/]+=*$/)
  expect(importSaveCode(code)).toEqual(data)
  expect(JSON.parse(exportSaveJson(data))).toEqual(data)
})

test('migrates version 0 without changing the source', () => {
  const original = createInitialSave(123)
  const legacy: Record<string, unknown> = { ...original, schemaVersion: 0 }
  delete legacy.settings
  expect(migrateSave(legacy)).toEqual(original)
  expect(legacy).not.toHaveProperty('settings')
  expect(legacy.schemaVersion).toBe(0)
})

test.each(['!!', btoa('bad json'), btoa('{}'), btoa('{"schemaVersion":1}'), btoa('\xff')])(
  'rejects invalid save code %s', code => {
    expect(() => importSaveCode(code)).toThrow()
  },
)

test('rejects future schema and malformed numeric values', () => {
  const data = createInitialSave()
  expect(() => migrateSave({ ...data, schemaVersion: 2 })).toThrow(/新しい/)
  expect(() => exportSaveCode({ ...data, stage: Infinity })).toThrow()
})
