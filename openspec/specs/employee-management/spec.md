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
