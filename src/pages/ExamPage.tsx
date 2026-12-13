import { useMemo, useState } from 'react'
import { LEVELS, examId, isUnlocked } from '../content'
import type { Question } from '../content/types'
import Metronome from '../components/Metronome'
import Quiz from '../components/Quiz'
import Score from '../components/Score'
import TapTest from '../components/TapTest'
import type { Store } from '../store'
import { NotFound, levelTitle } from './LevelPage'

const QUIZ_SIZE = 10

function sample(pool: Question[], n: number): Question[] {
  const a = [...pool]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, n)
}

function Part({ no, title, passed, children }: { no: number; title: string; passed: boolean; children: React.ReactNode }) {
  return (
    <section className={passed ? 'card part passed' : 'card part'}>
      <h3>
        第 {no} 關：{title} <span className={passed ? 'success' : 'muted'}>{passed ? '✓ 通過' : '未通過'}</span>
      </h3>
      {children}
    </section>
  )
}

export default function ExamPage({ levelId, store }: { levelId: string; store: Store }) {
  const level = LEVELS[levelId]
  const [round, setRound] = useState(0)
  const [quizScore, setQuizScore] = useState<number | null>(null)
  const [rhythmPass, setRhythmPass] = useState<boolean[]>([])
  const [checks, setChecks] = useState<boolean[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => (level ? sample(level.exam.quiz, level.exam.quizSize ?? QUIZ_SIZE) : []), [level, round])

  if (!level) return <NotFound what="這個 Level 的內容還在製作中。" />
  if (!isUnlocked(levelId, store.passed)) return <NotFound what="這個 Level 尚未解鎖。" />
  if (!level.units.every((u) => store.passed.has(u.id))) {
    return <NotFound what="請先完成這個 Level 的所有單元，再來挑戰驗收。" />
  }

  const { exam } = level
  const already = store.passed.has(examId(levelId))
  const quizOk = quizScore !== null && quizScore >= exam.quizPass
  const perfOk = exam.performance.checklist.every((_, i) => checks[i])
  const rhythms = exam.rhythm ?? []
  const allOk = quizOk && rhythms.every((_, i) => rhythmPass[i]) && perfOk
  let no = 0

  const finish = async () => {
    setSaving(true)
    setError('')
    try {
      await store.saveProgress({ unitId: examId(levelId), status: 'passed', quizScore })
      setDone(true)
    } catch (e) {
      setError(`儲存失敗：${(e as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  if (done) {
    return (
      <section className="card center">
        <h2>🏆 {levelId} 驗收通過！</h2>
        <p>{levelTitle(levelId)} 完成，下一個 Level 已解鎖。</p>
        <p className="actions"><a className="button primary" href="#/">回首頁</a></p>
      </section>
    )
  }

  return (
    <>
      <section className="card">
        <a className="back" href={`#/level/${levelId}`}>← {levelTitle(levelId)}</a>
        <h2>{levelId} 驗收</h2>
        <p className="muted">
          {already ? '你已經通過這個驗收，可以再挑戰一次當作複習。' : '每一關都通過才算完成。沒過可以重試，次數不限。'}
        </p>
      </section>

      <Part no={++no} title="樂理測驗" passed={quizOk}>
        {quizScore === null ? (
          <>
            <p className="muted small">
              共 {questions.length} 題，答對 {exam.quizPass}% 以上通過。
              {exam.quizSecondsPerQuestion ? `每題限時 ${exam.quizSecondsPerQuestion} 秒。` : ''}
            </p>
            <Quiz key={round} questions={questions} onDone={setQuizScore} secondsPerQuestion={exam.quizSecondsPerQuestion} />
          </>
        ) : (
          <p>
            答對 <strong className={quizOk ? 'success' : 'error'}>{quizScore}%</strong>
            {quizOk ? '，通過！' : `，未達 ${exam.quizPass}%。`}{' '}
            {!quizOk && (
              <button onClick={() => { setQuizScore(null); setRound((r) => r + 1) }}>重新測驗（重新抽題）</button>
            )}
          </p>
        )}
      </Part>

      {rhythms.map((r, i) => (
        <Part key={i} no={++no} title={rhythms.length > 1 ? `節奏驗收 ${i + 1}` : '節奏驗收'} passed={Boolean(rhythmPass[i])}>
          {r.tex && <Score tex={r.tex} bpm={r.bpm} playable={false} />}
          <TapTest
            test={r}
            onResult={(res) => {
              if (res.accuracy >= r.passAccuracy) setRhythmPass((old) => { const n = [...old]; n[i] = true; return n })
            }}
          />
        </Part>
      ))}

      <Part no={++no} title="演奏驗收" passed={perfOk}>
        <ol className="steps">
          {exam.performance.instructions.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        {exam.performance.tex && <Score tex={exam.performance.tex} bpm={exam.performance.bpm ?? 60} />}
        <Metronome initialBpm={exam.performance.bpm ?? 60} />
        <fieldset className="checklist">
          <legend>彈完後誠實勾選（全部做到才算通過）</legend>
          {exam.performance.checklist.map((c, i) => (
            <label key={i} className="check">
              <input
                type="checkbox"
                checked={Boolean(checks[i])}
                onChange={(e) => setChecks((old) => { const n = [...old]; n[i] = e.target.checked; return n })}
              />{' '}
              {c}
            </label>
          ))}
        </fieldset>
      </Part>

      <section className="card center">
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={!allOk || saving} onClick={finish}>
          {saving ? '儲存中…' : allOk ? '完成驗收' : '全部通過後才能完成驗收'}
        </button>
      </section>
    </>
  )
}
