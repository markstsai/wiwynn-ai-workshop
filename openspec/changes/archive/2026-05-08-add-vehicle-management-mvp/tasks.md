## 1. 專案初始化

- [x] 1.1 在 repo 根目錄新建 `web/` 子資料夾，於其中執行 `npm create vite@latest . -- --template react-ts`
- [x] 1.2 在 `web/package.json` 設定 `name: "vehicle-mvp-web"`，並新增 scripts：`dev`、`build`、`preview`
- [x] 1.3 在 root `package.json` 新增 `dev:web`、`build:web` 代理腳本（`cd web && npm run dev` 等）
- [x] 1.4 安裝核心依賴：`react-router-dom`、`@tanstack/react-query`、`zod`、`react-hook-form`、`@hookform/resolvers`、`clsx`、`tailwind-merge`、`lucide-react`
- [x] 1.5 安裝開發依賴：`tailwindcss`、`postcss`、`autoprefixer`、`@types/node`、`msw`
- [x] 1.6 設定 Tailwind（`tailwind.config.ts`、`postcss.config.js`、`src/styles/index.css` with `@tailwind` 指令）
- [x] 1.7 在 `web/.eslintrc.cjs` 或新增 `eslint.config.js` 擴充既有規則以支援 React/JSX/TS

## 2. UI 設計系統 — shadcn 與 Magic UI

- [x] 2.1 執行 `npx shadcn@latest init`，選擇 `default` 風格、`slate` 色彩、`tsx`、`tailwind.config.ts`
- [x] 2.2 加入 shadcn 元件：`button`、`input`、`label`、`form`、`card`、`table`、`badge`、`dialog`、`dropdown-menu`、`avatar`、`select`、`skeleton`、`sonner`（toast）
- [x] 2.3 加入 shadcn chart：`npx shadcn@latest add chart`
- [x] 2.4 安裝 recharts（隨 chart 元件）
- [x] 2.5 加入 Magic UI 元件：`npx shadcn@latest add "https://magicui.design/r/number-ticker.json"`、`animated-list.json`、`shimmer-button.json`（依需要）
- [x] 2.6 在 `App.tsx` 中放入 `<Toaster />`（sonner）

## 3. 路由與認證骨架

- [x] 3.1 建立 `src/lib/auth.tsx`：`AuthProvider`、`useAuth`、`login(username, password)`、`logout()`，將狀態同步到 `localStorage.auth`
- [x] 3.2 建立 `src/lib/api-client.ts`：包裝 `fetch`，自動帶上 `Authorization: Bearer <token>` 與 base URL，將非 2xx 轉成 `throw ApiError`
- [x] 3.3 建立 `src/lib/query-client.ts`：產生 `QueryClient` 實例（預設 `retry: 1`、`staleTime: 30s`）
- [x] 3.4 建立 `src/components/RequireAuth.tsx`、`src/components/RequireAdmin.tsx` 兩個守衛元件
- [x] 3.5 建立 `src/routes.tsx` 定義路由表：`/login`、`/`、`/vehicles`、`/employees`，並包覆對應守衛
- [x] 3.6 在 `main.tsx` 包入 `<QueryClientProvider>` 與 `<AuthProvider>`，並在 mount 前 `await startMockServiceWorker()`

## 4. MSW Mock API

- [x] 4.1 執行 `npx msw init public/ --save` 產生 `mockServiceWorker.js`
- [x] 4.2 建立 `src/mocks/db.ts`：定義 in-memory store（`users`、`vehicles`、`employees`），含 CRUD helpers
- [x] 4.3 建立 `src/mocks/seed.ts`：填入 2 個 user、12 筆 vehicle、8 筆 employee
- [x] 4.4 建立 `src/mocks/handlers.ts`：實作 `POST /api/auth/login`，含正確／錯誤帳密分支
- [x] 4.5 在 handlers 內實作 `GET/POST/PUT/DELETE /api/vehicles`，含 `q`、`page`、`pageSize` 過濾與 409 重複錯誤
- [x] 4.6 在 handlers 內實作 `GET/POST/PUT/DELETE /api/employees`，含 admin token 驗證（403 forbidden）
- [x] 4.7 在 handlers 內實作 `GET /api/dashboard/summary`，依 token 對應角色回傳不同欄位
- [x] 4.8 為所有 handlers 加上 `await delay(200~500ms)` 模擬延遲
- [x] 4.9 建立 `src/mocks/browser.ts` 匯出 `setupWorker(...handlers)`，並建立 `startMockServiceWorker()` async 函式

## 5. 共用元件

- [x] 5.1 建立 `src/components/layout/AppShell.tsx`：含側邊選單（Sidebar）、頂部列（Topbar）、`<Outlet />`
- [x] 5.2 在 Topbar 放置使用者下拉選單（顯示姓名、角色 Badge、登出按鈕）
- [x] 5.3 在 Sidebar 依 `role` 動態顯示「儀表板」、「車輛管理」、「員工管理（僅 admin）」連結
- [x] 5.4 建立 `src/components/DataTable.tsx`：通用表格元件，接收 `columns`、`data`、`pagination`、`onSearch` props
- [x] 5.5 建立 `src/components/ConfirmDialog.tsx`：通用二次確認對話框

## 6. 登入頁

- [x] 6.1 建立 `src/pages/Login.tsx`：以 `<Card>` + `<Form>` 排版，含品牌標題與「demo 帳號」提示文字
- [x] 6.2 用 zod 定義 `loginSchema`（username/password 必填）
- [x] 6.3 串接 `useAuth().login()`，成功導向 `from`（原本想去的頁，預設 `/`）
- [x] 6.4 失敗時於表單下方顯示錯誤 toast 與行內錯誤訊息

## 7. 首頁儀表板

- [x] 7.1 建立 `src/features/dashboard/api.ts`：`useDashboardSummary()` query hook
- [x] 7.2 建立 `src/pages/Dashboard.tsx`：上方 4 張（user 為 3 張）`<Card>` 指標卡，數字以 Magic UI `<NumberTicker>` 呈現
- [x] 7.3 載入中以 `<Skeleton>` 占位；錯誤狀態顯示「載入失敗」與重試按鈕
- [x] 7.4 下方加入 recharts 長條圖：以 shadcn `<ChartContainer>` 包裝，X 軸 `available/in-use/maintenance`、Y 軸數量

## 8. 車輛管理頁

- [x] 8.1 建立 `src/features/vehicles/api.ts`：`useVehicles(params)`、`useCreateVehicle()`、`useUpdateVehicle()`、`useDeleteVehicle()`
- [x] 8.2 建立 `src/pages/Vehicles.tsx`：頂部搜尋框 + 「新增車輛」按鈕，下方使用 `DataTable`
- [x] 8.3 狀態欄使用 `<Badge>` 並依狀態著色
- [x] 8.4 建立 `src/pages/VehicleForm.tsx`（Dialog 模式）：含車牌（regex）、廠牌、型號、出廠年（number）、狀態（select）、指派員工（select 來自 employees API，user 角色可不顯示）
- [x] 8.5 zod 定義 `vehicleSchema`，react-hook-form 整合錯誤訊息
- [x] 8.6 處理 409 衝突：在車牌欄位顯示「此車牌已存在」
- [x] 8.7 串接刪除流程：點刪除 → ConfirmDialog → `useDeleteVehicle()`
- [x] 8.8 mutation 成功後 `queryClient.invalidateQueries(['vehicles'])` 並 toast 通知

## 9. 員工管理頁

- [x] 9.1 建立 `src/features/employees/api.ts`：類似 vehicles 的四個 hooks
- [x] 9.2 建立 `src/pages/Employees.tsx`：在 `<RequireAdmin>` 內，含搜尋框與「新增員工」按鈕
- [x] 9.3 角色欄使用 `<Badge>`，admin 紫色、user 灰色
- [x] 9.4 建立 `src/pages/EmployeeForm.tsx`：含員工編號、姓名、Email（zod email）、部門、角色（select）
- [x] 9.5 編輯時若 `id === currentUser.id` 且嘗試降級角色，前端提前阻擋並顯示錯誤訊息
- [x] 9.6 刪除時若 `id === currentUser.id`，ConfirmDialog 的「確認刪除」按鈕停用並顯示「無法刪除自己」
- [x] 9.7 處理 409 衝突：員工編號重複時於對應欄位顯示錯誤

## 10. 收尾與文件

- [x] 10.1 在 `web/README.md` 撰寫啟動說明、demo 帳號、目錄結構、MSW 切換方式
- [x] 10.2 在 root `README.md` 增補一段指引使用者進入 `web/` 跑前端
- [x] 10.3 執行 `npm run build` 確認可正常產出 `web/dist/`
- [x] 10.4 手動驗收 happy path：admin 登入 → 看儀表板 → CRUD 車輛 → CRUD 員工 → 登出 → user 登入 → 員工頁不可見
- [x] 10.5 為 `lib/auth.tsx` 與 `mocks/handlers.ts` 撰寫至少 1 個關鍵單元測試（vitest 或沿用現有 jest）
- [x] 10.6 確認 ESLint 與 root 的 husky pre-commit 相容；必要時調整 `.husky/pre-commit` 加入 `web/` 的 lint
- [x] 10.7 執行 `openspec verify add-vehicle-management-mvp` 確認 spec 與實作一致後即可進入 archive
