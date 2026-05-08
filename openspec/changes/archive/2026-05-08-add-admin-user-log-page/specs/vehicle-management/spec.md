## ADDED Requirements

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
