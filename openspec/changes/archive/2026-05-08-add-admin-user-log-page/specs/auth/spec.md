## ADDED Requirements

### Requirement: 登入／登出操作紀錄

系統 SHALL 在登入成功與登出時，於 MSW 內寫入一筆 activity log 紀錄；登入失敗（例如帳號密碼錯誤）SHALL NOT 寫入紀錄。

#### Scenario: 登入成功寫入紀錄

- **WHEN** 使用者輸入正確帳密並送出，MSW 回應 200
- **THEN** MSW SHALL 在回應前於 in-memory activity log 追加一筆 `{ userId, userName, action: "login", resourceType: "auth", resourceId: null, detail: "<userName> 登入系統", createdAt: <now> }`

#### Scenario: 登入失敗不寫入

- **WHEN** 使用者輸入錯誤帳密，MSW 回應 401
- **THEN** activity log SHALL 不新增任何紀錄

#### Scenario: 登出寫入紀錄

- **WHEN** 已登入使用者點擊「登出」
- **THEN** 前端 SHALL 在清除 `localStorage.auth` 之前呼叫 `POST /api/auth/logout`，MSW 收到後 SHALL 追加一筆 `{ userId, userName, action: "logout", resourceType: "auth", resourceId: null, detail: "<userName> 登出系統", createdAt: <now> }`，回應 204
