# server-console 源码包

DeepSeek Harness 服务器控制台插件源码。

## 内容

- `index.js` / `lib/`：Host 侧 SSH 采集、HTTP bridge、Agent 工具（主机概览 / systemd / Kubernetes / Docker / QPS / 日志）
- `client.js`：Client 侧面板、图表、Kubernetes、Agent 对话
- `locale/`：中英文界面文案
- `docs/DETAIL.md`：详细设计与使用说明
- `package.json` / `package-lock.json`：依赖和构建入口
- `cordis.patch.yml`：本地安装使用的 Cordis patch
- `icon.svg`：插件图标

## 本地运行

```sh
npm ci
```

当前目录中的 `package.json` 使用本地开发名 `@local/server-console`。已发布到国智 DSH 插件市场的包名为 `dsh-server-console`，最新版本为 `1.2.2`。

## 说明

远程巡检命令均为只读操作。SSH 凭据、连接配置和会话绑定数据保存在 DSH 自己的 storage/localStorage 中，不包含在此源码包内。
