import { COURSES } from '../data/courses'
import { LEVELS, examId, isUnlocked } from '../content'
import type { Store } from '../store'

export function levelTitle(levelId: string): string {
  const course = COURSES.find((c) => c.id === levelId[0])
  const n = Number(levelId.slice(1))
  return course ? `${course.title} Level ${n}：${course.levels[n - 1]}` : levelId
}

export function NotFound({ what }: { what: string }) {
  return (
    <section className="card">
      <p>{what}</p>
      <a href="#/">回課程地圖</a>
    </section>
  )
}

export default function LevelPage({ levelId, store }: { levelId: string; store: Store }) {
  const level = LEVELS[levelId]
  if (!level) return <NotFound what="這個 Level 的內容還在製作中。" />
  if (!isUnlocked(levelId, store.passed)) return <NotFound what="這個 Level 尚未解鎖，請先通過前一級的驗收。" />

  const unitsDone = level.units.every((u) => store.passed.has(u.id))
  const examDone = store.passed.has(examId(levelId))

  return (
    <section className="card">
      <a className="back" href="#/">← 課程地圖</a>
      <h2>{levelTitle(levelId)}</h2>
      <p className="muted">目標：{level.goal}</p>
      <ol className="unit-list">
        {level.units.map((u) => {
          const e = store.entry(u.id)
          const state = e?.status === 'passed' ? '已完成' : e ? '進行中' : '未開始'
          return (
            <li key={u.id}>
              <a href={`#/unit/${u.id}`} className={e?.status === 'passed' ? 'unit done' : 'unit'}>
                <span className="unit-id">{u.id}</span>
                <span className="unit-main">
                  <strong>{u.title}</strong>
                  <span className="muted small">{u.summary}</span>
                </span>
                <span className="unit-state">{state}{e?.bestBpm ? `・${e.bestBpm} BPM` : ''}</span>
              </a>
            </li>
          )
        })}
        <li>
          {unitsDone ? (
            <a href={`#/exam/${levelId}`} className={examDone ? 'unit done' : 'unit exam'}>
              <span className="unit-id">驗收</span>
              <span className="unit-main">
                <strong>Level 驗收</strong>
                <span className="muted small">通過後解鎖下一個 Level</span>
              </span>
              <span className="unit-state">{examDone ? '已通過' : '可挑戰'}</span>
            </a>
          ) : (
            <div className="unit locked">
              <span className="unit-id">驗收</span>
              <span className="unit-main">
                <strong>Level 驗收</strong>
                <span className="muted small">完成上面所有單元後開放</span>
              </span>
              <span className="unit-state">未開放</span>
            </div>
          )}
        </li>
      </ol>
    </section>
  )
}
