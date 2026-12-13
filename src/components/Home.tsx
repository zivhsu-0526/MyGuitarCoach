import { COURSES } from '../data/courses'
import { LEVELS, examId, findUnit, isUnlocked, stepHref, todayStep } from '../content'
import { localDate, streak, type Store } from '../store'

export default function Home({ store }: { store: Store }) {
  const { data, passed } = store
  const total = COURSES.length * 5
  const done = COURSES.reduce((n, c) => n + c.levels.filter((_, i) => passed.has(examId(`${c.id}${i + 1}`))).length, 0)
  const today = todayStep(passed)
  const days = streak(data.practiceDates)
  const practicedToday = data.practiceDates.includes(localDate())

  return (
    <>
      <section className="card today">
        <div>
          <h2>嗨，{data.profile.nickname}</h2>
          <p className="muted">
            連續練習 <strong className="accent">{days}</strong> 天
            {practicedToday ? '・今天已練習 ✓' : '・今天還沒練習'}
          </p>
        </div>
        {today ? (
          <div className="today-next">
            <span className="muted small">今日課程</span>
            <strong>
              {today.kind === 'unit'
                ? `${today.unitId}　${findUnit(today.unitId)!.unit.title}`
                : `${today.levelId} 驗收`}
            </strong>
            <a className="button primary" href={stepHref(today)}>
              {today.kind === 'unit' ? '開始：學習 10 分鐘 + 練習 10 分鐘' : '開始驗收'}
            </a>
          </div>
        ) : (
          <p className="muted">35 個 Level 全部通過了，恭喜！之後可以回到任何一課複習，或挑弱的地方再練。</p>
        )}
      </section>

      <section className="card">
        <h2>課程地圖</h2>
        <p className="muted small">已通過 {done} / {total} 個 Level</p>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
          <div style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <div className="map">
          {COURSES.map((c) => (
            <div className="map-row" key={c.id}>
              <div className="map-title">
                <strong>{c.id}</strong> {c.title}
              </div>
              {c.levels.map((name, i) => {
                const id = `${c.id}${i + 1}`
                const state = passed.has(examId(id)) ? 'passed' : isUnlocked(id, passed) ? 'open' : 'locked'
                const ready = Boolean(LEVELS[id])
                const label =
                  state === 'passed' ? '已通過' : state === 'locked' ? '未解鎖' : ready ? '可學習' : '製作中'
                const body = (
                  <>
                    <span className="level-no">Lv {i + 1} · {label}</span>
                    <span>{name}</span>
                  </>
                )
                return ready && state !== 'locked' ? (
                  <a className={`level ${state}`} key={id} href={`#/level/${id}`}>{body}</a>
                ) : (
                  <div className={`level ${state === 'open' ? 'soon' : state}`} key={id}>{body}</div>
                )
              })}
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
