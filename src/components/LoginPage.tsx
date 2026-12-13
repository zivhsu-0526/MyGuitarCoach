import { useEffect, useRef, useState } from 'react'
import { DEMO_MODE } from '../config'
import { renderGoogleButton } from '../google'
import { demoSession, sessionFromCredential, type Session } from '../session'

export default function LoginPage({ onSignIn, notice }: { onSignIn: (s: Session) => void; notice: string }) {
  const buttonRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (DEMO_MODE || !buttonRef.current) return
    renderGoogleButton(buttonRef.current, (token) => onSignIn(sessionFromCredential(token))).catch((e: Error) =>
      setError(e.message),
    )
  }, [onSignIn])

  return (
    <div className="login">
      <div className="card login-card">
        <h1>🎸 MyGuitarCoach</h1>
        <p>每天學習 10 分鐘、練習 10 分鐘，從看 TAB 到懂樂理。</p>
        {notice && <p className="error" role="alert">{notice}</p>}
        {DEMO_MODE ? (
          <>
            <button className="primary" onClick={() => onSignIn(demoSession())}>
              以示範模式進入
            </button>
            <p className="muted small">
              尚未設定 Google 登入與 Google Sheet，目前為示範模式，進度只會存在這個瀏覽器。設定方式請見
              docs/SETUP.md。
            </p>
          </>
        ) : (
          <>
            <div ref={buttonRef} className="google-button" />
            {error && <p className="error" role="alert">{error}</p>}
          </>
        )}
      </div>
    </div>
  )
}
