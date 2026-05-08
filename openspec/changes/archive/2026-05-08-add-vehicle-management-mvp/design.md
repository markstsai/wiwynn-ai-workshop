## Context

目前儲存庫是一個 Node.js + Jest 的 skill 練習專案（`src/skills/`），尚無前端應用。本次 MVP 將在同一儲存庫下新增一個獨立的 React 前端，採用「前端骨架先行 + Mock API」的策略，讓 UI/UX 與資料流可在無後端情況下完整跑通。MVP 期間：

- 不接真實後端，全部資料由 MSW 攔截 `fetch` 請求並回傳。
- 不做正式的密碼雜湊／加密，僅以明文比對 mock 帳號（demo 用）。
- 不做精細的權限矩陣，僅區分 `admin` 與 `user` 兩種角色。
- 視覺以 shadcn/ui 為主，Magic UI 的動效僅用於儀表板數字卡片與圖表入場效果。

利害關係人：內部 demo / 教學用途的開發者。優先目標是「能登入 → 看到儀表板 → CRUD 車輛 → admin 可 CRUD 員工」這條 happy path 順暢可跑。

## Goals / Non-Goals

**Goals:**
- 一個可獨立 `npm run dev` 啟動的 React + Vite 前端
- 以 shadcn/ui 建立一致的設計系統（按鈕、表單、表格、對話框、卡片）
- MSW 在開發模式自動啟動，提供穩定的假資料與延遲模擬
- 路由層做角色保護：未登入 → `/login`；非 admin 進 `/employees` → 導回 `/`
- 表單以 react-hook-form + zod 做欄位驗證
- 使用 @tanstack/react-query 作為資料層，避免手刻 loading / error 狀態
- 圖表用 recharts（shadcn 官方範例採用此庫）

**Non-Goals:**
- 真實後端、資料庫、密碼雜湊
- 多語系、深色／淺色切換以外的主題客製
- 行動端 RWD 細節最佳化（保證可用即可）
- 單元測試覆蓋率目標（MVP 僅針對關鍵工具函式撰寫測試）
- 國際化 i18n、SSO、SSR
- 檔案上傳、報表匯出、稽核 log

## Decisions

### 1. 前端框架與建置工具：React 18 + Vite 5
- **理由**：Vite 啟動快、設定少，搭配 React 與 shadcn 文件生態最完整。
- **替代**：Next.js — 對 MVP 而言過重（SSR/路由/Server Actions 都不需要），且 MSW 在 Next 的 App Router 整合較複雜。

### 2. 專案位置：在 repo 根目錄新增 `web/` 子資料夾
- **理由**：與既有 `src/skills/`（Node skill 練習）分離，避免 ESLint 設定、`type: module`、Jest 與 Vite 互相干擾。
- **替代**：把前端放在 `src/` — 會與既有 skill 程式碼混雜，後續難維護。

### 3. UI 元件庫：shadcn/ui + Magic UI
- **理由**：shadcn 是「複製貼上」的 Tailwind 元件，可控性高；Magic UI 補強動效（NumberTicker、AnimatedList 等）。
- **替代**：MUI / Ant Design — 體積大且樣式客製化成本高，與 Tailwind 生態不相容。

### 4. 路由：react-router-dom v6（data router 寫法）
- **理由**：成熟穩定，loader/action 對齊 react-query 的資料策略；MVP 只用基本 `<Routes>` + `<Route element>` 即可。
- **替代**：TanStack Router — 強型別但學習曲線較陡，MVP 不需要。

### 5. 資料層：@tanstack/react-query v5
- **理由**：自動處理 loading/error/快取/重試/失效，搭配 MSW 可順暢模擬真實串接體驗。
- **替代**：原生 `useEffect + fetch` — 樣板程式碼多，狀態管理易出錯。

### 6. Mock API：MSW (Mock Service Worker) v2
- **理由**：在 Service Worker 層攔截，與真實後端切換僅需停用 worker；可重用 handlers 撰寫整合測試。
- **替代**：json-server — 需另起 process、不易模擬登入流程與動態錯誤。

### 7. 認證流程：localStorage 儲存 mock token + role
登入時 MSW 回傳：
```json
{ "token": "mock-jwt-<uuid>", "user": { "id": "u1", "name": "Admin", "role": "admin" } }
```
前端存到 `localStorage["auth"]`，由 `AuthProvider` 讀取，路由保護 (`<RequireAuth>`、`<RequireAdmin>`) 檢查角色。
- **理由**：MVP 不需要真實安全性，只需展示流程。
- **替代**：sessionStorage — 重新整理會掉登入；cookies + httpOnly — MSW 模擬複雜度高，MVP 不必要。
- **風險**：localStorage 易被 XSS 取走 token；MVP 階段可接受，正式版需改為 httpOnly cookie。

### 8. Demo 帳號（種子於 MSW）
| 帳號 | 密碼 | 角色 |
|---|---|---|
| `admin` | `admin123` | admin |
| `user`  | `user123`  | user  |

### 9. 圖表庫：recharts
- **理由**：shadcn 官方 chart 元件以 recharts 為基底，整合最順。
- **替代**：Chart.js / ECharts — 樣式整合需自行處理。

### 10. 資料模型（MVP 最小欄位）

**Vehicle**
```ts
{
  id: string;            // uuid
  plateNo: string;       // 車牌
  brand: string;         // 廠牌
  model: string;         // 型號
  year: number;          // 出廠年
  status: 'available' | 'in-use' | 'maintenance';
  assigneeId?: string;   // 指派員工
  createdAt: string;     // ISO
  updatedAt: string;
}
```

**Employee**
```ts
{
  id: string;
  empNo: string;         // 員工編號
  name: string;
  email: string;
  department: string;
  role: 'admin' | 'user';
  createdAt: string;
  updatedAt: string;
}
```

### 11. 目錄結構（提案）
```
web/
├── public/
│   └── mockServiceWorker.js     # msw init
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes.tsx               # 路由定義 + 角色保護
│   ├── lib/
│   │   ├── api-client.ts        # fetch wrapper
│   │   ├── auth.tsx             # AuthProvider, useAuth
│   │   └── query-client.ts
│   ├── mocks/
│   │   ├── browser.ts           # setupWorker
│   │   ├── handlers.ts          # MSW handlers
│   │   ├── db.ts                # 種子資料 (in-memory)
│   │   └── seed.ts
│   ├── components/
│   │   ├── ui/                  # shadcn 產生
│   │   ├── magicui/             # magic ui 元件
│   │   ├── layout/              # AppShell, Sidebar, Topbar
│   │   ├── DataTable.tsx        # 通用表格
│   │   └── ConfirmDialog.tsx
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Vehicles.tsx
│   │   ├── VehicleForm.tsx
│   │   ├── Employees.tsx
│   │   └── EmployeeForm.tsx
│   ├── features/
│   │   ├── vehicles/            # hooks: useVehicles, useCreateVehicle ...
│   │   └── employees/
│   └── styles/index.css
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### 12. TypeScript 採用
- **理由**：shadcn / react-query / react-hook-form 在 TS 體驗最佳，可避免 MVP 期間因型別錯誤反覆來回。
- **替代**：純 JS — 短期看似省力，但表單與 API 型別錯誤難 debug。

## Risks / Trade-offs

- **[localStorage token 安全性差]** → MVP 接受；正式版需改為 httpOnly cookie + CSRF token。
- **[MSW Service Worker 在某些環境（如 Safari 私密模式）受限]** → 提供 `VITE_USE_MSW=false` 開關，後續可改接真實 API。
- **[shadcn 元件需手動 `npx shadcn add`，工作量集中於初期]** → 在 tasks.md 將「初始化 shadcn 元件」獨立為一項任務，並列出需要的元件清單。
- **[MSW 與 Vite dev server 啟動順序]** → `main.tsx` 內以 `await worker.start()` 在 `ReactDOM.render` 前完成，避免首屏請求漏接。
- **[in-memory mock DB 重新整理會重置]** → MVP 接受；可選用 localStorage 持久化為後續擴充。
- **[管理員與一般使用者前端共用車輛 CRUD UI]** → MVP 兩者皆可 CRUD；後續若要差異化（user 只能改自己的車），只需在 `<RequireAdmin>` 之外新增 `<RequireOwner>`。
- **[沒有真實密碼雜湊]** → MVP 僅供 demo，README 必須清楚標註「請勿用於生產環境」。

## Migration Plan

本次為 **新增** 應用，無資料遷移。部署策略：
1. 在 `web/` 內 `npm install && npm run dev` 即可本地預覽。
2. `npm run build` 產出 `web/dist/` 靜態檔。
3. MSW 在 `import.meta.env.DEV || VITE_USE_MSW === 'true'` 時啟動，正式 build 預設停用。
4. 回滾：移除 `web/` 目錄即可，不影響既有 `src/skills/`。

## Open Questions

- 是否需要把登入後的 token 過期模擬（例如 30 分鐘自動登出）納入 MVP？— 暫不納入，留待下一輪。
- 儀表板圖表要呈現的維度（依狀態 / 依廠牌 / 依部門）— MVP 預設「依狀態」長條圖一張。
- 是否在 README 新增中文說明？— 建議於本 change 完成後另起 docs change 處理。
