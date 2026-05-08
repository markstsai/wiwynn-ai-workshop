## Purpose

定義首頁儀表板的關鍵指標卡片、車輛狀態圖表與依角色差異化呈現的行為。儀表板用於讓使用者一眼掌握車隊狀態。

## Requirements

### Requirement: 關鍵指標卡片

首頁儀表板 SHALL 在頁面上方以 4 張卡片呈現以下關鍵指標：車輛總數、可用車輛數、保養中車輛數、員工總數。

#### Scenario: 已登入使用者進入儀表板

- **WHEN** 已登入使用者瀏覽 `/`
- **THEN** 系統 SHALL 呼叫 `GET /api/dashboard/summary` 取得 `{ totalVehicles, availableVehicles, maintenanceVehicles, totalEmployees }`，並以 4 張卡片顯示，每個數字以 Magic UI 的 `NumberTicker` 元件做動畫遞增呈現

#### Scenario: 資料載入中

- **WHEN** `GET /api/dashboard/summary` 仍在進行中
- **THEN** 4 張卡片 SHALL 各自顯示骨架（Skeleton）佔位

#### Scenario: 資料載入失敗

- **WHEN** API 回應 5xx 或網路錯誤
- **THEN** 卡片區域 SHALL 顯示「載入失敗，請稍後再試」訊息與一個重試按鈕

### Requirement: 車輛狀態圖表

儀表板下方 SHALL 顯示一張車輛狀態分佈圖（長條圖），分類為 `available`、`in-use`、`maintenance` 三種狀態的數量。

#### Scenario: 圖表正常呈現

- **WHEN** 已登入使用者進入儀表板且 `GET /api/dashboard/summary` 回應成功
- **THEN** 系統 SHALL 以 recharts 渲染一張長條圖，X 軸為三種狀態、Y 軸為數量，並使用 shadcn `<ChartContainer>` 包裝

#### Scenario: 一般使用者進入儀表板

- **WHEN** `role === "user"` 的使用者瀏覽 `/`
- **THEN** 卡片中 SHALL 不顯示「員工總數」這張，僅顯示車輛相關 3 張卡片（透過後端 summary 視角色回傳不同欄位）

### Requirement: 響應式版面

儀表板 SHALL 在桌面（≥1024px）顯示 4 卡片同列、行動裝置（<768px）改為單欄堆疊。

#### Scenario: 桌面瀏覽

- **WHEN** 視窗寬度 ≥1024px
- **THEN** 4 張指標卡 SHALL 以 `grid-cols-4` 平均排列

#### Scenario: 手機瀏覽

- **WHEN** 視窗寬度 <768px
- **THEN** 4 張指標卡 SHALL 改為單欄垂直排列
