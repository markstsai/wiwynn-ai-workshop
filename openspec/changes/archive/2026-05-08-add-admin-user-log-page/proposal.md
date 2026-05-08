## Why

目前系統已具備登入、車輛、員工管理功能，但管理者無法回溯任何使用者實際操作軌跡——當員工資料被異常修改或車輛被刪除時，無從得知「是誰、何時做的」。新增使用者操作紀錄頁能提供基本稽核能力，並作為日後接真實後端時審計欄位的前端契約。

## What Changes

- 新增 `/admin/user-logs` 路由與頁面，僅 `role === "admin"` 可存取
- 新增使用者活動紀錄（activity log）資料模型：`{ id, userId, userName, action, resourceType, resourceId, detail, createdAt }`
- 列表呈現所有操作紀錄，支援：分頁、依使用者帳號篩選、依動作類型（login/logout/create/update/delete）篩選、依時間區間篩選
- AppShell 側邊選單在 admin 角色下顯示「使用者紀錄」連結
- MSW 在攔截 `auth` 登入／登出、`vehicles` 與 `employees` 的 CRUD 端點時，同步寫入 in-memory activity log
- MSW 新增 `GET /api/admin/user-logs` 端點供管理者查詢，並僅接受 admin token

## Capabilities

### New Capabilities

- `user-activity-log`: 使用者操作紀錄的資料模型、查詢頁面（含篩選與分頁）、admin 路由保護，以及紀錄欄位定義

### Modified Capabilities

- `auth`: 登入成功與登出時，行為上 SHALL 額外觸發一筆 activity log 紀錄（透過 MSW 攔截寫入），這是 spec 層級的可觀察行為新增
- `employee-management`: 新增、編輯、刪除員工時，SHALL 額外觸發一筆 activity log
- `vehicle-management`: 新增、編輯、刪除車輛時，SHALL 額外觸發一筆 activity log
- `mock-api`: 新增 `GET /api/admin/user-logs` 端點契約、in-memory activity log store 與種子資料，並調整既有 auth/vehicles/employees handler 在成功路徑寫入紀錄

## Impact

- 受影響程式：`web/src/app/router.tsx`（新增路由）、`web/src/components/app-shell/*`（側邊選單）、`web/src/mocks/handlers/*`（auth/vehicles/employees 既有 handler 加掛 log 寫入；新增 user-logs handler）、`web/src/mocks/db.ts`（新增 activity log store 與種子）、新增 `web/src/features/user-activity-log/*`（頁面、API client、columns）
- 受影響 API：新增 `GET /api/admin/user-logs?page=&pageSize=&userId=&action=&from=&to=`；既有 `POST /api/auth/login`、`vehicles` 與 `employees` 的 CUD 端點在成功路徑追加副作用（不改回應）
- 依賴：沿用現有 react-query、shadcn/ui DataTable、zod、date-fns；不引入新套件
- 不影響：正式 build 在無真實後端時，行為與目前一致（僅 MSW 模式下有實際資料）
