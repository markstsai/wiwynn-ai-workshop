## Context

本專案目前以 MSW 模擬完整後端，前端透過 react-query 與 shadcn/ui 建構登入、儀表板、車輛、員工管理。所有寫入操作（auth login、vehicles/employees CUD）目前只更動 in-memory DB，沒有任何稽核軌跡。

新增的「使用者紀錄頁」須在不引入新後端、不變更現有 API 回應契約的前提下，於 MSW 層補上稽核紀錄寫入點，並提供管理者查詢介面。日後若接真實後端，這些 schema 與端點將直接對應後端的 audit log 服務。

## Goals / Non-Goals

**Goals:**
- 在 MSW 層集中、可重用地寫入操作紀錄，避免散落於各 handler
- 提供 admin 查詢頁，支援使用者、動作、時間區間篩選與分頁
- 紀錄欄位足以重建「誰、何時、對哪個資源、做了什麼」的稽核問題
- 不變更現有 API 回應契約；既有 spec scenarios 全部維持有效
- 紀錄寫入為「成功路徑副作用」——失敗的請求不寫入紀錄

**Non-Goals:**
- 不實作真實後端、不持久化（重新整理頁面後紀錄歸零，沿用既有 MSW in-memory 模式）
- 不實作匯出（CSV/PDF）功能；MVP 僅支援畫面查詢
- 不記錄 IP、User-Agent、request body diff（mock 環境取得有限，留待真實後端）
- 不提供「刪除／編輯紀錄」功能（稽核紀錄本應 append-only）
- 不建立通用 audit middleware 抽象——目前只有 4 個 handler 群需要，三個相似實例好過早抽象

## Decisions

### Decision 1: 紀錄寫入位置——MSW handler 內，成功回應前

**選擇**：在每個受影響 handler 的成功路徑（return response 之前）直接呼叫 `db.activityLogs.add(...)`。

**理由**：
- MSW 是目前唯一的「後端」，handler 即是業務邏輯邊界，副作用集中在這層最自然
- 失敗路徑（驗證錯誤、409、403）不寫入，符合「實際發生才記錄」的稽核語意
- 避免在 react-query mutation 的 `onSuccess` 寫入——那會讓「實際資料變更」與「紀錄寫入」分離，且使用者繞過 UI 直接打 API 時就漏記

**替代方案**：
- 共用 audit middleware 包裝所有 handler：過早抽象，目前只有 ~6 個寫入點
- 前端 `onSuccess` 寫入：違反 single source of truth，繞過 UI 即漏記

### Decision 2: 資料模型

```ts
type ActivityLog = {
  id: string;            // ulid 或 uuid
  userId: string;        // u-admin / u-user-001 ...
  userName: string;      // 冗餘儲存，避免使用者改名後查詢不到
  action: 'login' | 'logout'
        | 'vehicle.create' | 'vehicle.update' | 'vehicle.delete'
        | 'employee.create' | 'employee.update' | 'employee.delete';
  resourceType: 'auth' | 'vehicle' | 'employee';
  resourceId: string | null;  // login/logout 時為 null
  detail: string;        // 人類可讀摘要，例：「車牌 ABC-123 狀態 available → maintenance」
  createdAt: string;     // ISO 8601
};
```

**理由**：
- `action` 採 `<resource>.<verb>` 字串列舉而非分欄，前端篩選只需單一 select
- `userName` 冗餘儲存：稽核紀錄是事件當下的事實快照，後續使用者改名不應改寫歷史
- `detail` 用一行字串存人類可讀摘要而非結構化 diff：MVP 階段顯示用足夠，避免在前端做複雜 diff 渲染

**替代方案**：
- 結構化 `before`/`after` JSON：稽核需求未到那麼細，且需要更複雜的渲染元件
- `action` 分成 `resource` + `verb` 兩欄：篩選 UI 變兩個 select，稽核問題通常合在一起問

### Decision 3: 查詢端點與分頁

**選擇**：`GET /api/admin/user-logs?page=1&pageSize=20&userId=&action=&from=&to=`

- 預設 `pageSize=20`（紀錄頁多以時間軸瀏覽，比 10 筆舒適）
- `from` / `to` 為 ISO 字串，由 MSW 在記憶體中過濾
- 回應格式對齊既有 vehicles 列表：`{ data, total, page, pageSize }`

**理由**：沿用既有列表慣例（DataTable + react-query），降低 UI 模板差異。

### Decision 4: 篩選欄位 UI

- 使用者帳號：純文字 input（搜尋 `userName` 包含字串），不做 dropdown——admin 可能查已刪除使用者
- 動作：shadcn `<Select>`，選項為固定 8 項加「全部」
- 時間區間：兩個 shadcn date picker（from / to），預設不帶（=查全部）

### Decision 5: 路由與選單

- 路徑 `/admin/user-logs`，在 `<RequireAdmin>` 守衛之下，與 `/employees` 同層級
- AppShell 側邊選單在 admin 群組新增「使用者紀錄」連結，與「員工管理」同 section

### Decision 6: 種子資料

MSW 啟動時種入 ~30 筆過去 7 天的紀錄，分布於兩個帳號（admin、user）與多種 action，使 admin 首次進入頁面就有可篩選的內容。

## Risks / Trade-offs

- **[Risk] in-memory 重新整理即失效** → 與既有 vehicles/employees 一致，admin 須在同一個 session 內查看；正式上線時改接真實後端
- **[Risk] handler 加掛 log 寫入可能影響既有測試** → 既有 MSW handler 的回應格式不變，只新增副作用；如有測試直接 assert in-memory store 大小，需更新（檢查 `__tests__/`）
- **[Risk] `userName` 冗餘儲存導致與 `users` 資料不同步** → 此為刻意設計（稽核快照），不是 bug；只在 list 顯示時使用紀錄上的名字
- **[Trade-off] 不做匯出 → 未來若稽核要求離線存檔，再加 `/api/admin/user-logs/export`**

## Migration Plan

不適用——純新增功能，無資料遷移。回退方式：移除路由、選單入口、handler 內的 log 寫入呼叫即可，現有功能不受影響。

## Open Questions

- 是否要在儀表板首頁加「最近 5 筆操作紀錄」widget？（提案：MVP 先不做，待 admin 實際使用後再評估）
- 紀錄頁是否需要「點擊紀錄列跳到該資源詳情」？（提案：MVP 先不做，目前無資源詳情頁）
