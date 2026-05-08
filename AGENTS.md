# Repository Agent Instructions

This repository contains an AI agent skills practice project plus a React frontend MVP for a vehicle management system.

## Purpose

- Help AI agents understand the repo structure, key technologies, and where to make changes.
- Guide assistants working with `.agents/skills/`, `openspec/`, and the `web/` frontend.
- Keep instructions minimal and link to existing docs where possible.

## Key areas

- `.agents/skills/`: custom agent skills for Git-based workflows, test generation, and task automation.
- `openspec/`: OpenSpec definitions and change artifacts.
- `web/`: React + Vite frontend MVP with MSW mock API.

## Tech stack

- Node.js 20+ (ESM)
- TypeScript
- ESLint
- Jest
- React 18
- Vite 5
- Tailwind CSS / shadcn/ui
- `react-router-dom` v6
- `@tanstack/react-query` v5
- `react-hook-form` + `zod`
- `recharts`
- MSW v2 for frontend mocks
- `sonner` for notifications

## Important conventions

- Agent skills are stored under `.agents/skills/` and each skill is defined by a `SKILL.md` file.
- The `openspec/` folder contains the OpenSpec `config.yaml`, change proposals, tasks, and specs.
- The `web/` app is a demo-only MVP; authentication is insecure and mock-based.
- Use `web/README.md` for frontend-specific details and commands.

## Useful commands

- `npm install`
- `npm test`
- `npm run lint`
- `npm run web:install`
- `npm run web:dev`
- `npm run web:build`
- `npm run web:preview`

## Suggested OpenSpec config context

For `openspec/config.yaml`, include a concise project context like this:

```yaml
schema: spec-driven
context: |
  Tech stack: Node.js 20+, TypeScript, React 18, Vite 5, Tailwind CSS, shadcn/ui, react-router-dom v6, @tanstack/react-query v5, react-hook-form, zod, recharts, MSW v2.
  Repo type: AI agent skill practice with a demo vehicle management frontend MVP.
  Conventions: custom agent skills live in `.agents/skills/`; frontend sample app lives in `web/`; OpenSpec artifacts belong in `openspec/`.
  Domain: vehicle management and employee administration demo.
  Notes: frontend uses MSW mock API and insecure demo auth; do not treat as production-ready.
```

## Links

- [Root README](README.md)
- [Frontend README](web/README.md)
- [OpenSpec samples](openspec/changes/add-vehicle-management-mvp/)
