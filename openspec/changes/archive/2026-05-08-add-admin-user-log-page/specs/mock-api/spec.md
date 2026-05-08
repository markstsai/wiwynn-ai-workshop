## ADDED Requirements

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
