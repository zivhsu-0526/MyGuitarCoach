export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
export const API_URL: string = import.meta.env.VITE_API_URL ?? ''

/** 未設定 Google 登入與 Sheet API 時，以示範模式執行（資料只存在本機瀏覽器）。 */
export const DEMO_MODE = !GOOGLE_CLIENT_ID || !API_URL

export const NICKNAME_MAX = 20
