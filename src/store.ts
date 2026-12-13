import { useEffect, useState } from 'react'
import type { PracticeInput, ProgressEntry, ProgressInput, UserData } from './types'

/** 頁面共用的使用者資料與寫入動作。 */
export interface Store {
  data: UserData
  /** 已完成（passed）的單元與驗收代號。 */
  passed: Set<string>
  entry(unitId: string): ProgressEntry | undefined
  saveProgress(input: ProgressInput): Promise<void>
  logPractice(input: PracticeInput): Promise<void>
}

export const localDate = (d = new Date()) => d.toLocaleDateString('sv') // YYYY-MM-DD

/** 連續練習天數：今天還沒練的話，從昨天往回算。 */
export function streak(dates: string[]): number {
  const set = new Set(dates)
  const day = new Date()
  if (!set.has(localDate(day))) day.setDate(day.getDate() - 1)
  let n = 0
  while (set.has(localDate(day))) {
    n++
    day.setDate(day.getDate() - 1)
  }
  return n
}

/** 目前的 hash 路徑，例如 "/unit/A1-1"。 */
export function useHashPath(): string {
  const read = () => window.location.hash.replace(/^#/, '') || '/'
  const [path, setPath] = useState(read)
  useEffect(() => {
    const on = () => {
      setPath(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return path
}

/** 累計經過的秒數；active 為 false 或分頁在背景時暫停。 */
export function useElapsed(active: boolean): number {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => {
      if (!document.hidden) setSec((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [active])
  return sec
}
