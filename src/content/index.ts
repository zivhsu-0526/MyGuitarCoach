import A1 from './A1'
import A2 from './A2'
import A3 from './A3'
import A4 from './A4'
import B1 from './B1'
import B2 from './B2'
import B3 from './B3'
import C1 from './C1'
import C2 from './C2'
import C3 from './C3'
import D1 from './D1'
import D2 from './D2'
import E1 from './E1'
import E2 from './E2'
import E3 from './E3'
import F1 from './F1'
import F2 from './F2'
import F3 from './F3'
import D3 from './D3'
import D4 from './D4'
import C4 from './C4'
import B4 from './B4'
import G3 from './G3'
import F4 from './F4'
import E4 from './E4'
import A5 from './A5'
import B5 from './B5'
import C5 from './C5'
import D5 from './D5'
import E5 from './E5'
import F5 from './F5'
import G4 from './G4'
import G5 from './G5'
import G1 from './G1'
import G2 from './G2'
import type { Level, Question, Unit } from './types'

export const LEVELS: Record<string, Level> = { A1, B1, F1, E1, A2, G1, C1, D1, B2, E2, A3, C2, F2, D2, B3, E3, A4, C3, G2, F3, D3, D4, C4, B4, G3, F4, E4, A5, B5, C5, D5, E5, F5, G4, G5 }

/** 建議學習順序（見 docs/PLAN.md 第 4 節）。 */
export const STAGE_ORDER = [
  'A1', 'B1', 'F1', 'E1', 'A2', 'G1',
  'C1', 'D1', 'B2', 'E2', 'A3', 'C2', 'F2',
  'D2', 'B3', 'E3', 'A4', 'C3', 'G2', 'F3',
  'D3', 'D4', 'C4', 'B4', 'G3', 'F4', 'E4',
  'A5', 'B5', 'C5', 'D5', 'E5', 'F5', 'G4', 'G5',
]

export const examId = (levelId: string) => `${levelId}:exam`

export function findUnit(unitId: string): { level: Level; unit: Unit; index: number } | null {
  const level = LEVELS[unitId.split('-')[0]]
  const index = level?.units.findIndex((u) => u.id === unitId) ?? -1
  return level && index >= 0 ? { level, unit: level.units[index], index } : null
}

export type Step = { kind: 'unit'; levelId: string; unitId: string } | { kind: 'exam'; levelId: string }

/** 某個 Level 是否已解鎖：Level 1 一律開放，其餘需通過同課程的前一級驗收。 */
export function isUnlocked(levelId: string, passed: Set<string>): boolean {
  const n = Number(levelId.slice(1))
  return n === 1 || passed.has(examId(`${levelId[0]}${n - 1}`))
}

/** 在一個 Level 裡的下一步：第一個未完成的單元，或驗收；全部完成則為 null。 */
export function nextStepInLevel(level: Level, passed: Set<string>): Step | null {
  const unit = level.units.find((u) => !passed.has(u.id))
  if (unit) return { kind: 'unit', levelId: level.id, unitId: unit.id }
  return passed.has(examId(level.id)) ? null : { kind: 'exam', levelId: level.id }
}

/** 今日課程：依建議順序找第一個已解鎖、有內容、尚未完成的 Level。 */
export function todayStep(passed: Set<string>): Step | null {
  for (const id of STAGE_ORDER) {
    const level = LEVELS[id]
    if (!level || !isUnlocked(id, passed)) continue
    const step = nextStepInLevel(level, passed)
    if (step) return step
  }
  return null
}

export const stepHref = (s: Step) => (s.kind === 'unit' ? `#/unit/${s.unitId}` : `#/exam/${s.levelId}`)

/** 複習題：從已完成的其他單元的小測驗中隨機抽 n 題。 */
export function reviewQuestions(passed: Set<string>, currentUnitId: string, n: number): Question[] {
  const pool = Object.values(LEVELS)
    .flatMap((l) => l.units)
    .filter((u) => u.id !== currentUnitId && passed.has(u.id))
    .flatMap((u) => u.quiz)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, n)
}
