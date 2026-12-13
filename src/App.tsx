import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthExpiredError, localApi, remoteApi } from './api'
import { googleSignOut } from './google'
import { loadSession, saveSession, type Session } from './session'
import type { UserData } from './types'
import LoginPage from './components/LoginPage'
import Header from './components/Header'
import Home from './components/Home'
import Settings from './components/Settings'

type View = 'home' | 'settings'

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession)
  const [data, setData] = useState<UserData | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [view, setView] = useState<View>('home')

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
    setView('home')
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

  if (!session || !api) return <LoginPage onSignIn={signIn} notice={notice} />

  return (
    <div className="app">
      <Header
        nickname={data?.profile.nickname ?? session.name}
        picture={session.picture}
        demo={session.demo}
        view={view}
        onNavigate={setView}
        onSignOut={() => signOut()}
      />
      <main>
        {error ? (
          <div className="card">
            <p className="error" role="alert">讀取資料失敗：{error}</p>
            <button onClick={load}>重試</button>
          </div>
        ) : !data ? (
          <p className="muted">讀取進度中…</p>
        ) : view === 'home' ? (
          <Home data={data} />
        ) : (
          <Settings
            profile={data.profile}
            onSave={async (nickname) => {
              const saved = await guard(api.updateNickname(nickname))
              setData((d) => d && { ...d, profile: { ...d.profile, nickname: saved } })
            }}
          />
        )}
      </main>
    </div>
  )
}
