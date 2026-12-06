/*
 * Хранение большого JSON в Telegram CloudStorage (ключ ≤ 128 символов, значение ≤ 4096 символов).
 *
 * Данные режутся на куски, и каждая запись — новое «поколение»: куски пишутся под новыми ключами
 * gi_<поколение>_<i>, и только в конце одним setItem переключается указатель gi_meta.
 * Если запись прервалась (Telegram закрыли посреди сохранения), указатель остаётся на прошлой
 * целой копии. При чтении сверяются длина и контрольная сумма — испорченные данные не принимаются.
 *
 * Модуль не знает про window: хранилище передаётся параметром (так его можно проверить тестами).
 */

export interface KV {
  setItem(key: string, value: string, cb?: (err: string | null, ok?: boolean) => void): void
  getItem(key: string, cb: (err: string | null, value?: string) => void): void
  getItems(keys: string[], cb: (err: string | null, values?: Record<string, string>) => void): void
  removeItems(keys: string[], cb?: (err: string | null, ok?: boolean) => void): void
  getKeys?(cb: (err: string | null, keys?: string[]) => void): void
}

/** Указатель на текущую копию. Старый формат (до поколений) — только { n, t }. */
export interface Meta {
  v?: 2
  /** Поколение; нет у старого формата. */
  g?: string
  n: number
  len?: number
  h?: string
  t: number
}

export const META_KEY = 'gi_meta'
const CHUNK = 4000
const MAX_CHUNKS = 900
const WRITE_BATCH = 8
const READ_BATCH = 50
/** Чужое поколение моложе этого не трогаем при уборке: возможно, другое устройство пишет его прямо сейчас. */
const GC_GRACE_MS = 2 * 60_000
export const CALL_TIMEOUT_MS = 10_000

export function call<T>(fn: (cb: (err: string | null, v?: T) => void) => void, ms = CALL_TIMEOUT_MS): Promise<T | undefined> {
  return new Promise<T | undefined>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Telegram не ответил вовремя')), ms)
    try {
      fn((err, v) => {
        clearTimeout(timer)
        if (err) reject(new Error(String(err)))
        else resolve(v)
      })
    } catch (e) {
      clearTimeout(timer)
      reject(e as Error)
    }
  })
}

/** FNV-1a (32 бита) — чтобы заметить склейку кусков от разных записей. */
export function hash(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

/** Режет строку на куски, не разрывая суррогатные пары (эмодзи), иначе Telegram испортит символ. */
export function split(s: string, size = CHUNK): string[] {
  const out: string[] = []
  let i = 0
  while (i < s.length) {
    let end = Math.min(i + size, s.length)
    const last = s.charCodeAt(end - 1)
    if (end < s.length && last >= 0xd800 && last <= 0xdbff) end--
    out.push(s.slice(i, end))
    i = end
  }
  return out
}

export const genOf = (m: Meta | null | undefined) => (m ? (m.g ?? `legacy-${m.t}`) : null)
const keyOf = (m: Meta, i: number) => (m.g ? `gi_${m.g}_${i}` : `gi_${i}`)
const newGen = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

export async function readMeta(c: KV): Promise<Meta | null> {
  const raw = await call<string>((cb) => c.getItem(META_KEY, cb))
  if (!raw) return null
  const m = JSON.parse(raw) as Meta
  if (typeof m?.n !== 'number') throw new Error('Облако: повреждён указатель')
  return m
}

/** Прочитать текущую копию. Бросает ошибку, если данные неполные или не сходится контрольная сумма. */
export async function load(c: KV, known?: Meta | null): Promise<{ json: string | null; meta: Meta | null }> {
  const meta = known === undefined ? await readMeta(c) : known
  if (!meta || meta.n === 0) return { json: null, meta }
  const keys = Array.from({ length: meta.n }, (_, i) => keyOf(meta, i))
  const parts: string[] = []
  for (let i = 0; i < keys.length; i += READ_BATCH) {
    const batch = keys.slice(i, i + READ_BATCH)
    const vals = await call<Record<string, string>>((cb) => c.getItems(batch, cb))
    for (const k of batch) {
      const v = vals?.[k]
      if (!v) throw new Error('Облако: не хватает части данных')
      parts.push(v)
    }
  }
  const json = parts.join('')
  if (meta.g && (json.length !== meta.len || hash(json) !== meta.h)) throw new Error('Облако: данные повреждены')
  return { json, meta }
}

/** Записать новую копию. prev — указатель, который был до записи (для уборки, если нет getKeys). */
export async function save(c: KV, json: string, prev?: Meta | null): Promise<Meta> {
  const parts = split(json)
  if (parts.length > MAX_CHUNKS) throw new Error('Слишком много данных для облака Telegram')
  const meta: Meta = { v: 2, g: newGen(), n: parts.length, len: json.length, h: hash(json), t: Date.now() }
  for (let i = 0; i < parts.length; i += WRITE_BATCH) {
    await Promise.all(parts.slice(i, i + WRITE_BATCH).map((p, j) => call<boolean>((cb) => c.setItem(keyOf(meta, i + j), p, cb))))
  }
  await call<boolean>((cb) => c.setItem(META_KEY, JSON.stringify(meta), cb))
  await cleanup(c, meta, prev).catch(() => undefined)
  return meta
}

/** Убрать куски старых копий (и недописанных, если они старше пары минут). */
export async function cleanup(c: KV, keep: Meta, prev?: Meta | null, now = Date.now()): Promise<string[]> {
  let stale: string[]
  if (c.getKeys) {
    const keys = (await call<string[]>((cb) => c.getKeys!(cb))) ?? []
    stale = keys.filter((k) => {
      if (k === META_KEY || !k.startsWith('gi_')) return false
      if (/^gi_\d+$/.test(k)) return true // старый формат
      const m = /^gi_([0-9a-z]+)-[0-9a-z]+_\d+$/.exec(k)
      if (!m) return false
      if (k.startsWith(`gi_${keep.g}_`)) return false
      return now - parseInt(m[1], 36) > GC_GRACE_MS
    })
  } else {
    stale = prev && genOf(prev) !== genOf(keep) ? Array.from({ length: prev.n }, (_, i) => keyOf(prev, i)) : []
  }
  for (let i = 0; i < stale.length; i += READ_BATCH) {
    const batch = stale.slice(i, i + READ_BATCH)
    await call<boolean>((cb) => c.removeItems(batch, cb))
  }
  return stale
}
