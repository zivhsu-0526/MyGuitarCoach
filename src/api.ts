import { API_URL, NICKNAME_MAX } from './config'
import type { PracticeInput, ProgressEntry, ProgressInput, UserData } from './types'

export class AuthExpiredError extends Error {}

export function validateNickname(raw: string): string {
  const name = raw.trim()
  if (!name) throw new Error('暱稱不能是空白')
  if ([...name].length > NICKNAME_MAX) throw new Error(`暱稱最多 ${NICKNAME_MAX} 個字`)
  if (/^[=+\-@]/.test(name)) throw new Error('暱稱不能以 = + - @ 開頭')
  return name
}

export interface Api {
  load(): Promise<UserData>
  updateNickname(nickname: string): Promise<string>
  saveProgress(input: ProgressInput): Promise<ProgressEntry>
  logPractice(input: PracticeInput): Promise<void>
}

/** 正式模式：呼叫 Google Apps Script Web App，資料存在 Google Sheet。 */
export function remoteApi(idToken: string): Api {
  async function call<T>(action: string, payload: object = {}): Promise<T> {
    // 用 text/plain 避免 CORS preflight（Apps Script 不處理 OPTIONS）。
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, idToken, ...payload }),
    })
    if (!res.ok) throw new Error(`伺服器錯誤（${res.status}）`)
    const body = (await res.json()) as { ok: boolean; data?: T; error?: string }
    if (!body.ok) {
      if (body.error === 'AUTH') throw new AuthExpiredError('登入已過期，請重新登入')
      throw new Error(body.error || '未知錯誤')
    }
    return body.data as T
  }
  return {
    load: () => call<UserData>('load'),
    updateNickname: async (nickname) =>
      (await call<{ nickname: string }>('updateNickname', { nickname: validateNickname(nickname) })).nickname,
    saveProgress: (input) => call<ProgressEntry>('saveProgress', input),
    logPractice: async (input) => {
      await call('logPractice', input)
    },
  }
}

/** 示範模式：資料存在瀏覽器 localStorage。 */
export function localApi(user: { userId: string; email: string; name: string }): Api {
  const key = `mgc-demo:${user.userId}`
  const read = (): UserData => {
    const raw = localStorage.getItem(key)
    if (raw) {
      const saved = JSON.parse(raw) as UserData
      return { ...saved, practiceDates: saved.practiceDates ?? [] }
    }
    return {
      profile: { userId: user.userId, email: user.email, nickname: user.name, createdAt: new Date().toISOString() },
      progress: [],
      practiceDates: [],
    }
  }
  const write = (data: UserData) => localStorage.setItem(key, JSON.stringify(data))
  return {
    async load() {
      const data = read()
      write(data)
      return data
    },
    async updateNickname(nickname) {
      const data = read()
      data.profile.nickname = validateNickname(nickname)
      write(data)
      return data.profile.nickname
    },
    async saveProgress(input) {
      const data = read()
      const now = new Date().toISOString()
      const old = data.progress.find((p) => p.unitId === input.unitId)
      const entry: ProgressEntry = {
        unitId: input.unitId,
        status: old?.status === 'passed' ? 'passed' : input.status,
        quizScore: input.quizScore ?? old?.quizScore ?? null,
        bestBpm: Math.max(input.bestBpm ?? 0, old?.bestBpm ?? 0) || null,
        passedAt: old?.passedAt ?? (input.status === 'passed' ? now : null),
        updatedAt: now,
      }
      data.progress = [...data.progress.filter((p) => p.unitId !== input.unitId), entry]
      write(data)
      return entry
    },
    async logPractice(input) {
      const data = read()
      if (!data.practiceDates.includes(input.date)) data.practiceDates.push(input.date)
      write(data)
    },
  }
}
