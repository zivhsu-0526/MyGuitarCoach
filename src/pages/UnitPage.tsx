import { useState, type FormEvent } from 'react'
import { findUnit, isUnlocked, nextStepInLevel, reviewQuestions, stepHref } from '../content'
import type { Block } from '../content/types'
import Fretboard from '../components/Fretboard'
import Metronome, { BpmControl } from '../components/Metronome'
import Quiz from '../components/Quiz'
import Score from '../components/Score'
import TapTest from '../components/TapTest'
import { localDate, useElapsed, type Store } from '../store'
import type { SelfRating } from '../types'
import { NotFound, levelTitle } from './LevelPage'

const TARGET_SEC = 600

function Countdown({ elapsed }: { elapsed: number }) {
  const left = Math.max(0, TARGET_SEC - elapsed)
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')
  return (
    <span className={left === 0 ? 'timer done' : 'timer'} role="timer">
      {left === 0 ? '10 分鐘到了 ✓' : `剩 ${mm}:${ss}`}
    </span>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return (
        <div className="block">
          {block.heading && <h3>{block.heading}</h3>}
          {block.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )
    case 'tip':
      return <p className="tip">💡 {block.text}</p>
    case 'fretboard':
      return (
        <figure className="block">
          {block.caption && <figcaption>{block.caption}</figcaption>}
          <Fretboard board={block.board} />
        </figure>
      )
    case 'score':
      return <Score tex={block.tex} bpm={block.bpm} caption={block.caption} />
  }
}

const RATINGS: { value: SelfRating; label: string }[] = [
  { value: 'easy', label: '輕鬆' },
  { value: 'ok', label: '剛好' },
  { value: 'hard', label: '吃力' },
]

export default function UnitPage({ unitId, store }: { unitId: string; store: Store }) {
  const found = findUnit(unitId)
  const [tab, setTab] = useState<'learn' | 'practice'>('learn')
  const [quizRound, setQuizRound] = useState(0)
  const [quizScore, setQuizScore] = useState<number | null>(null)
  const [bpm, setBpm] = useState(found?.unit.practice.bpm ?? 60)
  const [rating, setRating] = useState<SelfRating>('ok')
  const [saving, setSaving] = useState(false)
  const [finished, setFinished] = useState(false)
  const [error, setError] = useState('')
  const [review] = useState(() => reviewQuestions(store.passed, unitId, 3))
  const [reviewScore, setReviewScore] = useState<number | null>(null)
  const learnSec = useElapsed(tab === 'learn' && !finished)
  const practiceSec = useElapsed(tab === 'practice' && !finished)

  if (!found) return <NotFound what="找不到這個單元。" />
  const { level, unit } = found
  if (!isUnlocked(level.id, store.passed)) return <NotFound what="這個單元尚未解鎖。" />

  const entry = store.entry(unit.id)
  const quizDone = quizScore !== null || entry !== undefined

  const onQuizDone = (score: number) => {
    setQuizScore(score)
    setError('')
    store
      .saveProgress({ unitId: unit.id, status: 'in_progress', quizScore: score })
      .catch((e: Error) => setError(`測驗成績儲存失敗：${e.message}`))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await store.saveProgress({ unitId: unit.id, status: 'passed', bestBpm: bpm })
      await store.logPractice({
        date: localDate(),
        unitId: unit.id,
        learnMinutes: Math.round(learnSec / 60),
        practiceMinutes: Math.round(practiceSec / 60),
        bpm,
        selfRating: rating,
      })
      setFinished(true)
    } catch (err) {
      setError(`儲存失敗：${(err as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  if (finished) {
    // store.passed 在儲存後已包含這個單元
    const next = nextStepInLevel(level, store.passed)
    return (
      <section className="card center">
        <h2>🎉 今天的課完成了</h2>
        <p>
          {unit.id}　{unit.title}：練習速度 {bpm} BPM
          {rating === 'hard' && '。覺得吃力很正常，明天可以再練一次這個單元。'}
        </p>
        <p className="actions">
          {next && (
            <a className="button primary" href={stepHref(next)}>
              {next.kind === 'unit' ? '下一個單元' : '前往 Level 驗收'}
            </a>
          )}
          <a className="button" href="#/">回首頁</a>
        </p>
      </section>
    )
  }

  return (
    <>
      <section className="card">
        <a className="back" href={`#/level/${level.id}`}>← {levelTitle(level.id)}</a>
        <h2>{unit.id}　{unit.title}</h2>
        <p className="muted">{unit.summary}</p>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'learn'} className={tab === 'learn' ? 'tab active' : 'tab'} onClick={() => setTab('learn')}>
            ① 學習 10 分鐘
          </button>
          <button role="tab" aria-selected={tab === 'practice'} className={tab === 'practice' ? 'tab active' : 'tab'} onClick={() => setTab('practice')}>
            ② 練習 10 分鐘
          </button>
          <Countdown elapsed={tab === 'learn' ? learnSec : practiceSec} />
        </div>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      {tab === 'learn' ? (
        <>
          {review.length > 0 && (
            <section className="card">
              <h3>複習（約 2 分鐘）</h3>
              {reviewScore === null ? (
                <Quiz questions={review} onDone={setReviewScore} />
              ) : (
                <p className="muted">
                  複習完成，答對 {Math.round((reviewScore / 100) * review.length)} / {review.length} 題。接著看今天的新內容。
                </p>
              )}
            </section>
          )}
          <section className="card lesson">
            {unit.learn.map((b, i) => <BlockView key={i} block={b} />)}
          </section>
          <section className="card">
            <h3>小測驗</h3>
            {quizScore === null ? (
              <Quiz key={quizRound} questions={unit.quiz} onDone={onQuizDone} />
            ) : (
              <div>
                <p>
                  答對 <strong className={quizScore >= 80 ? 'success' : 'error'}>{quizScore}%</strong>
                  {quizScore >= 80 ? '，觀念掌握得不錯。' : '。建議往上再讀一次，然後重新測驗。'}
                </p>
                <p className="actions">
                  <button className="primary" onClick={() => { setTab('practice'); window.scrollTo(0, 0) }}>前往練習 →</button>
                  <button onClick={() => { setQuizScore(null); setQuizRound((r) => r + 1) }}>重新測驗</button>
                </p>
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          <section className="card">
            <h3>暖身（約 2 分鐘）</h3>
            <p>{unit.practice.warmup}</p>
            <Metronome initialBpm={unit.practice.bpm} />
          </section>
          <section className="card">
            <h3>主練習（約 6 分鐘）</h3>
            <ol className="steps">
              {unit.practice.instructions.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
            <Score tex={unit.practice.tex} bpm={unit.practice.bpm} onTempoChange={setBpm} />
          </section>
          {unit.practice.tap && (
            <section className="card">
              <h3>打拍練習（不計分）</h3>
              <TapTest test={unit.practice.tap} onResult={() => {}} />
            </section>
          )}
          <section className="card">
            <h3>記錄今天的練習</h3>
            <form onSubmit={submit} className="record">
              <label>
                今天穩定彈完的速度
                <BpmControl bpm={bpm} onChange={setBpm} />
              </label>
              <fieldset>
                <legend>感覺如何？</legend>
                {RATINGS.map((r) => (
                  <label key={r.value} className="check">
                    <input type="radio" name="rating" checked={rating === r.value} onChange={() => setRating(r.value)} /> {r.label}
                  </label>
                ))}
              </fieldset>
              {!quizDone && <p className="muted small">請先完成「學習」分頁最下面的小測驗。</p>}
              <button className="primary" disabled={saving || !quizDone}>{saving ? '儲存中…' : '完成今天的課'}</button>
            </form>
          </section>
        </>
      )}
    </>
  )
}
