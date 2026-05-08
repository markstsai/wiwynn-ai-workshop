## Purpose

定義員工資料的列表、搜尋、分頁與 CRUD 操作行為。本能力僅限 `role === "admin"` 的使用者使用，且禁止管理員降級或刪除自己。

## Requirements

### Requirement: 員工頁僅 admin 可見

`/employees` 路由 SHALL 受 `<RequireAdmin>` 守衛，僅 `role === "admin"` 的使用者可存取。

#### Scenario: 一般使用者試圖進入

- **WHEN** `role === "user"` 的使用者於網址列輸入 `/employees`
- **THEN** 系統 SHALL 立即導向 `/`，且側邊選單上不顯示「員工管理」連結

#### Scenario: 管理者進入

- **WHEN** `role === "admin"` 的使用者點擊側邊選單「員工管理」
- **THEN** 系統 SHALL 渲染員工管理頁

### Requirement: 員工列表呈現

員工管理頁 SHALL 以表格列出所有員工，欄位包含：員工編號、姓名、Email、部門、角色、建立時間、操作（編輯／刪除）。

#### Scenario: admin 開啟員工列表

- **WHEN** admin 瀏覽 `/employees`
- **THEN** 系統 SHALL 呼叫 `GET /api/employees`，並以表格列出回傳結果；角色欄位 SHALL 以 `<Badge>` 區分 `admin`（紫）與 `user`（灰）

#### Scenario: 關鍵字搜尋

- **WHEN** admin 於搜尋框輸入姓名或員工編號片段
- **THEN** 系統 SHALL 以 `GET /api/employees?q=<keyword>` 重新查詢

### Requirement: 新增員工

admin SHALL 能透過「新增員工」按鈕開啟對話框新增員工。

#### Scenario: 成功新增

- **WHEN** admin 於新增對話框填妥員工編號、姓名、Email、部門、角色並按「儲存」
- **THEN** 系統 SHALL 呼叫 `POST /api/employees`，成功後關閉對話框、顯示 toast「新增成功」，並刷新列表

#### Scenario: Email 格式錯誤

- **WHEN** admin 輸入不符合 email 格式的字串
- **THEN** 表單 SHALL 在 Email 欄位顯示「Email 格式不正確」訊息，且不發出 API 請求

#### Scenario: 員工編號重複

- **WHEN** admin 輸入已存在的員工編號
- **THEN** API 回傳 409 Conflict，表單 SHALL 顯示「此員工編號已存在」訊息

### Requirement: 編輯員工

admin SHALL 能於列表每一列點擊「編輯」修改該員工資料。

#### Scenario: 編輯並儲存

- **WHEN** admin 修改部門或角色並按「儲存」
- **THEN** 系統 SHALL 呼叫 `PUT /api/employees/:id`，成功後關閉對話框、顯示 toast「更新成功」，並刷新該列

#### Scenario: 不可降級自己

- **WHEN** admin 嘗試將自己（與當前登入使用者同 id）的角色改為 `user`
- **THEN** 表單 SHALL 顯示「無法降級自己的權限」錯誤訊息，且不發出 API 請求

### Requirement: 刪除員工

admin SHALL 能於列表每一列點擊「刪除」並經二次確認後移除員工。

#### Scenario: 確認刪除

- **WHEN** admin 於 ConfirmDialog 點擊「確認刪除」
- **THEN** 系統 SHALL 呼叫 `DELETE /api/employees/:id`，成功後從列表移除並顯示 toast「刪除成功」

#### Scenario: 不可刪除自己

- **WHEN** admin 點擊自己這列的「刪除」按鈕
- **THEN** ConfirmDialog 上的「確認刪除」按鈕 SHALL 顯示為停用狀態，並標註「無法刪除自己」

### Requirement: 員工 CUD 操作紀錄

系統 SHALL 在員工新增、編輯、刪除成功時，於 MSW 內寫入一筆 activity log 紀錄；驗證失敗（例如 email 格式錯誤、員工編號重複）或自我降級／自我刪除被擋下的情境 SHALL NOT 寫入紀錄。

#### Scenario: 新增員工成功寫入紀錄

- **WHEN** admin 於新增對話框送出合法資料，MSW 回應 201
- **THEN** MSW SHALL 在回應前於 activity log 追加一筆 `{ userId, userName, action: "employee.create", resourceType: "employee", resourceId: <新員工 id>, detail: "新增員工 <empNo> <name>", createdAt: <now> }`

#### Scenario: 編輯員工成功寫入紀錄

- **WHEN** admin 編輯員工並送出，MSW 回應 200
- **THEN** MSW SHALL 追加一筆 `action: "employee.update"`，`detail` SHALL 摘要主要變更欄位，例：「員工 <empNo> 部門 工程部 → 業務部」；若多欄位變更則以「; 」分隔

#### Scenario: 刪除員工成功寫入紀錄

- **WHEN** admin 確認刪除員工，MSW 回應 204
- **THEN** MSW SHALL 追加一筆 `action: "employee.delete"`，`resourceId` 為被刪除的員工 id，`detail` 為「刪除員工 <empNo> <name>」

#### Scenario: 驗證失敗不寫入

- **WHEN** admin 送出含重複 empNo 的請求，MSW 回應 409
- **THEN** activity log SHALL 不新增任何紀錄
