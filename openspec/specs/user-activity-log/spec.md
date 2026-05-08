## Purpose

定義使用者操作紀錄（activity log）的資料模型、查詢頁面與管理者存取規則。本能力以 append-only 的稽核軌跡形式紀錄登入登出與資料異動操作，供管理者回溯「誰、何時、對哪個資源、做了什麼」。

## Requirements

### Requirement: 紀錄頁僅 admin 可見

`/admin/user-logs` 路由 SHALL 受 `<RequireAdmin>` 守衛，僅 `role === "admin"` 的使用者可存取，且側邊選單上的「使用者紀錄」連結僅對 admin 顯示。

#### Scenario: 一般使用者試圖進入

- **WHEN** `role === "user"` 的使用者於網址列輸入 `/admin/user-logs`
- **THEN** 系統 SHALL 立即導向 `/`，且側邊選單上不顯示「使用者紀錄」連結

#### Scenario: 管理者進入

- **WHEN** `role === "admin"` 的使用者點擊側邊選單「使用者紀錄」
- **THEN** 系統 SHALL 渲染使用者紀錄頁，預設呼叫 `GET /api/admin/user-logs?page=1&pageSize=20`

### Requirement: 紀錄列表呈現

紀錄頁 SHALL 以表格列出操作紀錄，欄位包含：時間、使用者帳號、使用者姓名、動作、資源類型、資源 ID、明細。資料 SHALL 依 `createdAt` 由新到舊排序。

#### Scenario: admin 開啟紀錄頁

- **WHEN** admin 瀏覽 `/admin/user-logs`
- **THEN** 系統 SHALL 呼叫 `GET /api/admin/user-logs?page=1&pageSize=20`，並以 shadcn `<Table>` 渲染回傳清單；動作欄位 SHALL 以 `<Badge>` 區分顏色：登入登出（藍）、create（綠）、update（黃）、delete（紅）

#### Scenario: 列表分頁

- **WHEN** 紀錄筆數超過 20 筆
- **THEN** 列表 SHALL 顯示分頁控制（每頁 20 筆），且翻頁時呼叫 `GET /api/admin/user-logs?page=N&pageSize=20`，並保留當前篩選條件

#### Scenario: 無資料

- **WHEN** 篩選後查詢結果為空
- **THEN** 表格 SHALL 顯示「目前沒有符合條件的紀錄」空狀態

### Requirement: 依使用者帳號篩選

頁面 SHALL 提供文字搜尋框，輸入字串後以 `userName` 包含該字串（不分大小寫）篩選。

#### Scenario: 輸入使用者名稱

- **WHEN** admin 於搜尋框輸入「管理員」並按下 Enter
- **THEN** 系統 SHALL 呼叫 `GET /api/admin/user-logs?page=1&pageSize=20&userId=管理員`，列表 SHALL 僅顯示 userName 包含該字串的紀錄

### Requirement: 依動作類型篩選

頁面 SHALL 提供動作下拉選單，選項包含：全部、login、logout、vehicle.create、vehicle.update、vehicle.delete、employee.create、employee.update、employee.delete。

#### Scenario: 選擇單一動作

- **WHEN** admin 於下拉選單選擇「vehicle.delete」
- **THEN** 系統 SHALL 呼叫 `GET /api/admin/user-logs?page=1&pageSize=20&action=vehicle.delete`，列表 SHALL 僅顯示該動作的紀錄

#### Scenario: 選擇全部

- **WHEN** admin 將下拉選單切回「全部」
- **THEN** 請求 SHALL 不帶 `action` 參數，列表回到全部紀錄

### Requirement: 依時間區間篩選

頁面 SHALL 提供「起始日期」與「結束日期」兩個 date picker，以 `createdAt` 在區間內過濾紀錄。

#### Scenario: 設定時間區間

- **WHEN** admin 設定起始 `2026-05-01`、結束 `2026-05-08`
- **THEN** 系統 SHALL 呼叫 `GET /api/admin/user-logs?...&from=2026-05-01T00:00:00.000Z&to=2026-05-08T23:59:59.999Z`，列表 SHALL 僅顯示該區間紀錄

#### Scenario: 起始日期晚於結束日期

- **WHEN** admin 設定的起始日期晚於結束日期
- **THEN** 頁面 SHALL 在 date picker 下方顯示「起始日期不可晚於結束日期」錯誤訊息，且不發出 API 請求

### Requirement: 紀錄為唯讀

紀錄頁 SHALL 不提供任何「編輯」或「刪除」操作；列表每一列亦不得有對應按鈕。

#### Scenario: 嘗試於 UI 修改紀錄

- **WHEN** admin 在紀錄頁瀏覽任一列
- **THEN** 操作欄 SHALL 不存在，列上不顯示任何按鈕，符合稽核紀錄 append-only 原則
