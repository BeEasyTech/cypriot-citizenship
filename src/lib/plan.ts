/**
 * План занятий до собеседования: когда показывать карточку, сколько новых брать в день
 * и что отложить, чтобы занятие уложилось в отведённое время.
 */
import { DAY, type CardState } from './srs'

/** Последние дни перед собеседованием: каждый ответ и фраза-спасатель повторяются в них хотя бы раз. */
export const FINAL_DAYS = 7

export interface Deadline {
  /** Полночь дня собеседования. */
  at: number
  /** Сколько дней осталось (0 — сегодня). */
  left: number
}

export function deadlineOf(date: Date | null, now = Date.now()): Deadline | null {
  if (!date) return null
  const left = Math.round((date.getTime() - new Date(now).setHours(0, 0, 0, 0)) / DAY)
  return left >= 0 ? { at: date.getTime(), left } : null
}

/**
 * С какого интервала (в днях) карточка считается выученной.
 * Без даты — 21 день. С датой — от 7 до 14: за месяц-два подготовки до 21 дня карточка дойти не успевает.
 */
export const learnedAt = (d: Deadline | null) => (d ? Math.min(14, Math.max(7, d.left)) : 21)

const hash = (s: string) => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

/**
 * Когда карточку пора показать. Обычно — по интервалу. Если следующее повторение пришлось бы
 * уже на собеседование или позже, важная карточка (must) получает свой день в последней неделе:
 * дни распределены равномерно, чтобы не было завала накануне.
 */
export function effectiveDue(c: CardState, id: string, d: Deadline | null, must: boolean): number {
  if (!d || !must || c.ivl === 0 || c.due < d.at) return c.due
  if (c.last >= d.at - FINAL_DAYS * DAY) return c.due // в последнюю неделю уже повторили
  return d.at - (1 + (hash(id) % FINAL_DAYS)) * DAY
}

export interface Counts { qa: number; rescue: number; words: number }

/** Сколько новых карточек каждого вида взять сегодня. Главное — ответы: половина нормы или больше, если не успеваем. */
export function newMix(limit: number, unseen: Counts, d: Deadline | null): Counts {
  if (limit <= 0 || (d && d.left <= 1)) return { qa: 0, rescue: 0, words: 0 } // накануне новое не учим
  const days = d ? Math.max(1, d.left > FINAL_DAYS + 3 ? d.left - FINAL_DAYS : d.left - 2) : Infinity
  const reserve = unseen.rescue ? Math.floor(limit / 5) : 0
  const qa = Math.min(unseen.qa, limit - reserve, Math.max(Math.ceil(limit / 2), Math.ceil(unseen.qa / days)))
  const rescue = Math.min(unseen.rescue, limit - qa, Math.max(Math.ceil(limit / 4), Math.ceil(unseen.rescue / days)))
  const words = d && d.left <= FINAL_DAYS ? 0 : Math.min(unseen.words, limit - qa - rescue)
  // Если какой-то вид закончился, место отдаём остальным.
  const moreQa = Math.min(unseen.qa - qa, limit - qa - rescue - words)
  const moreRescue = Math.min(unseen.rescue - rescue, limit - qa - moreQa - rescue - words)
  return { qa: qa + moreQa, rescue: rescue + moreRescue, words }
}

/** Примерное время на карточку, секунд. У новой — вместе с повторами в том же занятии. */
export const COST = { qa: 35, qaNew: 100, word: 10, wordNew: 30 }
