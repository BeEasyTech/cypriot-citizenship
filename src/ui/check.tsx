import { Check, Pencil } from 'lucide-react'
import { answerSig, needsCheck, useCtx } from '../content'
import type { QItem } from '../data/topics'
import { countHoles } from '../lib/grammar'
import { useNav } from '../router'
import { useStore } from '../store'
import { Btn } from './kit'

/** «Это правда о вас?» — под ответом, где есть факты, которых человек сам не указывал. */
export function AnswerCheck({ item }: { item: QItem }) {
  const ctx = useCtx()
  const overrides = useStore((s) => s.overrides)
  const confirmed = useStore((s) => s.confirmed)
  const profile = useStore((s) => s.profile)
  const confirmAnswer = useStore((s) => s.confirmAnswer)
  const push = useNav((n) => n.push)
  const lines = item.answer(ctx)
  if (countHoles(lines) || !needsCheck(item, ctx, { overrides, confirmed, profile })) return null
  return (
    <div className="mt-3 rounded-2xl bg-warn-soft p-3">
      <div className="text-[14px] font-semibold text-warn">Это правда о вас?</div>
      <div className="mt-0.5 text-[13px] leading-snug">{lines.map((l) => l.ru).join(' ')}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Btn kind="ok" onClick={() => confirmAnswer(item.id, answerSig(lines))}><Check size={17} /> Всё верно</Btn>
        <Btn kind="ghost" onClick={() => push({ name: 'edit', id: item.id })}><Pencil size={15} /> Изменить</Btn>
      </div>
    </div>
  )
}
