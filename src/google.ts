import { GOOGLE_CLIENT_ID } from './config'

interface GoogleId {
  initialize(opts: { client_id: string; callback: (r: { credential: string }) => void; auto_select?: boolean }): void
  renderButton(el: HTMLElement, opts: Record<string, unknown>): void
  disableAutoSelect(): void
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } }
  }
}

let loading: Promise<GoogleId> | null = null

function loadGoogle(): Promise<GoogleId> {
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('Google 登入載入失敗')))
    s.onerror = () => {
      loading = null
      reject(new Error('無法載入 Google 登入，請檢查網路'))
    }
    document.head.appendChild(s)
  })
  return loading
}

/** 在指定元素畫出「使用 Google 帳戶登入」按鈕。 */
export async function renderGoogleButton(el: HTMLElement, onCredential: (idToken: string) => void) {
  const id = await loadGoogle()
  id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (r) => onCredential(r.credential) })
  id.renderButton(el, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'zh-TW' })
}

export function googleSignOut() {
  window.google?.accounts.id.disableAutoSelect()
}
