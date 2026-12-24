# 运维管理平台（Mock 演示版）

基于 Vue 3 + TypeScript + Vite + Pinia + Element Plus 的运维管理前端演示项目。

## 特性

- **全量接口 Mock**：所有后端接口由本地 Axios 适配器拦截，无需后端服务即可完整浏览与交互。
- **品牌脱敏**：系统名称、页面文案与 Logo 均已替换为通用示例内容，不含真实企业标识与内网地址。
- **一键切回真实后端**：在 `.env.development` / `.env.production` 中设置 `VITE_ENABLE_MOCK=false`，并按实际环境修改 `VITE_APP_BASE_API` 与 `vite.config.ts` 代理目标。

## 本地运行

```bash
pnpm install
pnpm dev
```

## Mock 实现位置

| 文件 | 作用 |
| --- | --- |
| `src/mock/adapter.ts` | Axios 适配器：统一拦截所有接口，处理分页、条件过滤、增删改与文件下载 |
| `src/mock/data.ts` | 示例数据工厂：指令、日志、策略、批次、活跃资源、系统信息等 |
| `src/utils/request.ts` | 挂载 Mock 适配器（`VITE_ENABLE_MOCK !== "false"` 时生效） |

## 说明

示例数据使用 RFC 5737 文档专用网段（`192.0.2.x` / `198.51.100.x` / `203.0.113.x`）与 `example.com` 域名，仅用于界面演示。
