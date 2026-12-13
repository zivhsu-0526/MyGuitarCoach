export interface Session {
  /** Google ID token；示範模式為空字串。 */
  idToken: string
  userId: string
  email: string
  name: string
  picture: string
  /** 過期時間（epoch 秒）；示範模式為 Infinity。 */
  exp: number
  demo: boolean
}

const KEY = 'mgc-session'

function decodeJwtPayload(token: string): Record<string, unknown> {
  const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

export function sessionFromCredential(idToken: string): Session {
  const p = decodeJwtPayload(idToken)
  return {
    idToken,
    userId: String(p.sub),
    email: String(p.email ?? ''),
    name: String(p.name ?? p.email ?? ''),
    picture: String(p.picture ?? ''),
    exp: Number(p.exp),
    demo: false,
  }
}

export function demoSession(): Session {
  return { idToken: '', userId: 'demo', email: 'demo@example.com', name: '示範使用者', picture: '', exp: Infinity, demo: true }
}

export const isExpired = (s: Session) => !s.demo && s.exp * 1000 < Date.now() + 30_000

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Session
    if (s.demo) s.exp = Infinity
    return isExpired(s) ? null : s
  } catch {
    return null
  }
}

export function saveSession(s: Session | null) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s))
  else localStorage.removeItem(KEY)
}
