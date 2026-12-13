import { useState, type FormEvent } from 'react'
import { validateNickname } from '../api'
import { NICKNAME_MAX } from '../config'
import type { Profile } from '../types'

export default function Settings({ profile, onSave }: { profile: Profile; onSave: (nickname: string) => Promise<void> }) {
  const [value, setValue] = useState(profile.nickname)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setMessage(null)
    try {
      validateNickname(value)
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message })
      return
    }
    setSaving(true)
    try {
      await onSave(value)
      setValue((v) => v.trim())
      setMessage({ ok: true, text: '暱稱已更新' })
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card">
      <h2>個人設定</h2>
      <form onSubmit={submit} className="form">
        <label htmlFor="nickname">暱稱</label>
        <div className="form-row">
          <input
            id="nickname"
            value={value}
            maxLength={NICKNAME_MAX * 2}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="nickname"
          />
          <button className="primary" disabled={saving || value.trim() === profile.nickname}>
            {saving ? '儲存中…' : '儲存'}
          </button>
        </div>
        <p className="muted small">最多 {NICKNAME_MAX} 個字，會顯示在網站右上角。</p>
        {message && (
          <p className={message.ok ? 'success' : 'error'} role={message.ok ? 'status' : 'alert'}>
            {message.text}
          </p>
        )}
      </form>
      <dl className="info">
        <dt>Google 帳號</dt>
        <dd>{profile.email}</dd>
        <dt>加入日期</dt>
        <dd>{new Date(profile.createdAt).toLocaleDateString('zh-TW')}</dd>
      </dl>
    </section>
  )
}
