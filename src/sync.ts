import { create } from 'zustand'
import * as Sentry from '@sentry/react'
import { cloudStorage } from './lib/telegram'
import * as cloud from './lib/cloud-store'
import type { KV, Meta } from './lib/cloud-store'
import { initialState, mergeStates, pickState, useStore, type State } from './store'

interface SyncState {
  status: 'off' | 'loading' | 'idle' | 'saving' | 'error'
  /** Облако прочитано после запуска. Пока нет — в облако ничего не пишем, чтобы не затереть данные. */
  loaded: boolean
  /** Когда последний раз записали в облако. */
  last: number
  /** Когда последний раз прочитали облако. */
  pulled: number
  /** Сколько карточек с прогрессом лежит в облаке. */
  cloudCards: number | null
  error?: string
}

export const useSync = create<SyncState>(() => ({ status: 'off', loaded: false, last: 0, pulled: 0, cloudCards: null }))

let storage: () => KV | undefined = cloudStorage
/** Для тестов: подменить хранилище. */
export function setSyncStorage(f: () => KV | undefined) { storage = f }

let known: string | null = null // поколение облачной копии, которое мы последний раз читали или писали
let lastSaved = '' // JSON, который сейчас лежит в облаке (насколько нам известно)
let applying = false
let queue: Promise<unknown> = Promise.resolve()
let saveTimer: ReturnType<typeof setTimeout> | undefined
let retryTimer: ReturnType<typeof setTimeout> | undefined
let retryDelay = 0

/** Операции с облаком — строго по одной, иначе две записи перемешают куски. */
function exclusive<T>(op: () => Promise<T>): Promise<T> {
  const p = queue.then(op, op)
  queue = p.catch(() => undefined)
  return p
}

const countCards = (s: Partial<State>) => Object.keys(s.cards ?? {}).length

/** Прочитать облако и слить с локальными данными. Если копия не менялась с прошлого раза — ничего не делаем. */
async function pull(c: KV, meta?: Meta | null): Promise<Meta | null> {
  const cur = meta === undefined ? await cloud.readMeta(c) : meta
  if (useSync.getState().loaded && cloud.genOf(cur) === known) return cur
  const { json } = await cloud.load(c, cur)
  if (json) {
    const remote = JSON.parse(json) as State
    if (!remote || typeof remote !== 'object') throw new Error('Облако: неизвестный формат')
    applying = true
    try {
      useStore.getState().replaceAll(mergeStates(pickState(useStore.getState()), { ...initialState(), ...remote }))
    } finally {
      applying = false
    }
    lastSaved = json
  } else lastSaved = ''
  known = cloud.genOf(cur)
  useSync.setState({ loaded: true, pulled: Date.now(), cloudCards: json ? countCards(JSON.parse(json)) : 0 })
  return cur
}

/** Записать локальное состояние в облако. Если другое устройство успело записать своё — сначала слить. */
async function push(c: KV) {
  if (!useSync.getState().loaded) return
  let meta = await cloud.readMeta(c)
  if (cloud.genOf(meta) !== known) meta = await pull(c, meta)
  const state = pickState(useStore.getState())
  const json = JSON.stringify(state)
  if (json !== lastSaved) {
    useSync.setState({ status: 'saving' })
    const m = await cloud.save(c, json, meta)
    known = cloud.genOf(m)
    lastSaved = json
    useSync.setState({ last: Date.now(), cloudCards: countCards(state) })
  }
  retryDelay = 0
  useSync.setState({ status: 'idle', error: undefined })
}

const reported = new Set<string>()

function fail(e: unknown) {
  const msg = (e as Error)?.message || String(e)
  // В Sentry (если включён) — только текст ошибки, без данных; каждую ошибку один раз за запуск.
  if (!reported.has(msg)) {
    reported.add(msg)
    Sentry.captureMessage(`sync: ${msg}`, { level: 'warning', tags: { loaded: String(useSync.getState().loaded) } })
  }
  clearTimeout(retryTimer)
  retryDelay = Math.min(retryDelay ? retryDelay * 2 : 5_000, 60_000)
  useSync.setState({
    status: 'error',
    error: useSync.getState().loaded ? msg : `${msg}. Не смог прочитать облако — сохранение в него на паузе, чтобы не затереть прогресс`,
  })
  retryTimer = setTimeout(() => void syncNow(), retryDelay)
}

/** Прочитать облако, слить и записать результат. */
export function syncNow(): Promise<void> {
  const c = storage()
  if (!c) return Promise.resolve()
  clearTimeout(retryTimer)
  return exclusive(async () => {
    try {
      if (!useSync.getState().loaded) useSync.setState({ status: 'loading' })
      await pull(c)
      await push(c)
    } catch (e) {
      fail(e)
    }
  })
}

/** Сохранить сейчас (если облако уже прочитано). */
export function saveNow(): Promise<void> {
  const c = storage()
  if (!c) return Promise.resolve()
  clearTimeout(saveTimer)
  return exclusive(async () => {
    try {
      await push(c)
    } catch (e) {
      fail(e)
    }
  })
}

let started = false

/** Синхронизация через Telegram CloudStorage: при старте слить, дальше — сохранять после каждого изменения. */
export async function startSync() {
  if (started || !storage()) return
  started = true
  useSync.setState({ status: 'loading' })
  useStore.subscribe(() => {
    if (applying) return
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => void saveNow(), 1500)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void saveNow()
    else void syncNow()
  })
  window.addEventListener('pagehide', () => void saveNow())
  await syncNow()
}

/* ------------------------------------------------ экспорт / импорт файла */

export function exportJson() {
  const data = JSON.stringify({ app: 'greek-interview', v: 1, at: new Date().toISOString(), state: pickState(useStore.getState()) }, null, 1)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `greek-interview-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function importJson(file: File, mode: 'merge' | 'replace') {
  const txt = await file.text()
  const parsed = JSON.parse(txt)
  const st = (parsed.state ?? parsed) as State
  if (!st || typeof st !== 'object' || !('profile' in st)) throw new Error('Это не файл этого приложения')
  const incoming = { ...initialState(), ...st }
  useStore.getState().replaceAll(mode === 'replace' ? incoming : mergeStates(pickState(useStore.getState()), incoming))
}
