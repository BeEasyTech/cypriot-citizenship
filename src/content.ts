import { useMemo } from 'react'
import type { Tri, VocabDeck, VocabItem } from './types'
import { TOPICS, type QItem, type Topic } from './data/topics'
import { VOCAB_DECKS } from './data/vocab'
import { makeCtx, type Ctx } from './lib/ctx'
import { COST, deadlineOf, effectiveDue, learnedAt, newMix, type Deadline } from './lib/plan'
import { DAY, mastery, type CardState } from './lib/srs'
import { useStore, todayKey, type CustomItem, type State } from './store'
import { countHoles, parseDate } from './lib/grammar'

/* ------------------------------------------------ контекст и темы */

export function useCtx(): Ctx {
  const profile = useStore((s) => s.profile)
  return useMemo(() => makeCtx(profile), [profile])
}

const customToItem = (c: CustomItem): QItem => ({
  id: c.id,
  title: c.title || c.questions[0]?.ru || c.questions[0]?.gr || 'Свой вопрос',
  questions: () => c.questions,
  answer: () => c.answer,
})

export const isCustomId = (id: string) => id.startsWith('c-')

export function buildTopics(customItems: CustomItem[]): Topic[] {
  return TOPICS.map((t) => ({
    ...t,
    items: [...t.items, ...customItems.filter((c) => c.topicId === t.id).map(customToItem)],
  }))
}

export function useTopics() {
  const custom = useStore((s) => s.customItems)
  return useMemo(() => buildTopics(custom), [custom])
}

export function useItemIndex() {
  const topics = useTopics()
  return useMemo(() => {
    const items: Record<string, QItem> = {}
    const topicOf: Record<string, Topic> = {}
    for (const t of topics) for (const i of t.items) { items[i.id] = i; topicOf[i.id] = t }
    return { items, topicOf, all: topics.flatMap((t) => t.items) }
  }, [topics])
}

export const isActive = (item: QItem, ctx: Ctx) => !item.when || item.when(ctx)

/** Ответ с учётом ручной правки. */
export function answerOf(item: QItem, ctx: Ctx, overrides: State['overrides']): Tri[] {
  const o = overrides[item.id]
  if (o && o.lines.length) return o.lines
  return item.answer(ctx)
}

export const isOverridden = (id: string, overrides: State['overrides']) => !!overrides[id]?.lines.length

/* ------------------------------------------------ проверка ответов */

/** Подпись текста: по ней видно, что подтверждённый ответ с тех пор изменился. */
export function answerSig(lines: Tri[]): string {
  const s = lines.map((l) => l.gr).join('\n')
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0
  return h.toString(36)
}

type CheckState = Pick<State, 'overrides' | 'confirmed' | 'profile'>

/** В ответе есть факты о человеке, которых он сам не указывал, — их нужно подтвердить. */
export function needsCheck(item: QItem, ctx: Ctx, s: CheckState): boolean {
  if (isCustomId(item.id) || isOverridden(item.id, s.overrides)) return false
  const old: string[] = s.profile.__old ?? []
  const claims = typeof item.claims === 'function' ? item.claims(ctx) : !!item.claims
  if (!claims && !item.fields?.some((k) => old.includes(k))) return false
  return s.confirmed[item.id]?.sig !== answerSig(item.answer(ctx))
}

/** Ответ можно учить: пропусков нет, факты подтверждены. */
export const isReady = (item: QItem, ctx: Ctx, s: CheckState) =>
  countHoles(answerOf(item, ctx, s.overrides)) === 0 && !needsCheck(item, ctx, s)

/** Ответы без пропусков, которые ждут подтверждения. */
export const toCheck = (topics: Topic[], ctx: Ctx, s: CheckState): QItem[] =>
  topics.flatMap((t) => t.items).filter((i) => isActive(i, ctx) && needsCheck(i, ctx, s) && countHoles(i.answer(ctx)) === 0)

/* ------------------------------------------------ колоды слов */

export const CUSTOM_DECK_ID = 'mine'

export function useDecks(): VocabDeck[] {
  const custom = useStore((s) => s.customVocab)
  return useMemo(() => {
    const decks = [...VOCAB_DECKS]
    decks.push({ id: CUSTOM_DECK_ID, titleRu: 'Мои слова и фразы', emoji: '⭐', kind: 'phrases', items: custom })
    return decks
  }, [custom])
}

/** Греческий текст слова с учётом рода говорящего. */
export const vocabGr = (v: VocabItem, ctx: Ctx) => (ctx.gender === 'f' && v.grF ? v.grF : v.gr)

/* ------------------------------------------------ карточки */

export type CardRef =
  | { id: string; kind: 'qa'; item: QItem; topic: Topic }
  | { id: string; kind: 'vr' | 'vp'; v: VocabItem; deck: VocabDeck }

export const qaCardId = (itemId: string) => `qa:${itemId}`
export const vocabCardId = (vId: string, dir: 'r' | 'p') => `v:${vId}:${dir}`

export interface Pools {
  qa: CardRef[]
  rescue: CardRef[]
  words: CardRef[]
}

export function allCards(topics: Topic[], decks: VocabDeck[], ctx: Ctx, s: State): Pools {
  const dis = new Set(s.settings.disabledDecks)
  const qa: CardRef[] = []
  /** Порядок изучения. Ответы с пропусками и неподтверждённые — в конце. */
  const order = new Map<CardRef, number>()
  for (const t of topics) {
    if (dis.has(t.id)) continue
    t.items.forEach((item, i) => {
      if (!isActive(item, ctx)) return
      const card: CardRef = { id: qaCardId(item.id), kind: 'qa', item, topic: t }
      qa.push(card)
      // Сначала главный вопрос каждой темы, потом вторые и т. д.; дополнительные темы (28+) — позже официальных.
      const extra = t.num >= 28 && item.id !== 'x-how' ? 3 : 0
      order.set(card, i + extra + (isReady(item, ctx, s) ? 0 : 1000))
    })
  }
  qa.sort((a, b) => order.get(a)! - order.get(b)!)
  const rescue: CardRef[] = [], words: CardRef[] = []
  for (const d of decks) {
    if (dis.has(d.id)) continue
    for (const v of d.items) {
      const target = d.id === 'rescue' ? rescue : words
      // Для фраз сначала учим «сказать по-гречески», для слов — «узнать».
      const dirs: ('r' | 'p')[] = []
      if (s.settings.recognition) dirs.push('r')
      if (s.settings.production) dirs.push('p')
      if (d.kind === 'phrases') dirs.reverse()
      for (const dir of dirs) target.push({ id: vocabCardId(v.id, dir), kind: dir === 'r' ? 'vr' : 'vp', v, deck: d })
    }
  }
  return { qa, rescue, words }
}

export const deadline = (s: State) => deadlineOf(parseDate(s.settings.interviewDate))

/** С какого интервала карточка считается выученной. */
export const useLearnedAt = () => learnedAt(deadlineOf(parseDate(useStore((s) => s.settings.interviewDate))))

export function daysLeft(s: State): number | null {
  const d = parseDate(s.settings.interviewDate)
  if (!d) return null
  return Math.round((d.getTime() - new Date().setHours(0, 0, 0, 0)) / DAY)
}

/** Ответы и фразы-спасатели обязательно повторяем перед собеседованием, слова — нет. */
const isMust = (c: CardRef) => c.kind === 'qa' || c.deck.id === 'rescue'

/** Когда карточка появится в занятии с учётом даты собеседования. */
export const dueOf = (c: CardRef, st: CardState, d: Deadline | null) => effectiveDue(st, c.id, d, isMust(c))

export interface SessionFilter {
  deckId?: string
  topicId?: string
  /** Только вопросы-ответы. */
  qaOnly?: boolean
}

export interface Queue {
  queue: CardRef[]
  due: number
  fresh: number
  /** Сколько слов на повторение отложено, чтобы уложиться в время на день. */
  held: number
  /** Примерное время занятия, секунд. */
  seconds: number
}

/**
 * Собрать занятие: просроченные карточки и новые (с лимитом в день).
 * Ответы и фразы-спасатели берём всегда, словами заполняем оставшееся время.
 */
export function buildQueue(pools: Pools, s: State, f: SessionFilter = {}): Queue {
  const now = Date.now()
  const d = deadline(s)
  const match = (c: CardRef) => {
    if (f.qaOnly && c.kind !== 'qa') return false
    if (f.deckId) return c.kind !== 'qa' && c.deck.id === f.deckId
    if (f.topicId) return c.kind === 'qa' && c.topic.id === f.topicId
    return true
  }
  const isNew = (c: CardRef) => !s.cards[c.id] || s.cards[c.id].reps === 0
  const dueAt = new Map<string, number>()
  let due = [...pools.qa, ...pools.rescue, ...pools.words].filter((c) => {
    if (!match(c) || isNew(c)) return false
    const at = dueOf(c, s.cards[c.id], d)
    dueAt.set(c.id, at)
    return at <= now
  }).sort((a, b) => dueAt.get(a.id)! - dueAt.get(b.id)!)

  const nq = pools.qa.filter(match).filter(isNew)
  const nr = pools.rescue.filter(match).filter(isNew)
  let nw = pools.words.filter(match).filter(isNew)
  const cost = (c: CardRef, fresh: boolean) => (c.kind === 'qa' ? (fresh ? COST.qaNew : COST.qa) : fresh ? COST.wordNew : COST.word)
  const sum = (xs: CardRef[], fresh: boolean) => xs.reduce((a, c) => a + cost(c, fresh), 0)

  const fresh: CardRef[] = []
  let held = 0
  if (f.deckId || f.topicId) {
    fresh.push(...[...nq, ...nr, ...nw].slice(0, 20))
  } else {
    const today = s.days[todayKey()]
    const mix = newMix(s.settings.newPerDay - (today?.newCount ?? 0), { qa: nq.length, rescue: nr.length, words: nw.length }, d)
    nq.length = mix.qa
    nr.length = mix.rescue
    nw = nw.slice(0, mix.words)

    let room = s.settings.dailyMinutes * 60 - (today?.seconds ?? 0) - sum(due.filter(isMust), false) - sum([...nq, ...nr], true)
    due = due.filter((c) => {
      if (isMust(c)) return true
      if (room >= COST.word) { room -= COST.word; return true }
      held++
      return false
    })
    nw = nw.slice(0, Math.max(0, Math.floor(room / COST.wordNew)))

    // Чередуем: ответ, фраза, ответ, слово — и по кругу.
    const pattern = [nq, nr, nq, nw]
    for (let i = 0; nq.length || nr.length || nw.length; i++) {
      const c = pattern[i % pattern.length].shift()
      if (c) fresh.push(c)
    }
  }

  // Новые перемешиваем с повторениями (каждая 3-я — новая), чтобы не было «стены».
  const queue: CardRef[] = []
  const q = [...due], n = [...fresh]
  while (q.length || n.length) {
    if (q.length) queue.push(q.shift()!)
    if (q.length) queue.push(q.shift()!)
    if (n.length) queue.push(n.shift()!)
  }
  return { queue, due: due.length, fresh: fresh.length, held, seconds: sum(due, false) + sum(fresh, true) }
}

/** Прогресс по теме 0..1. */
export function topicMastery(t: Topic, ctx: Ctx, s: State) {
  const items = t.items.filter((i) => isActive(i, ctx))
  if (!items.length) return 0
  const learned = learnedAt(deadline(s))
  return items.reduce((a, i) => a + mastery(s.cards[qaCardId(i.id)], learned), 0) / items.length
}

/** Серия дней подряд с занятиями. */
export function streak(days: State['days']): number {
  let n = 0
  const d = new Date()
  const active = (k: string) => { const x = days[k]; return !!x && (x.reviews + x.sims + x.listen) > 0 }
  if (!active(todayKey(d))) d.setDate(d.getDate() - 1)
  while (active(todayKey(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
