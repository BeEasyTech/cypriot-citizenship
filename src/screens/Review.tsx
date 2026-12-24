import { useMemo } from 'react'
import { toCheck, useCtx, useTopics } from '../content'
import { useStore } from '../store'
import { AnswerCheck } from '../ui/check'
import { FieldsByKeys } from '../ui/fields'
import { Empty, Screen } from '../ui/kit'

/** Все ответы, где есть факты не из анкеты: подтвердить или исправить, прежде чем учить. */
export default function Review() {
  const ctx = useCtx()
  const topics = useTopics()
  const overrides = useStore((s) => s.overrides)
  const confirmed = useStore((s) => s.confirmed)
  const profile = useStore((s) => s.profile)
  const items = useMemo(() => toCheck(topics, ctx, { overrides, confirmed, profile }), [topics, ctx, overrides, confirmed, profile])

  return (
    <Screen title="Проверьте ответы" subtitle={items.length ? `Осталось: ${items.length}` : 'Всё проверено'}>
      <p className="mt-1 px-1 text-[14px] text-muted">В этих ответах есть факты, которых вы не указывали в анкете. На собеседовании нужно говорить правду, поэтому подтвердите каждый или исправьте. Пока ответ не проверен, он попадает в занятия последним.</p>
      <div className="mt-3 space-y-3">
        {items.map((item) => (
          <div key={item.id} className="card p-4">
            <div className="text-[15px] font-semibold">{item.title}</div>
            <div className="gr mt-1 text-[16px] leading-snug text-muted">{item.answer(ctx).map((l) => l.gr).join(' ')}</div>
            <AnswerCheck item={item} />
            {item.fields && (
              <details className="mt-2">
                <summary className="cursor-pointer text-[14px] font-semibold text-accent">Данные анкеты</summary>
                <FieldsByKeys keys={item.fields} />
              </details>
            )}
          </div>
        ))}
        {!items.length && <Empty>Проверять пока нечего. Новые ответы появятся здесь, когда вы заполните анкету.</Empty>}
      </div>
    </Screen>
  )
}
