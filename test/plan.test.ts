/*
 * Тесты плана занятий и проверки ответов. Запуск: npm test
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'

const mem = new Map<string, string>()
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
})

const C = await import('../src/content.ts')
const { initialState, mergeStates, useStore } = await import('../src/store.ts')
const { makeCtx } = await import('../src/lib/ctx.ts')
const { deadlineOf, effectiveDue, learnedAt, newMix, FINAL_DAYS } = await import('../src/lib/plan.ts')
const { DAY, level, review } = await import('../src/lib/srs.ts')
const { SAMPLE_PROFILE, DEFAULT_PROFILE, upgradeProfile } = await import('../src/data/profile.ts')
const { VOCAB_DECKS } = await import('../src/data/vocab.ts')
const { countHoles } = await import('../src/lib/grammar.ts')
type State = import('../src/store.ts').State
type CardState = import('../src/lib/srs.ts').CardState

const topics = C.buildTopics([])
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Пройти подготовку день за днём, как это делает приложение. again — доля ответов «Снова». */
function simulate(days: number, again: number) {
  const realNow = Date.now, RealDate = Date
  let seed = 7
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const start = new Date(2027, 0, 4, 10).getTime()
  let now = start
  class FakeDate extends RealDate {
    constructor(...a: unknown[]) { if (a.length) super(...(a as [number])); else super(now) }
    static now() { return now }
  }
  globalThis.Date = FakeDate as DateConstructor
  try {
    const s: State = initialState()
    s.profile = { ...SAMPLE_PROFILE, marital: 'married' }
    s.settings.interviewDate = iso(new RealDate(new RealDate(2027, 0, 4 + days)))
    const ctx = makeCtx(s.profile)
    const pools = C.allCards(topics, VOCAB_DECKS, ctx, s)
    const minutes: number[] = []
    const lastSeen = new Map<string, number>()
    for (let day = 0; day < days; day++) {
      now = new RealDate(2027, 0, 4 + day, 10).getTime()
      const q = C.buildQueue(pools, s)
      minutes.push(q.seconds / 60)
      for (const c of q.queue) {
        let k = 0
        do s.cards[c.id] = review(s.cards[c.id], rnd() < again && k === 0 ? 1 : 3, now)
        while (s.cards[c.id].ivl === 0 && ++k < 6)
        lastSeen.set(c.id, day)
      }
    }
    const learned = pools.qa.filter((c) => level(s.cards[c.id], learnedAt(C.deadline(s))) === 'mature').length
    return { pools, minutes, lastSeen, learned }
  } finally {
    globalThis.Date = RealDate
    Date.now = realNow
  }
}

for (const [days, again] of [[30, 0.15], [45, 0], [45, 0.15], [60, 0.15]] as const) {
  test(`план на ${days} дней (ошибок ${again * 100}%): всё пройдено, нагрузка в пределах часа, перед собеседованием всё повторено`, (t) => {
    const r = simulate(days, again)
    const must = [...r.pools.qa, ...r.pools.rescue]
    const week = (w: number) => { const x = r.minutes.slice(w * 7, w * 7 + 7); return Math.round(x.reduce((a, b) => a + b, 0) / x.length) }
    t.diagnostic(`минут в день по неделям: ${Array.from({ length: Math.ceil(days / 7) }, (_, w) => week(w)).join(' ')}; максимум ${Math.round(Math.max(...r.minutes))}; слов начато ${r.pools.words.filter((c) => r.lastSeen.has(c.id)).length}/${r.pools.words.length}; выучено ответов ${r.learned}/${r.pools.qa.length}`)
    assert.deepEqual(must.filter((c) => !r.lastSeen.has(c.id)).map((c) => c.id), [], 'есть непройденные')
    assert.deepEqual(must.filter((c) => r.lastSeen.get(c.id)! < days - FINAL_DAYS).map((c) => c.id), [], 'не повторены в последнюю неделю')
    assert.ok(Math.max(...r.minutes) <= 60, `перегруз: ${Math.max(...r.minutes)} мин`)
    assert.ok(r.learned > r.pools.qa.length * 0.6, `выучено всего ${r.learned}`)
  })
}

test('новые карточки: половина — ответы, накануне новых нет, в последнюю неделю нет новых слов', () => {
  const un = { qa: 100, rescue: 90, words: 1000 }
  const d = (left: number) => ({ at: 0, left })
  assert.deepEqual(newMix(15, un, null), { qa: 8, rescue: 4, words: 3 })
  assert.deepEqual(newMix(15, un, d(1)), { qa: 0, rescue: 0, words: 0 })
  assert.equal(newMix(15, un, d(5)).words, 0)
  assert.equal(newMix(15, un, d(14)).qa, 12) // не успеваем — ответов больше
  assert.deepEqual(newMix(15, { qa: 0, rescue: 0, words: 50 }, d(30)), { qa: 0, rescue: 0, words: 15 })
})

test('карточка с длинным интервалом возвращается в последнюю неделю, один раз', () => {
  const now = new Date(2027, 0, 4, 10).getTime()
  const d = deadlineOf(new Date(2027, 1, 4), now)!
  assert.equal(d.left, 31)
  const c: CardState = { due: now + 60 * DAY, ivl: 60, ease: 2.5, reps: 5, lapses: 0, step: 2, last: now }
  const due = effectiveDue(c, 'qa:x', d, true)
  assert.ok(due >= d.at - FINAL_DAYS * DAY && due < d.at)
  assert.equal(effectiveDue({ ...c, last: due + 1000 }, 'qa:x', d, true), c.due)
  assert.equal(effectiveDue(c, 'v:x', d, false), c.due)
})

test('порог «выучено» достижим и не растёт с приближением даты', () => {
  assert.equal(learnedAt(null), 21)
  assert.deepEqual([60, 14, 10, 7, 1].map((left) => learnedAt({ at: 0, left })), [14, 14, 10, 7, 7])
})

test('пустая анкета ничего не утверждает: в каждом ответе пропуск, проверка или общий факт', () => {
  const s = initialState()
  const ctx = makeCtx(s.profile)
  const ready = topics.flatMap((t) => t.items).filter((i) => C.isActive(i, ctx) && C.isReady(i, ctx, s)).map((i) => i.id)
  assert.deepEqual(ready.sort(), ['q17-customs', 'q17-festivals', 'q22-change', 'x-capital', 'x-cyprus-problem', 'x-diff', 'x-districts', 'x-eu', 'x-flag', 'x-how', 'x-independence', 'x-mountain', 'x-president'])
})

test('подтверждение действует, пока текст ответа не изменился', () => {
  const s = initialState()
  const item = topics.flatMap((t) => t.items).find((i) => i.id === 'x-weekend')!
  const ctx = makeCtx(s.profile)
  assert.ok(C.needsCheck(item, ctx, s))
  s.confirmed[item.id] = { sig: C.answerSig(item.answer(ctx)), updated: 1 }
  assert.ok(!C.needsCheck(item, ctx, s))
  assert.ok(C.needsCheck(item, makeCtx({ ...s.profile, marital: 'married' }), s))
})

test('старая анкета: нетронутая очищается, заполненная сохраняется, но просит подтвердить значения по умолчанию', () => {
  const { prevMarriage: _, ...old } = SAMPLE_PROFILE
  assert.deepEqual(upgradeProfile(old, 0), DEFAULT_PROFILE)
  const p = upgradeProfile({ ...old, country: { id: 'ru' }, religion: 'none' }, 5)
  assert.equal(p.religion, 'none')
  assert.equal(p.tenure, 'rent')
  assert.ok(p.__old.includes('tenure') && !p.__old.includes('religion'))
  const s = { ...initialState(), profile: p }
  const own = topics.flatMap((t) => t.items).find((i) => i.id === 'q15-own')!
  assert.ok(C.needsCheck(own, makeCtx(p), s))
  // то же — если старая копия пришла из облака
  const merged = mergeStates(initialState(), { ...initialState(), profile: { ...old, country: { id: 'ru' } }, profileUpdated: 5 })
  assert.equal(merged.profile.__v, 2)
  // поменяли поле сами — подтверждать его больше не нужно
  useStore.getState().replaceAll(merged)
  useStore.getState().setProfile({ tenure: 'own' })
  assert.ok(!useStore.getState().profile.__old.includes('tenure'))
})

test('у каждого пропуска есть поле анкеты, где его заполнить', () => {
  for (const p of [initialState().profile, { ...SAMPLE_PROFILE, marital: 'married', children: [{ id: 'a' }] }, { ...DEFAULT_PROFILE, marital: 'married', workStatus: 'employee', tenure: 'own' }]) {
    const ctx = makeCtx(p)
    const bad = topics.flatMap((t) => t.items).filter((i) => C.isActive(i, ctx) && countHoles(i.answer(ctx)) && !i.fields?.length).map((i) => i.id)
    assert.deepEqual(bad, [])
  }
})
