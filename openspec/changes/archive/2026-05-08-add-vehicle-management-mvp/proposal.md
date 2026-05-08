## Why

公司目前缺乏一套集中式的車輛與員工管理工具，車輛調度與駕駛人資料散落在試算表中，難以即時掌握車隊狀態，也無法依角色（管理者 vs. 一般使用者）區隔資料維護權限。我們需要先以 MVP（最小可行性方案）方式建立一套前端骨架，搭配 Mock API 驗證流程與 UI/UX，再逐步串接真實後端。

## What Changes

- 新增 React + Vite 前端專案骨架，採用 shadcn/ui（含 Magic UI 動效元件）作為設計系統
- 新增登入頁：以帳號／密碼進行身分驗證，回應中包含角色（`admin` / `user`）並以 JWT-like token 儲存於前端
- 新增首頁儀表板：上方顯示關鍵數據卡片（車輛總數、可用車數、保養中車數、員工總數），下方顯示車輛狀態分佈圖表
- 新增車輛管理頁：列表、新增、編輯、刪除（admin 與 user 皆可使用）
- 新增員工管理頁：列表、新增、編輯、刪除（**僅 admin 可見與操作**，user 進入時導回首頁）
- 整合 MSW（Mock Service Worker）模擬 `/api/auth`、`/api/vehicles`、`/api/employees`、`/api/dashboard/summary` 等端點，並在前端載入時啟動
- 新增基本的路由保護：未登入導回登入頁，非 admin 角色不得進入 `/employees`

## Capabilities

### New Capabilities
- `auth`: 登入流程、Session/Token 保存、角色判斷與路由保護
- `dashboard`: 首頁關鍵指標卡片與車輛狀態圖表呈現
- `vehicle-management`: 車輛資料的列表、新增、編輯、刪除
- `employee-management`: 員工資料的列表、新增、編輯、刪除（僅 admin）
- `mock-api`: 以 MSW 提供假資料 API、種子資料與 handler 設定

### Modified Capabilities
<!-- 無，這是全新建立的前端應用 -->

## Impact

- **新增程式碼**：`src/web/`（或新建 `web/` 子專案）下完整的 React 應用、頁面、元件、MSW handlers、Mock 資料、路由設定
- **依賴變更**：新增 `react`、`react-dom`、`react-router-dom`、`vite`、`tailwindcss`、`shadcn/ui` 元件、`recharts`（圖表）、`msw`、`zod`（表單驗證）、`react-hook-form`、`@tanstack/react-query`（資料快取）等前端套件
- **建置流程**：在 `package.json` 新增 `dev`、`build`、`preview` 腳本（或於子專案 `web/` 內提供），ESLint 設定需擴充以支援 React/JSX
- **Mock 模式**：開發環境下前端啟動時自動註冊 MSW Service Worker；正式環境此檔需從 build 中排除
- **無後端變更**：本 MVP 不涉及伺服器端實作，所有 API 皆由 MSW 模擬
- **不影響既有 skill 程式**：現有 `src/skills/` 內容保留不動
