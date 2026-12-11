import { saveSchema, type SaveData } from '../engine/types'
import { migrateSave } from './codec'

const databaseName = 'abyssal-arsenal'
const objectStore = 'saves'
const slot = 'current'
export const LOCAL_KEY = `${databaseName}:${slot}`

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    let blocked = false
    request.onblocked = () => {
      blocked = true
      reject(new Error('他のタブがデータベースの更新をブロックしています'))
    }
    request.onupgradeneeded = () => request.result.createObjectStore(objectStore)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      if (blocked) request.result.close()
      else resolve(request.result)
    }
  })
}

class SaveConflict extends Error {
  constructor() {
    super('別のセーブデータが見つかりました。再読み込みしてください')
  }
}

function checkRevision(raw: unknown, lastSeen: number) {
  if (raw === undefined) return
  try {
    if (migrateSave(raw).savedAt <= lastSeen) return
  } catch {
    // Protect damaged and future saves as well as newer progress.
  }
  throw new SaveConflict()
}

interface Write {
  save: SaveData
  lastSeen: number
}

async function accessDatabase(write?: Write): Promise<unknown> {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(objectStore, write ? 'readwrite' : 'readonly')
      const store = tx.objectStore(objectStore)
      const request = store.get(slot)
      // Compare and put in one transaction so a stale tab cannot clobber a restore.
      if (write) {
        request.onsuccess = () => {
          try {
            checkRevision(request.result, write.lastSeen)
            store.put(write.save, slot)
          } catch (error) {
            reject(error)
            tx.abort()
          }
        }
      }
      tx.oncomplete = () => resolve(request.result)
      tx.onabort = () => reject(tx.error ?? new Error('セーブ処理が中断されました'))
    })
  } finally {
    db.close()
  }
}

function readLocal(): unknown {
  const json = localStorage.getItem(LOCAL_KEY)
  return json === null ? undefined : JSON.parse(json)
}

export async function loadSave(): Promise<SaveData | undefined> {
  const [primary, fallback] = await Promise.allSettled([
    accessDatabase(),
    Promise.resolve().then(() => localStorage.getItem(LOCAL_KEY)),
  ])
  if (primary.status === 'rejected' && fallback.status === 'rejected') {
    throw new AggregateError([primary.reason, fallback.reason], '保存領域を利用できません')
  }

  // Validate outside the I/O fallback. A corrupt or newer schema must stop autosave.
  const fromDb = primary.status === 'fulfilled' && primary.value !== undefined
    ? migrateSave(primary.value) : undefined
  const fromLocal = fallback.status === 'fulfilled' && fallback.value !== null
    ? migrateSave(JSON.parse(fallback.value)) : undefined

  if (!fromDb) return fromLocal
  return fromLocal && fromLocal.savedAt > fromDb.savedAt ? fromLocal : fromDb
}

export async function writeSave(data: SaveData, lastSeen: number): Promise<void> {
  const save = saveSchema.parse(data)
  try {
    checkRevision(readLocal(), lastSeen)
  } catch (error) {
    // Browsers may block localStorage independently of IndexedDB.
    if (error instanceof SaveConflict || error instanceof SyntaxError) throw error
  }
  try {
    await accessDatabase({ save, lastSeen })
  } catch (dbError) {
    if (dbError instanceof SaveConflict) throw dbError
    try {
      checkRevision(readLocal(), lastSeen)
      localStorage.setItem(LOCAL_KEY, JSON.stringify(save))
    } catch (localError) {
      throw new AggregateError([dbError, localError], 'セーブに失敗しました')
    }
  }
}
