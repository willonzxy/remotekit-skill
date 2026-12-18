# RemoteKit Skill & Examples

为网页游戏接入 **RemoteKit** 手机 H5 遥控器的官方开发者套件：只需在你的游戏主屏（Host）接入 `@remotekit/web-sdk`，建连后即可把按游戏风格定制的 **2.0 受控 HTML+CSS 控制器模板**实时直传到手机，零 App 下载、零手机端部署。

## 1. 安装 RemoteKit SKILL（推荐给 AI 辅助开发）

```bash
npx skills add willonzxy/remotekit-skill
```

或将 [skills/remotekit/SKILL.md](./skills/remotekit/SKILL.md) 复制到你的项目技能目录中。

## 2. 配置本地 MCP（可选，支持 IDE 一键 SSO 授权与模板校验）

在你的 IDE MCP 配置中加入：

```json
{
  "mcpServers": {
    "remotekit": {
      "command": "npx",
      "args": ["-y", "@remotekit/mcp"],
      "env": {
        "REMOTEKIT_CONTROL_URL": "https://sso.your-domain.com"
      }
    }
  }
}
```

首次调用 `remotekit_login` 会自动拉起浏览器完成 OAuth2 PKCE 授权，随后 AI 可直接创建游戏应用（获取 `rk_dev_*` / `rk_live_*`）、查询剩余流量与在线房间数，并本地校验 2.0 模板安全性。

## 3. 主屏 SDK 接入

### npm / Vite / 打包项目
```bash
npm install @remotekit/web-sdk
```

```ts
import { RemoteKit } from '@remotekit/web-sdk'

const appId = import.meta.env.DEV ? 'rk_dev_xxx' : 'rk_live_xxx'
const remote = await RemoteKit.create({
  appId,
  serverUrl: 'https://relay.your-domain.com',
  maxPlayers: 4,
})
```

### 纯 HTML 游戏 CDN 直引
```html
<script src="https://cdn.jsdelivr.net/npm/@remotekit/web-sdk/dist/cdn.global.js"></script>
<script>
  const { RemoteKit } = window.RemoteKitSDK
</script>
```

## 文档与示例
- [skills/remotekit/SKILL.md](./skills/remotekit/SKILL.md) — AI 接入技能说明
- [docs/CONTROLLER_TEMPLATE.md](./docs/CONTROLLER_TEMPLATE.md) — 2.0 受控 HTML+CSS 模板与安全白名单规范
- [examples/arcade-host.ts](./examples/arcade-host.ts) — 完整的主屏建房、推模板与输入处理示例
