/*
 * Тесты синхронизации через Telegram CloudStorage на мок-хранилище.
 * Запуск: npm test
 */
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'

/* ---------- окружение браузера, которое нужно store/sync ---------- */
const mem = new Map<string, string>()
const localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) }
Object.assign(globalThis, {
  localStorage,
  window: { localStorage, location: { hash: '' }, addEventListener() {} },
  document: { addEventListener() {}, visibilityState: 'visible' },
  sessionStorage: { getItem: () => null },
})

const cloud = await import('../src/lib/cloud-store.ts')
const { useStore, initialState } = await import('../src/store.ts')
const sync = await import('../src/sync.ts')
type KV = import('../src/lib/cloud-store.ts').KV

/* ---------- мок CloudStorage ---------- */
class MockKV implements KV {
  data = new Map<string, string>()
  /** Сколько ещё setItem пройдёт до «закрытия приложения» (дальше — молчание, как будто WebView убит). */
  writesLeft = Infinity
  failReads = 0
  private later(fn: () => void) { setTimeout(fn, 1) }
  setItem(key: string, value: string, cb?: (e: string | null, ok?: boolean) => void) {
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(key)) return this.later(() => cb?.('KEY_INVALID'))
    if (value.length > 4096) return this.later(() => cb?.('VALUE_INVALID'))
    if (this.writesLeft <= 0) return this.later(() => cb?.('WEBVIEW_CLOSED'))
    this.writesLeft--
    this.data.set(key, value)
    this.later(() => cb?.(null, true))
  }
  getItem(key: string, cb: (e: string | null, v?: string) => void) {
    this.later(() => cb(null, this.data.get(key) ?? ''))
  }
  getItems(keys: string[], cb: (e: string | null, v?: Record<string, string>) => void) {
    if (this.failReads > 0) { this.failReads--; return this.later(() => cb('NETWORK')) }
    this.later(() => cb(null, Object.fromEntries(keys.map((k) => [k, this.data.get(k) ?? '']))))
  }
  removeItems(keys: string[], cb?: (e: string | null, ok?: boolean) => void) {
    for (const k of keys) this.data.delete(k)
    this.later(() => cb?.(null, true))
  }
  getKeys(cb: (e: string | null, k?: string[]) => void) {
    this.later(() => cb(null, [...this.data.keys()]))
  }
}

const card = (last: number) => ({ due: last + 86_400_000, ivl: 1, ease: 2.5, reps: 1, lapses: 0, step: 0, last })
/** Состояние «телефона» с N карточками и текстом с эмодзи, чтобы куски резались по суррогатным парам. */
function stateWith(n: number, prefix = 'v') {
  const s = initialState()
  for (let i = 0; i < n; i++) s.cards[`${prefix}-${i}`] = card(1_700_000_000_000 + i)
  s.profile = { ...s.profile, firstName: '🇨🇾'.repeat(3000) }
  s.profileUpdated = 1
  return s
}
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms))

/* ---------- cloud-store ---------- */

test('split не рвёт эмодзи и собирается обратно', () => {
  const s = 'a' + '😀'.repeat(5000)
  const parts = cloud.split(s, 4000)
  assert.equal(parts.join(''), s)
  for (const p of parts) {
    assert.ok(p.length <= 4000)
    const last = p.charCodeAt(p.length - 1)
    assert.ok(!(last >= 0xd800 && last <= 0xdbff), 'кусок кончается на половине эмодзи')
  }
})

test('запись и чтение большого состояния', async () => {
  const kv = new MockKV()
  const json = JSON.stringify(stateWith(800))
  await cloud.save(kv, json)
  const { json: back } = await cloud.load(kv)
  assert.equal(back, json)
})

test('прерванная запись оставляет прошлую целую копию', async () => {
  const kv = new MockKV()
  const v1 = JSON.stringify(stateWith(300))
  await cloud.save(kv, v1)
  kv.writesLeft = 5 // Telegram закрыли посреди записи
  await assert.rejects(cloud.save(kv, JSON.stringify(stateWith(600))))
  kv.writesLeft = Infinity
  assert.equal((await cloud.load(kv)).json, v1)
})

test('испорченный кусок не принимается', async () => {
  const kv = new MockKV()
  await cloud.save(kv, JSON.stringify(stateWith(300)))
  const k = [...kv.data.keys()].find((x) => x.endsWith('_2'))!
  kv.data.set(k, 'X' + kv.data.get(k)!.slice(1))
  await assert.rejects(cloud.load(kv), /повреждены/)
})

test('старый формат читается, а после записи его ключи убираются', async () => {
  const kv = new MockKV()
  const json = JSON.stringify(stateWith(200))
  const parts = cloud.split(json)
  parts.forEach((p, i) => kv.data.set(`gi_${i}`, p))
  kv.data.set('gi_meta', JSON.stringify({ n: parts.length, t: 1 }))
  assert.equal((await cloud.load(kv)).json, json)
  await cloud.save(kv, json)
  assert.ok(![...kv.data.keys()].some((k) => /^gi_\d+$/.test(k)))
  assert.equal((await cloud.load(kv)).json, json)
})

test('уборка не трогает свежее чужое поколение, но убирает старые', async () => {
  const kv = new MockKV()
  const now = Date.now()
  const old = `${(now - 10 * 60_000).toString(36)}-aaaa`
  const fresh = `${(now - 10_000).toString(36)}-bbbb`
  kv.data.set(`gi_${old}_0`, 'x')
  kv.data.set(`gi_${fresh}_0`, 'y')
  const meta = await cloud.save(kv, '{"a":1}')
  const keys = [...kv.data.keys()]
  assert.ok(!keys.includes(`gi_${old}_0`))
  assert.ok(keys.includes(`gi_${fresh}_0`))
  assert.ok(keys.includes(`gi_${meta.g}_0`))
})

test('зависший вызов Telegram завершается ошибкой по таймауту', async () => {
  await assert.rejects(cloud.call('getItem', () => {}, 30), /не ответил вовремя \(getItem\)/)
})

/* ---------- sync: перенос на новый телефон ---------- */

let kv: MockKV
beforeEach(() => {
  kv = new MockKV()
  sync.setSyncStorage(() => kv)
})

test('новый телефон: ошибка чтения не затирает облако, после повтора прогресс приезжает', async () => {
  // Старый телефон оставил в облаке 400 карточек.
  const oldPhone = stateWith(400)
  await cloud.save(kv, JSON.stringify(oldPhone))
  const before = await cloud.readMeta(kv)

  // Новый телефон: пусто, первое чтение облака падает.
  useStore.getState().replaceAll(initialState())
  kv.failReads = 1
  await sync.startSync()
  assert.equal(sync.useSync.getState().status, 'error')
  assert.equal(sync.useSync.getState().loaded, false)

  // Пользователь что-то нажал — раньше это записывало пустое состояние поверх облака.
  useStore.getState().setSettings({ rate: 0.9 })
  await sync.saveNow()
  assert.equal(cloud.genOf(await cloud.readMeta(kv)), cloud.genOf(before), 'облако перезаписано до успешного чтения')

  // Повтор: облако читается, прогресс сливается с локальными изменениями.
  await sync.syncNow()
  const st = useStore.getState()
  assert.equal(Object.keys(st.cards).length, 400)
  assert.equal(st.settings.rate, 0.9)
  assert.equal(sync.useSync.getState().loaded, true)
  assert.equal(sync.useSync.getState().cloudCards, 400)

  // В облаке теперь объединённая копия.
  const merged = JSON.parse((await cloud.load(kv)).json!)
  assert.equal(Object.keys(merged.cards).length, 400)
  assert.equal(merged.settings.rate, 0.9)
})

test('если другое устройство записало своё, перед записью сначала сливаем', async () => {
  useStore.getState().replaceAll(stateWith(10, 'a'))
  await sync.syncNow()
  assert.equal(sync.useSync.getState().loaded, true)

  // Пока мы занимались, второй телефон записал свою копию с другими карточками.
  await cloud.save(kv, JSON.stringify(stateWith(5, 'b')))
  // А мы выучили ещё одну карточку.
  useStore.setState((s) => ({ cards: { ...s.cards, 'a-new': card(1_800_000_000_000) } }))
  await sync.saveNow()

  const cloudState = JSON.parse((await cloud.load(kv)).json!)
  const ids = Object.keys(cloudState.cards)
  assert.ok(ids.includes('a-new'))
  assert.ok(ids.includes('b-0'))
  assert.ok(ids.includes('a-0'))
  assert.equal(ids.length, 16)
})

test('пока приложение свёрнуто, тайм-аут не идёт', async () => {
  const doc = (globalThis as unknown as { document: { visibilityState: string } }).document
  doc.visibilityState = 'hidden'
  let answer: ((e: string | null, v?: string) => void) | undefined
  const p = cloud.call<string>('getItem', (cb) => { answer = cb }, 50)
  await tick(200) // «свёрнуто» дольше тайм-аута
  doc.visibilityState = 'visible'
  answer!(null, 'ok')
  assert.equal(await p, 'ok')
})

test('без getKeys старая копия всё равно убирается', async () => {
  const kv = new MockKV()
  ;(kv as Partial<MockKV>).getKeys = undefined
  const m1 = await cloud.save(kv, JSON.stringify(stateWith(100)))
  await cloud.save(kv, JSON.stringify(stateWith(120)), m1)
  assert.ok(![...kv.data.keys()].some((k) => k.startsWith(`gi_${m1.g}_`)))
})

test('без изменений повторно не пишем', async () => {
  useStore.getState().replaceAll(stateWith(3))
  await sync.syncNow()
  const g = cloud.genOf(await cloud.readMeta(kv))
  await sync.saveNow()
  await sync.syncNow()
  assert.equal(cloud.genOf(await cloud.readMeta(kv)), g)
  await tick()
})
