# Controller Template 2.0

RemoteKit `2.0` 使用受控的 **HTML + CSS 模板**（`ControllerTemplate`）替代旧版 JSON 布局树。Host 建连后通过 `controller.replace` / `state.snapshot` 将模板实时直推给手机，中继仅在房间存活期间暂存内存，不持久化、不要求提前上传。

## 结构

```ts
interface ControllerTemplate {
  version: '2.0'
  orientation?: 'portrait' | 'landscape' | 'any'
  html: string // ≤ 48 KB
  css?: string // ≤ 32 KB，整体 JSON ≤ 64 KB
}
```

## 内置交互标签（零第三方 JS）

| 标签                         | 输入语义                              | 中性值           | 说明                                 |
| ---------------------------- | ------------------------------------- | ---------------- | ------------------------------------ |
| `<rk-button action="...">`   | 按下 / 抬起                           | `false`          | 支持指针与键盘 Enter/Space           |
| `<rk-joystick action="...">` | 360° 绝对向量 `{ x, y }`              | `{ x: 0, y: 0 }` | 自动走 WebRTC DataChannel 加速与回退 |
| `<rk-dpad action="...">`     | `'up' \| 'down' \| 'left' \| 'right'` | `null`           | 内置四方向按键组                     |
| `<rk-touchpad action="...">` | 相对位移 `{ x, y }`                   | `{ x: 0, y: 0 }` | 适合准星、滑动与激光笔               |

每个交互标签必须提供唯一 `action`（匹配 `/^[a-zA-Z0-9_.:-]{1,64}$/`）。

## 安全动态绑定（随 `state.patch` 局部刷新）

- `data-rk-text="path"`：以纯文本 `textContent` 写入，零 XSS。
- `data-rk-disabled="path"`：布尔禁用态，禁用时自动释放按住中的输入。
- `data-rk-class="path"` / `data-rk-class-<name>="path"`：安全动态样式类或条件开关类。
- `data-rk-var-<name>="path"`：写入 CSS 自定义属性 `--rk-<name>`（自动过滤注入字符），可用于血条、蓄力条、颜色等纯 CSS 动效。
- `data-rk-src="path"`（仅限 `<img>`）：动态绑定道具/头像图片 URL，运行时同样强制校验 `https://` 与 `resourceOrigins` 白名单，空值或未授权 URL 自动隐藏不发起请求。

## 双道白名单安全防线

中继服务端（入站）与手机端（挂载进 Shadow DOM 前）共用 `@remotekit/controller-schema` 的 `parseTemplate` / `sanitizeCss`：

- 仅允许白名单布局 HTML 标签、安全内联 SVG 标签与 `rk-*` 交互标签；任何 `<script>`、`<iframe>`、`<style>`、`<foreignObject>`、`<use>` 等未授权标签直接拒绝。
- 禁止所有 `on*` 事件属性、CSS 反斜杠转义、`@import`、`@font-face`、`expression()`、`javascript:` 等危险模式。
- 默认零公网外链：`<img>` 的 `src`、`data-rk-src` 与 CSS `url()` 对公网域名仅放行在 `resourceOrigins` 中显式登记的 `https://` 或 `http://` 来源；官方内置同源贴图路径（严格匹配 `/template-assets/<name>.(webp|png|svg)`，禁止子目录与路径穿越）及私网局域网 IP（`10.x` / `172.16-31.x` / `192.168.x`）自动默认放行，无需手动填写，并与手机端页面 CSP 保持一致。
- 单模板至多 200 个节点、16 层嵌套、总大小 ≤ 64 KB。
