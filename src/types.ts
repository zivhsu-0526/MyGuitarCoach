export type UnitStatus = 'in_progress' | 'passed'

export interface ProgressEntry {
  unitId: string
  status: UnitStatus
  quizScore: number | null
  bestBpm: number | null
  passedAt: string | null
  updatedAt: string
}

export interface Profile {
  userId: string
  email: string
  nickname: string
  createdAt: string
}

export interface UserData {
  profile: Profile
  progress: ProgressEntry[]
  /** 有練習紀錄的日期（YYYY-MM-DD，使用者當地日期），不重複。 */
  practiceDates: string[]
}

export interface ProgressInput {
  unitId: string
  status: UnitStatus
  quizScore?: number | null
  bestBpm?: number | null
}

export type SelfRating = 'easy' | 'ok' | 'hard'

export interface PracticeInput {
  /** 使用者當地日期，YYYY-MM-DD。 */
  date: string
  unitId: string
  learnMinutes: number
  practiceMinutes: number
  bpm: number
  selfRating: SelfRating
}
