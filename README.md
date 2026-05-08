# Build with AI — 課程範例專案

這是一個 AI 課程的範例專案，結合 `openspec` 變更工作流與可擴充的 AI Agent Skills，並包含一個以 React + Vite 建置的車輛管理前端 MVP。

專案重點：

- `.agents/skills/`：AI agent skills 練習與自動化工具。
- `openspec/`：OpenSpec 工作流、變更提案與規格文件。
- `web/`：車輛管理系統前端 MVP，採用 MSW mock API 模擬後端。

課程講義：[deanlin.net/course/wiwynn](https://deanlin.net/course/wiwynn)

## 專案簡介

此專案主要用途是讓學員練習與 AI Coding Agent 合作開發。它同時也是一個示範專案，展示如何：

- 建立自訂 Agent Skills
- 使用 OpenSpec 進行需求、設計與任務管理
- 開發 React 前端 MVP
- 在本機使用 MSW 模擬 API

## 啟動專案

1. 安裝根目錄相依套件：

```powershell
npm install
```

2. 安裝前端應用相依套件：

```powershell
npm run web:install
```

3. 啟動前端開發伺服器：

```powershell
npm run web:dev
```

````

4. 若需先建立 MSW service worker：

```powershell
cd web
npm run msw:init
````

5. 常用檢查指令：

```powershell
npm test
npm run lint
```

## 關於 Agent Skills

專案內建的 Skills 放置於 `.agents/skills/` 目錄下。

每個 Skill 都是一份提示詞腳本，用來擴充 AI Agent 的特定能力。如果你使用其他 AI Agent（如 GitHub Copilot、Cursor、Gemini 等），可以參考這些 Skills 的結構與邏輯，改寫成符合你的工具的格式。

## 內建 Skills

| Skill                | 說明                                                                  |
| -------------------- | --------------------------------------------------------------------- |
| `git-smart-commit`   | 將雜亂的 git 變更依功能邏輯自動拆分成多個有意義的 conventional commit |
| `git-pr-description` | 根據 branch 差異自動產生 Pull Request 的 Title 與 Description         |
| `gen-test-cases`     | 根據選取的程式碼或功能範圍，自動產生測試案例與對應測試程式            |
| `git-branch-name`    | 根據變更內容，設計符合 kebab-case 命名規則的名稱                      |

## 快速開始

1. 安裝 [Claude Code](https://claude.ai/code)
2. 在專案目錄下啟動 Claude Code
3. 輸入 `/` 即可看到可用的 Skills 清單

## 自訂 Skills

每個 Skill 的核心是 `SKILL.md`，描述該 Skill 的運作流程與規則。你可以：

- 直接修改現有 Skill 的行為
- 新增自己的 Skill 目錄與 `SKILL.md`
- 將 Skill 邏輯移植到其他 AI Agent 平台

## 車輛管理系統前端 MVP（[web/](web/)）

專案內附一個 React + shadcn/ui + MSW 的車輛管理 MVP，作為 OpenSpec 工作流的範例產物。

```powershell
cd web
npm install
npm run msw:init   # 一次性：產生 public/mockServiceWorker.js
npm run dev
```

詳細資訊請見 [web/README.md](web/README.md)，相關 OpenSpec change 在 [openspec/changes/add-vehicle-management-mvp/](openspec/changes/add-vehicle-management-mvp/)。
