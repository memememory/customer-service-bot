# Repository Guidelines

## Project Structure & Module Organization
Next.js 14 页面与多布局入口集中在 `src/app`，例如 `src/app/(workSpaceLayout)/app/(appDetailLayout)`。通用组件、Hook 与上下文分别位于 `src/common`、`src/hooks`、`src/context`，状态管理通过 `src/stores` 的 Zustand hooks，接口调用封装在 `src/services`。`src/assets`、`src/fonts`、`src/themes`、`src/i18n`、`src/types` 管理静态资源、主题、国际化与类型定义，`public/` 放置静态导出文件，`script/` 存放构建与部署脚本。功能测试紧贴业务模块（如 `.../workFlow/test.tsx`），便于追踪。

## Build, Test, and Development Commands
- `pnpm dev`：默认 3000 端口热更新开发。
- `pnpm dev:test`：载入 `.env.test` 并在 3001 端口调试。
- `pnpm build:dev|test|poc|ds|dsDev`：针对不同环境执行 `next build`。
- `pnpm build:all`：顺序调用 `script/build.sh` 产出全量包。
- `pnpm build:deploy`：在 `build:all` 之后触发 `script/deploy.sh` 打包。
- `pnpm start`：基于 `.next` 目录做本地验收。
- `pnpm lint`：执行 Next + `@antfu` ESLint 规则，提交前必跑。

## Coding Style & Naming Conventions
统一采用 `.editorconfig` 与 Prettier：LF 换行、四空格缩进、保留分号、单引号、150 列宽、TypeScript 解析。React 组件文件名使用 PascalCase，Hook 以 `use` 开头，Zustand store 暴露 `useThingStore`，工具函数位于 `src/utils` 并采用 camelCase。Tailwind class 优先引用 `src/themes` 的设计令牌，提交前运行 `pnpm lint` 并确保编辑器已应用 Prettier。

## Testing Guidelines
测试文件与业务同目录且命名为 `*.test.ts(x)`；推荐 React Testing Library 搭配 Vitest/Jest，可按需补充依赖。网络请求通过 `src/services` mock，保证快照稳定。当前以 `pnpm lint` 作为必备门槛，若存在手测步骤，请在 PR 中附带截图、复现流程与环境变量说明。

## Commit & Pull Request Guidelines
仓库启用了 Commitizen（`cz-conventional-changelog`），commit 需遵循 `type(scope): summary` 并保持单一责任，如需记录 Jira/Issue ID 请写入正文。PR 描述应包含：背景与动机、关联任务链接、UI 改动截图或录屏、已执行命令列表（如 `pnpm lint`、对应 `pnpm build:*`）、变更的 `.env.*` 变量，并 @ 对应模块负责人。

## Security & Configuration Tips
`.env.*` 仅作示例，实际密钥请通过环境注入并使用 `dotenv -e` 脚本切换。进入 `public/` 的素材需提前脱敏，任何触及 `next.config.mjs`、`tailwind.config.ts`、`script/deploy.sh` 的修改都必须在说明中标记，因为它们会影响部署产物与 CI 流程。
