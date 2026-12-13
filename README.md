# MyGuitarCoach

給只會看 TAB 的電吉他手用的樂理與吉他教練網站：每天學習 10 分鐘、練習 10 分鐘。

- 課程與產品企劃：[docs/PLAN.md](docs/PLAN.md)
- Google 登入與 Google Sheet 設定：[docs/SETUP.md](docs/SETUP.md)

## 開發

```bash
npm install
npm run dev
```

未設定 `.env.local` 時以示範模式執行，進度存在瀏覽器 localStorage。

## 部署

架在 Netlify：建置設定在 `netlify.toml`，連接 Google 的兩個值（`VITE_GOOGLE_CLIENT_ID`、`VITE_API_URL`）在 Netlify 的 Environment variables 設定，步驟見 [docs/SETUP.md](docs/SETUP.md)。推送到 `main` 會自動部署。

## 結構

- `src/` React + TypeScript 前端
- `apps-script/Code.gs` Google Apps Script 後端（讀寫 Google Sheet）
