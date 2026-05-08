## Purpose

定義以 MSW（Mock Service Worker）模擬後端 API 的啟動流程、端點契約、種子資料與延遲模擬。本能力使前端可在無真實後端的情況下完整跑通登入、儀表板、車輛與員工管理流程。

## Requirements

### Requirement: MSW 啟動流程

前端 SHALL 在 `import.meta.env.DEV === true` 或 `VITE_USE_MSW === "true"` 時於應用啟動前註冊 MSW Service Worker。

#### Scenario: 開發模式啟動

- **WHEN** 開發者執行 `npm run dev` 並開啟瀏覽器
- **THEN** 系統 SHALL 在 `main.tsx` 內 `await worker.start({ onUnhandledRequest: "bypass" })`，確認註冊完成後再呼叫 `ReactDOM.createRoot(...).render(...)`

#### Scenario: 正式 build

- **WHEN** 執行 `npm run build` 後啟動 `npm run preview`
- **THEN** 除非 `VITE_USE_MSW=true`，系統 SHALL 不註冊 worker，所有請求改打真實後端（MVP 階段不存在後端，會 fallback 顯示錯誤）

### Requirement: Auth API

MSW SHALL 攔截 `POST /api/auth/login` 並依種子帳號回應對應結果。

#### Scenario: 正確帳號密碼

- **WHEN** request body 為 `{ "username": "admin", "password": "admin123" }`
- **THEN** MSW SHALL 回應 200 與 `{ token: "mock-jwt-<uuid>", user: { id: "u-admin", name: "系統管理員", role: "admin" } }`

#### Scenario: 錯誤帳密

- **WHEN** request body 中帳號或密碼不符種子資料
- **THEN** MSW SHALL 回應 401 與 `{ error: "INVALID_CREDENTIALS", message: "帳號或密碼錯誤" }`

### Requirement: Vehicles API

MSW SHALL 提供完整的車輛 CRUD 端點 `/api/vehicles`。

#### Scenario: 列表查詢

- **WHEN** `GET /api/vehicles?page=1&pageSize=10&q=ABC`
- **THEN** MSW SHALL 從 in-memory DB 過濾 `plateNo` 或 `brand` 包含 `ABC` 的紀錄，並回應 `{ data: Vehicle[], total: number, page: 1, pageSize: 10 }`

#### Scenario: 建立車輛

- **WHEN** `POST /api/vehicles` 帶有合法 body
- **THEN** MSW SHALL 產生 `id`、`createdAt`、`updatedAt`，加入 in-memory DB 並回應 201 與 Vehicle 物件

#### Scenario: 車牌重複

- **WHEN** `POST /api/vehicles` 的 `plateNo` 已存在
- **THEN** MSW SHALL 回應 409 與 `{ error: "PLATE_NO_DUPLICATED" }`

#### Scenario: 更新車輛

- **WHEN** `PUT /api/vehicles/:id` 帶有合法 body
- **THEN** MSW SHALL 更新 in-memory DB 中對應紀錄並回應 200 與更新後的 Vehicle

#### Scenario: 刪除車輛

- **WHEN** `DELETE /api/vehicles/:id` 對應 id 存在
- **THEN** MSW SHALL 從 in-memory DB 移除該紀錄並回應 204

#### Scenario: 找不到車輛

- **WHEN** `GET / PUT / DELETE /api/vehicles/:id` 但 id 不存在
- **THEN** MSW SHALL 回應 404 與 `{ error: "VEHICLE_NOT_FOUND" }`

### Requirement: Employees API

MSW SHALL 提供員工 CRUD 端點 `/api/employees`，並依 `Authorization` header 限制僅 admin token 可存取。

#### Scenario: admin 操作

- **WHEN** request 帶有 admin token 的 `Authorization: Bearer mock-jwt-<admin-uuid>` 並呼叫任一員工 CRUD
- **THEN** MSW SHALL 正常處理請求

#### Scenario: 非 admin 呼叫

- **WHEN** request 帶有 user token 並呼叫 `GET /api/employees`
- **THEN** MSW SHALL 回應 403 與 `{ error: "FORBIDDEN" }`

#### Scenario: 員工編號重複

- **WHEN** `POST /api/employees` 的 `empNo` 已存在
- **THEN** MSW SHALL 回應 409 與 `{ error: "EMP_NO_DUPLICATED" }`

### Requirement: Dashboard Summary API

MSW SHALL 提供 `GET /api/dashboard/summary` 並依角色回傳不同欄位。

#### Scenario: admin 取得 summary

- **WHEN** request 帶有 admin token
- **THEN** MSW SHALL 回應 `{ totalVehicles, availableVehicles, maintenanceVehicles, totalEmployees, statusBreakdown: [{status, count}] }`

#### Scenario: user 取得 summary

- **WHEN** request 帶有 user token
- **THEN** MSW SHALL 回應 `{ totalVehicles, availableVehicles, maintenanceVehicles, statusBreakdown: [...] }`（不含 `totalEmployees`）

### Requirement: 種子資料

MSW SHALL 在 worker 啟動時載入預設種子資料：2 個帳號（1 admin、1 user）、至少 12 筆車輛、至少 8 筆員工。

#### Scenario: 應用啟動

- **WHEN** 應用首次啟動且尚未有任何資料
- **THEN** `mocks/db.ts` SHALL 將種子資料載入 in-memory store，使首頁儀表板能呈現非零數值

### Requirement: 延遲與錯誤模擬

MSW handlers SHALL 為每個端點模擬 200–500ms 隨機延遲，以呈現 loading 狀態。

#### Scenario: 任一 API 呼叫

- **WHEN** 前端發出任一受 MSW 攔截的請求
- **THEN** handler SHALL 在回應前 `await delay(200~500ms)`，使 react-query 的 `isPending` 狀態可被觀察

### Requirement: Activity Log API

MSW SHALL 提供 `GET /api/admin/user-logs` 端點供管理者查詢使用者操作紀錄，並僅接受 admin token；同時提供 `POST /api/auth/logout` 以承接登出事件。

#### Scenario: admin 查詢列表

- **WHEN** request 帶有 admin token 並呼叫 `GET /api/admin/user-logs?page=1&pageSize=20`
- **THEN** MSW SHALL 從 in-memory activity log 依 `createdAt` 由新到舊排序，回應 `{ data: ActivityLog[], total: number, page: 1, pageSize: 20 }`

#### Scenario: 依使用者名稱篩選

- **WHEN** request 為 `GET /api/admin/user-logs?userId=管理員`
- **THEN** MSW SHALL 過濾 `userName` 包含該字串（不分大小寫）的紀錄並回應

#### Scenario: 依動作篩選

- **WHEN** request 為 `GET /api/admin/user-logs?action=vehicle.delete`
- **THEN** MSW SHALL 僅回傳 `action === "vehicle.delete"` 的紀錄

#### Scenario: 依時間區間篩選

- **WHEN** request 為 `GET /api/admin/user-logs?from=2026-05-01T00:00:00.000Z&to=2026-05-08T23:59:59.999Z`
- **THEN** MSW SHALL 僅回傳 `createdAt` 落在該 ISO 區間內（含端點）的紀錄

#### Scenario: 非 admin 呼叫

- **WHEN** request 帶有 user token 並呼叫 `GET /api/admin/user-logs`
- **THEN** MSW SHALL 回應 403 與 `{ error: "FORBIDDEN" }`

#### Scenario: 登出端點寫入紀錄

- **WHEN** request 帶有合法 token 並呼叫 `POST /api/auth/logout`
- **THEN** MSW SHALL 在 in-memory activity log 追加一筆 logout 紀錄並回應 204

### Requirement: Activity Log 寫入副作用

MSW SHALL 在以下既有端點的成功回應路徑上，於 in-memory activity log 追加對應紀錄，且 SHALL NOT 變更原本的回應 body 與 status code：

- `POST /api/auth/login`（成功時 → action: `login`）
- `POST /api/auth/logout`（成功時 → action: `logout`）
- `POST /api/vehicles`（201 → `vehicle.create`）
- `PUT /api/vehicles/:id`（200 → `vehicle.update`）
- `DELETE /api/vehicles/:id`（204 → `vehicle.delete`）
- `POST /api/employees`（201 → `employee.create`）
- `PUT /api/employees/:id`（200 → `employee.update`）
- `DELETE /api/employees/:id`（204 → `employee.delete`）

#### Scenario: 既有端點回應契約不變

- **WHEN** 任何受影響端點被呼叫並進入成功路徑
- **THEN** 回應的 status code、headers 與 body 結構 SHALL 與既有 spec 完全一致；activity log 寫入僅為內部副作用

#### Scenario: 失敗路徑不寫入

- **WHEN** 受影響端點回應 4xx 或 5xx
- **THEN** activity log SHALL 不新增任何紀錄

### Requirement: Activity Log 種子資料

MSW SHALL 在 worker 啟動時於 in-memory activity log 載入至少 30 筆過去 7 天內的種子紀錄，分布於兩個種子帳號（admin 與 user）並涵蓋 login、logout、vehicle.* 與 employee.* 多種 action。

#### Scenario: 應用首次啟動

- **WHEN** 應用啟動且 activity log store 尚未有任何資料
- **THEN** `mocks/db.ts` SHALL 將種子紀錄載入 in-memory store，使 admin 進入 `/admin/user-logs` 即能看到非空列表並可測試各篩選條件

### Requirement: Activity Log 端點延遲

`GET /api/admin/user-logs` SHALL 與其他 handler 一致，回應前 `await delay(200~500ms)`。

#### Scenario: 列表查詢

- **WHEN** admin 呼叫 `GET /api/admin/user-logs`
- **THEN** handler SHALL 在回應前延遲 200–500ms 隨機時間
