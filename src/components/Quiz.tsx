import { useEffect, useState } from 'react'
import type { FretPos, Question } from '../content/types'
import Fretboard from './Fretboard'
import Score from './Score'

interface Props {
  questions: Question[]
  /** 全部答完時呼叫，score 為答對百分比（0–100）。 */
  onDone: (score: number) => void
  /** 每題限時（秒）；時間到算答錯。 */
  secondsPerQuestion?: number
}

/** 代表「時間到、沒有作答」。 */
const TIMEOUT: FretPos = { string: 0, fret: -1 }

const same = (a: FretPos, b: FretPos) => a.string === b.string && a.fret === b.fret

export default function Quiz({ questions, onDone, secondsPerQuestion }: Props) {
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  /** 目前這題的作答：選項索引或指板位置；null = 尚未作答。 */
  const [picked, setPicked] = useState<number | FretPos | null>(null)

  const [left, setLeft] = useState(secondsPerQuestion ?? 0)

  const q = questions[index]
  const answered = picked !== null
  const timedOut = picked === TIMEOUT

  useEffect(() => {
    if (!secondsPerQuestion || answered) return
    setLeft(secondsPerQuestion)
    const started = Date.now()
    const id = window.setInterval(() => {
      const remain = secondsPerQuestion - (Date.now() - started) / 1000
      setLeft(Math.max(0, Math.ceil(remain)))
      if (remain <= 0) setPicked(TIMEOUT)
    }, 100)
    return () => window.clearInterval(id)
  }, [index, answered, secondsPerQuestion])
  const isRight =
    answered && !timedOut && (q.type === 'choice' ? picked === q.answer : q.answers.some((a) => same(a, picked as FretPos)))

  const answer = (value: number | FretPos) => {
    if (answered) return
    setPicked(value)
    const ok = q.type === 'choice' ? value === q.answer : q.answers.some((a) => same(a, value as FretPos))
    if (ok) setCorrect((c) => c + 1)
  }

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      setPicked(null)
    } else {
      onDone(Math.round((correct / questions.length) * 100))
    }
  }

  return (
    <div className="quiz">
      <p className="muted small">
        第 {index + 1} / {questions.length} 題
        {secondsPerQuestion && !answered ? <span className="quiz-clock" role="timer">{left} 秒</span> : null}
      </p>
      <p className="quiz-prompt">{q.prompt}</p>

      {q.type === 'choice' ? (
        <>
          {q.tex && <Score tex={q.tex} bpm={60} playable={false} />}
          {q.board && <Fretboard board={q.board} />}
          <div className="options">
            {q.options.map((opt, i) => {
              const cls = !answered ? '' : i === q.answer ? 'right' : i === picked ? 'wrong' : ''
              return (
                <button type="button" key={i} className={`option ${cls}`} disabled={answered} onClick={() => answer(i)}>
                  {opt}
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <Fretboard
          board={{ fromFret: q.fromFret, toFret: q.toFret, dots: [] }}
          onPick={answered ? undefined : answer}
          marks={
            answered
              ? isRight
                ? [{ ...(picked as FretPos), ok: true }]
                : [...(timedOut ? [] : [{ ...(picked as FretPos), ok: false }]), ...q.answers.map((a) => ({ ...a, ok: true }))]
              : []
          }
        />
      )}

      {answered && (
        <div className="quiz-feedback" role="status">
          <p className={isRight ? 'success' : 'error'}>{isRight ? '答對了！' : timedOut ? '時間到。' : '答錯了。'}</p>
          {q.explain && <p>{q.explain}</p>}
          <button type="button" className="primary" onClick={next}>
            {index + 1 < questions.length ? '下一題' : '看結果'}
          </button>
        </div>
      )}
    </div>
  )
}
