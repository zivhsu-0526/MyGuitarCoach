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
}

export interface ProgressInput {
  unitId: string
  status: UnitStatus
  quizScore?: number | null
  bestBpm?: number | null
}
