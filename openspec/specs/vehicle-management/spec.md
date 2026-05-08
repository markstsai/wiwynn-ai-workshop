## Purpose

定義車輛資料的列表、搜尋、分頁與 CRUD 操作行為。所有已登入使用者皆可使用本能力，僅 admin 可指派員工。

## Requirements

### Requirement: 車輛列表呈現

`/vehicles` 頁面 SHALL 以表格列出所有車輛，欄位包含：車牌、廠牌、型號、出廠年、狀態、指派員工、建立時間、操作（編輯／刪除）。

#### Scenario: 已登入使用者開啟車輛列表

- **WHEN** 任一已登入角色（admin 或 user）瀏覽 `/vehicles`
- **THEN** 系統 SHALL 呼叫 `GET /api/vehicles`，並以 shadcn `<Table>` 渲染回傳清單；狀態欄位 SHALL 以 `<Badge>` 並依 `available`（綠）／`in-use`（藍）／`maintenance`（黃）著色

#### Scenario: 列表分頁

- **WHEN** 車輛筆數超過 10 筆
- **THEN** 列表 SHALL 顯示分頁控制（每頁 10 筆），且 `GET /api/vehicles?page=N&pageSize=10` 須由 MSW 處理

#### Scenario: 關鍵字搜尋

- **WHEN** 使用者於搜尋框輸入車牌片段並按下 Enter
- **THEN** 系統 SHALL 以 `GET /api/vehicles?q=<keyword>` 重新查詢，且結果僅包含車牌或廠牌包含該關鍵字的紀錄（不分大小寫）

### Requirement: 新增車輛

頁面 SHALL 提供「新增車輛」按鈕，點擊開啟對話框（Dialog）讓使用者填寫資料。

#### Scenario: 成功新增

- **WHEN** 使用者在新增對話框填妥所有必填欄位（車牌、廠牌、型號、出廠年、狀態）並按「儲存」
- **THEN** 系統 SHALL 呼叫 `POST /api/vehicles`，成功後關閉對話框、顯示 toast「新增成功」，並使列表自動刷新

#### Scenario: 必填欄位缺漏

- **WHEN** 使用者未填車牌即按「儲存」
- **THEN** 表單 SHALL 在車牌欄位顯示「車牌為必填」錯誤訊息，且不發出 API 請求

#### Scenario: 車牌格式錯誤

- **WHEN** 使用者輸入的車牌不符合 `^[A-Z0-9-]{2,10}$` 格式
- **THEN** 表單 SHALL 顯示「車牌格式不正確」訊息，且不發出 API 請求

#### Scenario: 車牌重複

- **WHEN** 使用者輸入已存在的車牌並送出
- **THEN** API 回傳 409 Conflict，表單 SHALL 在車牌欄位顯示「此車牌已存在」訊息

### Requirement: 編輯車輛

使用者 SHALL 能於列表每一列點擊「編輯」按鈕修改該車輛資料。

#### Scenario: 編輯並儲存

- **WHEN** 使用者在編輯對話框修改任一欄位並按「儲存」
- **THEN** 系統 SHALL 呼叫 `PUT /api/vehicles/:id`，成功後關閉對話框、顯示 toast「更新成功」，並刷新該列資料

#### Scenario: 取消編輯

- **WHEN** 使用者在編輯對話框點擊「取消」或關閉按鈕
- **THEN** 對話框 SHALL 關閉且不發出任何 API 請求

### Requirement: 刪除車輛

使用者 SHALL 能於列表每一列點擊「刪除」並經二次確認後移除該車輛。

#### Scenario: 刪除確認

- **WHEN** 使用者點擊某列的「刪除」按鈕
- **THEN** 系統 SHALL 開啟 ConfirmDialog 顯示「確定要刪除車輛 [車牌]？此動作無法復原」

#### Scenario: 確認刪除

- **WHEN** 使用者於 ConfirmDialog 點擊「確認刪除」
- **THEN** 系統 SHALL 呼叫 `DELETE /api/vehicles/:id`，成功後關閉對話框、顯示 toast「刪除成功」，並從列表中移除該列

### Requirement: 車輛 CUD 操作紀錄

系統 SHALL 在車輛新增、編輯、刪除成功時，於 MSW 內寫入一筆 activity log 紀錄；驗證失敗（例如車牌格式錯誤、車牌重複）SHALL NOT 寫入紀錄。

#### Scenario: 新增車輛成功寫入紀錄

- **WHEN** 已登入使用者於新增對話框送出合法資料，MSW 回應 201
- **THEN** MSW SHALL 在回應前於 activity log 追加一筆 `{ userId, userName, action: "vehicle.create", resourceType: "vehicle", resourceId: <新車輛 id>, detail: "新增車輛 <plateNo> <brand> <model>", createdAt: <now> }`

#### Scenario: 編輯車輛成功寫入紀錄

- **WHEN** 已登入使用者編輯車輛並送出，MSW 回應 200
- **THEN** MSW SHALL 追加一筆 `action: "vehicle.update"`，`detail` SHALL 摘要主要變更欄位，例：「車牌 <plateNo> 狀態 available → maintenance」；若多欄位變更則以「; 」分隔

#### Scenario: 刪除車輛成功寫入紀錄

- **WHEN** 已登入使用者確認刪除車輛，MSW 回應 204
- **THEN** MSW SHALL 追加一筆 `action: "vehicle.delete"`，`resourceId` 為被刪除的車輛 id，`detail` 為「刪除車輛 <plateNo>」

#### Scenario: 驗證失敗不寫入

- **WHEN** 使用者送出含重複車牌的請求，MSW 回應 409
- **THEN** activity log SHALL 不新增任何紀錄
