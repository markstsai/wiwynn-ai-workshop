## Purpose

定義使用者登入、登出、Session 持久化與路由權限保護的行為。系統以帳號／密碼驗證使用者，並依據角色（`admin` 或 `user`）控制可存取的頁面範圍。

## Requirements

### Requirement: 帳號密碼登入

系統 SHALL 提供登入頁讓使用者輸入帳號與密碼，並依據後端（MSW）回應的 `role` 區分為 `admin` 或 `user`。

#### Scenario: admin 帳號登入成功

- **WHEN** 使用者在登入頁輸入 `admin` / `admin123` 並送出
- **THEN** 系統呼叫 `POST /api/auth/login`，收到 `{ token, user: { role: "admin" } }`，將其存入 `localStorage.auth`，並導向 `/`（首頁儀表板）

#### Scenario: 一般使用者登入成功

- **WHEN** 使用者輸入 `user` / `user123` 並送出
- **THEN** 系統將 `role: "user"` 連同 token 存入 `localStorage.auth`，並導向 `/`

#### Scenario: 帳號或密碼錯誤

- **WHEN** 使用者輸入不存在的帳號或錯誤密碼並送出
- **THEN** 系統 SHALL 在表單下方顯示「帳號或密碼錯誤」訊息，且不更動 `localStorage`

### Requirement: 表單欄位驗證

登入表單 SHALL 在送出前以 zod + react-hook-form 驗證帳號與密碼皆為必填。

#### Scenario: 留空送出

- **WHEN** 使用者未填寫帳號或密碼即按「登入」
- **THEN** 對應欄位下方 SHALL 顯示「此欄位為必填」錯誤訊息，且不發出 API 請求

### Requirement: 路由保護 — 未登入

未登入使用者 SHALL 不得存取任何受保護路由（除 `/login` 外）。

#### Scenario: 未登入直接存取受保護頁

- **WHEN** `localStorage.auth` 為空且使用者瀏覽 `/`、`/vehicles` 或 `/employees`
- **THEN** 系統 SHALL 立即將其導向 `/login`，並在登入成功後返回原本要去的頁面

### Requirement: 路由保護 — 角色限制

僅 `role === "admin"` 的使用者 SHALL 能存取 `/employees` 路由。

#### Scenario: 一般使用者進入員工頁

- **WHEN** 已登入但 `role === "user"` 的使用者嘗試瀏覽 `/employees`
- **THEN** 系統 SHALL 立即將其導向 `/`，且側邊選單上不顯示「員工管理」連結

#### Scenario: 管理者進入員工頁

- **WHEN** 已登入且 `role === "admin"` 的使用者瀏覽 `/employees`
- **THEN** 系統 SHALL 正常渲染員工管理頁

### Requirement: 登出

系統 SHALL 在 AppShell 提供「登出」按鈕，點擊後清除登入狀態並回到登入頁。

#### Scenario: 點擊登出

- **WHEN** 已登入的使用者在右上角下拉選單點擊「登出」
- **THEN** 系統 SHALL 清除 `localStorage.auth`、清空 react-query 快取，並導向 `/login`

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
