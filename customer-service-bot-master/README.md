# ChatBot Web

## 项目简介
ChatBot Web 基于 Next.js 14 与 Tailwind CSS 打造，服务于智能客服场景，支持多工作区布局、流程编排与可视化配置，以提升客服与运营协作效率。

## 快速开始
1. 安装依赖：`pnpm i`
2. 启动开发服务器：`pnpm dev`
3. 默认监听 3000 端口，可通过 `.env.*` 文件切换后端域名与鉴权配置。

## 常用脚本
- `pnpm dev:test`：加载 `.env.test` 并在 3001 端口调试。
- `pnpm lint`：执行 Next.js + `@antfu` ESLint 校验。
- `pnpm build:dev|test|poc|ds|dsDev`：按环境运行 `next build`。
- `pnpm build:all`：调用 `script/build.sh` 产出全部制品。
- `pnpm build:deploy`：构建后触发 `script/deploy.sh` 打包。
- `pnpm start`：基于 `.next` 目录做本地验收。

## 构建与环境
- **生产（ds）**：`pnpm build:ds`
- **POC**：`pnpm build:poc`
- **测试 DS**：`pnpm build:dev`
- **测试环境**：`pnpm build:test`
运行前确认对应 `.env.*` 已准备好，必要时参考 `script/` 目录模版。

## Whistle 代理配置
```
# 请根据实际环境配置代理规则
# 示例：将生产域名代理到本地开发服务器
# https://your-domain.com/d/chatbot/ http://127.0.0.1:3000/d/chatbot/ excludeFilter://your-domain.com/api/*
# wss://your-domain.com/d/chatbot/_next/webpack-hmr http://127.0.0.1:3000/d/chatbot/_next/webpack-hmr
# https://your-domain.com/***hot-update*** http://127.0.0.1:3000/$1hot-update$2
```

## Nginx 配置
```
location /d/ {
    alias /data/appsystems/d/;
    try_files $uri $uri/index.html $uri.html $request_uri/index.html;
}
```

## 贡献指南
请阅读 [Repository Guidelines](./AGENTS.md) 了解目录结构、脚本、编码规范、测试策略及提交流程。建议在提交 PR 前运行 `pnpm lint` 并附上必要截图或复现步骤，帮助 Reviewer 快速确认改动。
