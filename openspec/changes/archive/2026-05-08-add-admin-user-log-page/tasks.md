## 1. Mock 層：資料模型與儲存

- [x] 1.1 在 `web/src/lib/types.ts` 加入 `ActivityLog` 與 `ActivityAction` 型別（依 design Decision 2）
- [x] 1.2 在 `web/src/mocks/db.ts` 新增 `activityLogs: ActivityLog[]` in-memory store
- [x] 1.3 在 `web/src/mocks/db.ts` 新增 `appendLog(partial)` helper，自動補 `id`、`createdAt`，由 token → 解析出 `userId` / `userName`
- [x] 1.4 在 `web/src/mocks/seed.ts` 產生至少 30 筆過去 7 天種子紀錄，分布於 admin / user 兩帳號與多種 action

## 2. Mock 層：既有 handler 加掛 log 寫入

- [x] 2.1 `POST /api/auth/login` 成功路徑追加 `appendLog({ action: "login" })`，失敗路徑不寫入
- [x] 2.2 新增 `POST /api/auth/logout` handler，寫入 `action: "logout"` 並回 204
- [x] 2.3 `POST /api/vehicles` 201 路徑追加 `vehicle.create`；409 / 400 不寫入
- [x] 2.4 `PUT /api/vehicles/:id` 200 路徑追加 `vehicle.update`，`detail` 摘要 before/after 主要欄位
- [x] 2.5 `DELETE /api/vehicles/:id` 204 路徑追加 `vehicle.delete`
- [x] 2.6 `POST /api/employees` 201 路徑追加 `employee.create`
- [x] 2.7 `PUT /api/employees/:id` 200 路徑追加 `employee.update`，`detail` 摘要 before/after
- [x] 2.8 `DELETE /api/employees/:id` 204 路徑追加 `employee.delete`

## 3. Mock 層：Activity Log 查詢端點

- [x] 3.1 新增 `GET /api/admin/user-logs` handler：admin token only，否則 403
- [x] 3.2 在 handler 內依 `page` / `pageSize` / `userId` / `action` / `from` / `to` query params 過濾與分頁
- [x] 3.3 回應前 `await delay(200~500ms)`，回傳 `{ data, total, page, pageSize }`，依 `createdAt` desc 排序
- [x] 3.4 在 `web/src/mocks/__tests__/handlers.test.ts` 新增 db 層測試（appendLog、種子數量）；handler 層整合測試因 msw 2.14 setupServer 行為差異暫不導入，改由 task 7.1 手動 e2e 覆蓋

## 4. 前端：登出端點串接

- [x] 4.1 `web/src/lib/auth.tsx` 的 logout 流程：清 `localStorage.auth` 之前先呼叫 `POST /api/auth/logout`（fire-and-forget，失敗不阻塞）

## 5. 前端：紀錄頁

- [x] 5.1 新增 `web/src/features/user-activity-log/api.ts`：`useUserLogs(params)` 包裝 `GET /api/admin/user-logs`，沿用 react-query
- [x] 5.2 新增 `web/src/features/user-activity-log/columns.tsx`：時間 / 帳號 / 姓名 / 動作（Badge 著色）/ 資源類型 / 資源 ID / 明細
- [x] 5.3 新增 `web/src/pages/UserActivityLogs.tsx`：含搜尋框、動作 select、from/to date picker、DataTable、分頁
- [x] 5.4 在 from 晚於 to 時顯示驗證錯誤訊息且不發 API
- [x] 5.5 加入空狀態文字「目前沒有符合條件的紀錄」

## 6. 前端：路由與選單

- [x] 6.1 `web/src/routes.tsx` 新增 `/admin/user-logs` route，包在 `<RequireAdmin>` 之內
- [x] 6.2 `web/src/components/layout/AppShell.tsx` 在 admin 群組新增「使用者紀錄」連結，僅 `role === "admin"` 顯示

## 7. 驗證

- [ ] 7.1 在瀏覽器以 admin 身份登入，逐一執行登入、車輛 CUD、員工 CUD、登出，回到 `/admin/user-logs` 確認對應 8 筆紀錄寫入
- [ ] 7.2 以 admin 測試三種篩選（帳號 / 動作 / 時間區間）與分頁
- [ ] 7.3 以 user 身份試走 `/admin/user-logs` 應導回 `/`，且側邊選單無連結
- [ ] 7.4 既有 vehicles / employees / dashboard 流程行為不變（手動回歸主要場景）
- [x] 7.5 `npm run build` 與 `npm test` 通過
