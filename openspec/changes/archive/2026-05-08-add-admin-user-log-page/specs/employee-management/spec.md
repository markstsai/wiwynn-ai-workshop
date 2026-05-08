## ADDED Requirements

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
