<div align="center">
  <h1>
    <img src="./scripts/icon.svg" alt="PureCopy for X Logo" width="48" align="absmiddle" /> PureCopy for X
  </h1>
  <p>
    <b>一键纯净复制 X（Twitter）推文正文与干净链接。</b><br />
    零广告尾巴、零水印、零追踪、纯本地运行，源码公开可审计，专为社群分享与账号引流设计。
  </p>
  <p>
    <a href="./README.md">English</a> | <b>简体中文</b>
  </p>
  <p>
    <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac" title="为 Google Chrome 安装 PureCopy for X"><img src="https://raw.githubusercontent.com/alrra/browser-logos/58881b84c4d73adc03c06fa2c275a7abee02d935/src/chrome/chrome.svg" alt="为 Google Chrome 安装 PureCopy for X" width="36" height="36" /></a>&nbsp;&nbsp;
    <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac" title="为 Microsoft Edge 安装 PureCopy for X"><img src="https://raw.githubusercontent.com/alrra/browser-logos/58881b84c4d73adc03c06fa2c275a7abee02d935/src/edge/edge.svg" alt="为 Microsoft Edge 安装 PureCopy for X" width="36" height="36" /></a>&nbsp;&nbsp;
    <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac" title="为 Brave 安装 PureCopy for X"><img src="https://raw.githubusercontent.com/alrra/browser-logos/58881b84c4d73adc03c06fa2c275a7abee02d935/src/brave/brave.svg" alt="为 Brave 安装 PureCopy for X" width="36" height="36" /></a>
  </p>
  <p>
    <sub>从 <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac">Chrome 应用商店</a> 一键安装（支持 Chrome、Edge、Brave、Arc 等 Chromium 内核浏览器）</sub>
  </p>
  <p>
    <img src="./example.png" alt="PureCopy for X 使用示例截图" width="540" />
  </p>
</div>

---

## 为什么选择 PureCopy for X？

往微信群、Telegram、Slack 或 Discord 转发 X 推文时，只发一条裸链接往往缺少上下文、很少有人点开；而不少免费推文复制插件会在剪贴板末尾强行塞入推广尾巴（例如 *"Reposted thanks to @..."*），除非付费才能去掉。

**PureCopy for X** 在 `x.com` / `twitter.com` 每条推文的操作栏中直接融入原生风格的复制按钮，同时提供右键菜单，一键输出干净、可自定义的分享文案：

- **默认模式（完整正文 + 干净链接）**：复制推文正文 + 空行 + 标准链接 `https://x.com/<user>/status/<id>`，自动清理 `?s=20&t=...` 等追踪参数。
- **引流截断模式（摘要 + 链接）**：自动仅保留前 N 段或前 N 个字符（可选追加 `...`）+ 原帖链接——非常适合在社群里先抛钩子，把读者引导回你的 X 原帖。
- **快捷键临时切换**：按住 **Option（Mac）/ Alt（Windows）+ 点击** 复制按钮，可在「完整正文」与「引流摘要」模式之间临时切换。
- **链接前缀与自定义模板**：支持可选链接前缀（如 `来源：`、`原文：`、`Source: `），也支持使用 `{{text}}`、`{{link}}`、`{{url}}`、`{{author}}`、`{{handle}}` 自由组合输出模板。
- **右键菜单快捷复制**：在 X 推文任意位置右键（或先划选任意几句话再右键），可直接 **复制选中内容 + 推文链接**、**复制完整正文 + 链接**、**复制引流摘要 + 链接** 或 **仅复制干净推文链接**。
- **智能正文提取**：保留段落换行与 Emoji，自动忽略嵌套的引用推文（Quote Tweet）只提取目标推文，并完美适配 X 的浅色 / 暗蓝 / 深色主题。
- **隐私优先**：仅申请本地运行所需的最小权限（`storage`、`contextMenus`、`clipboardWrite`、`scripting`），零数据统计、零外部网络请求。

## 开发与打包

### 本地加载（开发者模式）
1. 克隆本仓库：
   ```bash
   git clone https://github.com/tianma-if/purecopy-for-x.git
   ```
2. 在 Chrome、Edge、Arc 或 Brave 浏览器中打开 `chrome://extensions/`。
3. 打开右上角的 **开发者模式**。
4. 点击 **加载已解压的扩展程序**，选择项目中的 `extension/` 目录即可。

### 常用命令

```bash
# 运行单元测试（Bun）
bun test

# 根据 scripts/icon.svg 重新生成扩展 PNG 图标
node scripts/generate-icons.mjs

# 打包 Chrome 应用商店上传包 -> dist/purecopy-for-x-v<version>.zip
node scripts/pack.mjs
```

## 隐私政策

详见 [PRIVACY.md](./PRIVACY.md)。PureCopy for X 不收集任何用户数据，也不发起任何外部网络请求。

## 开源协议

[PolyForm Noncommercial License 1.0.0](./LICENSE) — 源码公开，仅供个人及非商业用途免费使用。未经作者明确许可，禁止用于商业用途、盈利性再分发或重新打包发布。
