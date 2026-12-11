import { z } from 'zod'
import { saveSchema, SCHEMA_VERSION, type SaveData } from '../engine/types'

const header = z.object({ schemaVersion: z.int().nonnegative() })

// Each step upgrades one explicit version. Unversioned data is never a fresh save.
const migrations: Record<number, (data: object) => object> = {
  0: data => ({ settings: { units: 'ja' }, ...data, schemaVersion: 1 }),
}

export function migrateSave(input: unknown): SaveData {
  const { schemaVersion } = header.parse(input)
  if (schemaVersion > SCHEMA_VERSION) throw new Error('新しいバージョンのセーブデータです')

  let data = input
  for (let version = schemaVersion; version < SCHEMA_VERSION; version++) {
    const upgrade = migrations[version]
    if (!upgrade || !data || typeof data !== 'object') {
      throw new Error('未対応のセーブ形式です')
    }
    data = upgrade(data)
  }
  return saveSchema.parse(data)
}

export function exportSaveJson(save: SaveData): string {
  return JSON.stringify(saveSchema.parse(save))
}

export function exportSaveCode(save: SaveData): string {
  const bytes = new TextEncoder().encode(exportSaveJson(save))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export function importSaveCode(code: string): SaveData {
  const binary = atob(code.trim())
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
  const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  return migrateSave(JSON.parse(json))
}
