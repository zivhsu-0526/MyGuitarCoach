# 設定教學：Google 登入與 Google Sheet

沒做這些設定時，網站會以「示範模式」執行（進度只存在瀏覽器）。完成以下三步後就是正式模式。

## 1. 建立 OAuth Client ID

1. 開啟 <https://console.cloud.google.com/>，建立一個專案（名稱隨意）。
2. 左側選單 →「API 和服務」→「OAuth 同意畫面」：使用者類型選「外部」，填應用程式名稱與你的 email，其餘用預設值，然後按「發布應用程式」。
3. 「憑證」→「建立憑證」→「OAuth 用戶端 ID」→ 應用程式類型選「網頁應用程式」。
4. 「已授權的 JavaScript 來源」加入：
   - `http://localhost:5173`（本機開發）
   - 你的正式網址來源，例如 `https://zivhsu-0526.github.io`（只填到網域，不含路徑）
5. 建立後複製「用戶端 ID」（結尾是 `.apps.googleusercontent.com`）。不需要用戶端密鑰。

## 2. 建立 Google Sheet 與 Apps Script

1. 在 Google 雲端硬碟建立一份新的 Google 試算表（名稱隨意，例如 `MyGuitarCoach DB`）。
2. 試算表選單 →「擴充功能」→「Apps Script」。
3. 把編輯器裡的內容全部刪掉，貼上本專案 `apps-script/Code.gs` 的全部內容，存檔。
4. 左側齒輪「專案設定」→ 最下方「指令碼屬性」→ 新增：
   - 屬性：`GOOGLE_CLIENT_ID`
   - 值：步驟 1 複製的用戶端 ID
5. 右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
   - 執行身分：**我**
   - 誰可以存取：**所有人**
6. 按「部署」，依畫面授權（出現「這個應用程式未經驗證」時，點「進階」→「前往…」）。
7. 複製「網頁應用程式網址」（結尾是 `/exec`）。

`Users`、`Progress`、`PracticeLog` 三個工作表會在第一次有人登入時自動建立。

> 之後如果更新 `Code.gs`：「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」→ 部署。網址不會變。

## 3. 把兩個值交給網站

**本機開發**：複製 `.env.example` 為 `.env.local`，填入：

```
VITE_GOOGLE_CLIENT_ID=你的用戶端 ID
VITE_API_URL=你的 Apps Script 網址
```

然後執行 `npm install`、`npm run dev`，開啟 <http://localhost:5173>。

**GitHub Pages**：到 repo 的 Settings →「Secrets and variables」→「Actions」→「Variables」分頁，新增兩個 Repository variable：`VITE_GOOGLE_CLIENT_ID`、`VITE_API_URL`。再到 Settings →「Pages」把 Source 設為「GitHub Actions」。之後每次推送到 `main` 會自動部署。

這兩個值不是機密：Client ID 本來就會出現在網頁裡，Apps Script 也只接受通過 Google 驗證、且發給這個 Client ID 的登入憑證。

## 資料安全說明

- 網站只取得 Google 的登入憑證（ID token），不會要求存取你的雲端硬碟或其他資料。
- 每次讀寫，Apps Script 都會向 Google 驗證憑證，並只讀寫該使用者自己的資料列。
- 試算表只有你（擁有者）看得到，裡面會有所有使用者的 email 與暱稱，請不要把試算表分享出去。
