import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthExpiredError, localApi, remoteApi } from './api'
import { googleSignOut } from './google'
import { loadSession, saveSession, type Session } from './session'
import { useHashPath, type Store } from './store'
import type { UserData } from './types'
import LoginPage from './components/LoginPage'
import Header from './components/Header'
import Home from './components/Home'
import Settings from './components/Settings'
import LevelPage from './pages/LevelPage'
import UnitPage from './pages/UnitPage'
import ExamPage from './pages/ExamPage'

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession)
  const [data, setData] = useState<UserData | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const path = useHashPath()

  const api = useMemo(() => {
    if (!session) return null
    return session.demo ? localApi(session) : remoteApi(session.idToken)
  }, [session])

  const signIn = useCallback((s: Session) => {
    saveSession(s)
    setNotice('')
    setSession(s)
  }, [])

  const signOut = useCallback((message = '') => {
    googleSignOut()
    saveSession(null)
    setSession(null)
    setData(null)
    setError('')
    window.location.hash = ''
    setNotice(message)
  }, [])

  /** 統一處理 API 錯誤：登入過期就登出，其餘往上丟給畫面顯示。 */
  const guard = useCallback(
    async <T,>(work: Promise<T>): Promise<T> => {
      try {
        return await work
      } catch (e) {
        if (e instanceof AuthExpiredError) signOut(e.message)
        throw e
      }
    },
    [signOut],
  )

  const load = useCallback(() => {
    if (!api) return
    setError('')
    guard(api.load())
      .then(setData)
      .catch((e: Error) => setError(e.message))
  }, [api, guard])

  useEffect(load, [load])

  const store = useMemo<Store | null>(() => {
    if (!data || !api) return null
    const byId = new Map(data.progress.map((p) => [p.unitId, p]))
    return {
      data,
      passed: new Set(data.progress.filter((p) => p.status === 'passed').map((p) => p.unitId)),
      entry: (id) => byId.get(id),
      async saveProgress(input) {
        const saved = await guard(api.saveProgress(input))
        setData((d) => d && { ...d, progress: [...d.progress.filter((p) => p.unitId !== saved.unitId), saved] })
      },
      async logPractice(input) {
        await guard(api.logPractice(input))
        setData((d) => d && { ...d, practiceDates: [...new Set([...d.practiceDates, input.date])] })
      },
    }
  }, [data, api, guard])

  if (!session || !api) return <LoginPage onSignIn={signIn} notice={notice} />

  const [, page, arg] = path.split('/')

  return (
    <div className="app">
      <Header
        nickname={data?.profile.nickname ?? session.name}
        picture={session.picture}
        demo={session.demo}
        current={page === 'settings' ? 'settings' : 'home'}
        onSignOut={() => signOut()}
      />
      <main>
        {error ? (
          <div className="card">
            <p className="error" role="alert">讀取資料失敗：{error}</p>
            <button onClick={load}>重試</button>
          </div>
        ) : !store ? (
          <p className="muted">讀取進度中…</p>
        ) : page === 'settings' ? (
          <Settings
            profile={store.data.profile}
            onSave={async (nickname) => {
              const saved = await guard(api.updateNickname(nickname))
              setData((d) => d && { ...d, profile: { ...d.profile, nickname: saved } })
            }}
          />
        ) : page === 'level' ? (
          <LevelPage key={arg} levelId={arg} store={store} />
        ) : page === 'unit' ? (
          <UnitPage key={arg} unitId={arg} store={store} />
        ) : page === 'exam' ? (
          <ExamPage key={arg} levelId={arg} store={store} />
        ) : (
          <Home store={store} />
        )}
      </main>
    </div>
  )
}
