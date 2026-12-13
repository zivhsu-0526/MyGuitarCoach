import { COURSES, examUnitId } from '../data/courses'
import type { UserData } from '../types'

type LevelState = 'passed' | 'open' | 'locked'

export default function Home({ data }: { data: UserData }) {
  const passed = new Set(data.progress.filter((p) => p.status === 'passed').map((p) => p.unitId))
  const stateOf = (courseId: string, level: number): LevelState => {
    if (passed.has(examUnitId(courseId, level))) return 'passed'
    return level === 1 || passed.has(examUnitId(courseId, level - 1)) ? 'open' : 'locked'
  }
  const total = COURSES.length * 5
  const done = COURSES.reduce(
    (n, c) => n + c.levels.filter((_, i) => stateOf(c.id, i + 1) === 'passed').length,
    0,
  )

  return (
    <>
      <section className="card">
        <h2>嗨，{data.profile.nickname}</h2>
        <p className="muted">
          已通過 {done} / {total} 個 Level
        </p>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
          <div style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <p className="muted small">課程內容與每日練習將在下一個里程碑開放。</p>
      </section>

      <section className="card">
        <h2>課程地圖</h2>
        <div className="map">
          {COURSES.map((c) => (
            <div className="map-row" key={c.id}>
              <div className="map-title">
                <strong>{c.id}</strong> {c.title}
              </div>
              {c.levels.map((name, i) => {
                const state = stateOf(c.id, i + 1)
                const label = state === 'passed' ? '已通過' : state === 'open' ? '可學習' : '未解鎖'
                return (
                  <div className={`level ${state}`} key={name} title={label}>
                    <span className="level-no">
                      Lv {i + 1} · {label}
                    </span>
                    <span>{name}</span>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
