# 車輛管理系統 — 前端 MVP (`web/`)

React 18 + Vite + TypeScript + shadcn/ui + Magic UI + MSW Mock API。

> **僅供 demo/教學使用**：此 MVP 沒有真實後端、密碼僅明文比對、token 存於 localStorage，**請勿用於生產環境**。

## 啟動步驟

```powershell
cd web
npm install
npm run msw:init   # 一次性：產生 public/mockServiceWorker.js
npm run dev
```

預設於 `http://localhost:5173/` 開啟。

## Demo 帳號

| 角色 | 帳號 | 密碼 |
|---|---|---|
| 管理員 | `admin` | `admin123` |
| 一般使用者 | `user` | `user123` |

## 功能

- **登入頁** — 帳號密碼驗證、區分管理者／一般使用者
- **儀表板** — 4 張關鍵指標卡（NumberTicker 動效）+ 車輛狀態長條圖
- **車輛管理** — 列表/搜尋/分頁、新增、編輯、刪除（含車牌格式驗證與重複偵測）
- **員工管理** — 僅管理員可見；CRUD；不可降級或刪除自己

## MSW 切換

- 開發模式（`npm run dev`）預設啟用 MSW
- 正式 build：`npm run build` 後預設**停用** MSW；如需保留，啟動時設定 `VITE_USE_MSW=true`

## 目錄結構

```
web/
├── public/
│   └── mockServiceWorker.js      # 由 npm run msw:init 產生
├── src/
│   ├── main.tsx, App.tsx, routes.tsx
│   ├── lib/                      # auth, api-client, query-client, utils, types
│   ├── components/
│   │   ├── ui/                   # shadcn 元件
│   │   ├── magicui/              # NumberTicker
│   │   ├── layout/AppShell.tsx
│   │   ├── DataTable.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── RequireAuth.tsx
│   │   └── RequireAdmin.tsx
│   ├── features/                 # react-query hooks (dashboard / vehicles / employees)
│   ├── pages/                    # Login, Dashboard, Vehicles*, Employees*
│   ├── mocks/                    # db, seed, handlers, browser
│   └── styles/index.css
└── package.json
```

## 技術棧

- React 18 + Vite 5 + TypeScript 5
- 路由：react-router-dom v6
- UI：shadcn/ui (Tailwind CSS) + Magic UI (NumberTicker)
- 表單：react-hook-form + zod
- 資料層：@tanstack/react-query v5
- 圖表：recharts
- Mock：MSW v2
- 通知：sonner
