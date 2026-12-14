# Chrome Web Store Listing Draft — PureCopy for X

## Basic Info
- **Name**: `PureCopy for X`
- **Short Description (EN, <=132 chars)**: `Copy X posts and clean links in one click — zero watermarks, zero ads, with excerpt mode and custom templates.`
- **Short Description (ZH, <=132 chars)**: `一键纯净复制 X（Twitter）推文正文与干净链接，零广告尾巴，支持引流截断模式与自定义模板。`
- **Category**: `Workflow & Planning` (or `Communication` / `Tools`)
- **Language**: English (Primary) + Chinese (Simplified)

## Detailed Description (EN)
Copy X (Twitter) posts and clean links in one click — with zero watermarks, zero promotional tails, and zero tracking.

When sharing X posts to WeChat, Telegram, Slack, or Discord, pasting a bare link leaves readers with no context. Yet many copy extensions inject promotional attribution lines ("Reposted thanks to @...") into your clipboard unless you pay.

PureCopy for X solves this cleanly and completely for free:

✨ KEY FEATURES
• Native Action Bar Button — Blends seamlessly into every post on x.com and twitter.com (Light, Dim, and Dark modes).
• Pure Output, Zero Watermarks — Copies post text + blank line + clean canonical URL (https://x.com/user/status/id), automatically stripping ?s=20 / ?t= tracking noise.
• Excerpt / Hook Mode — Auto-truncate long posts to the first N paragraphs or N characters (with optional "...") so you can share teasers in chat groups and drive readers back to your X post.
• Instant Mode Switch — Hold Alt (Option on Mac) + Click the copy button to temporarily flip between Full Post and Excerpt mode.
• Optional Link Prefix & Custom Templates — Add a prefix (e.g. "Source: " or "来源：") or build your own template using {{text}}, {{link}}, {{url}}, {{author}}, and {{handle}}.
• Right-Click Context Menu — Right-click any post or highlight specific sentences on X to copy Selection + Link, Full Post + Link, Excerpt + Link, or Clean Link Only.
• Smart Extraction — Preserves paragraph breaks and emojis while ignoring nested quoted tweets.

🔒 100% LOCAL & PRIVACY FIRST
• Minimal permissions (storage, contextMenus, clipboardWrite, scripting).
• Zero analytics, zero telemetry, zero external network requests.
• Source-available for full transparency: https://github.com/tianma-if/purecopy-for-x

## Detailed Description (ZH)
一键纯净复制 X（Twitter）推文正文与干净链接——零广告尾巴、零水印、纯本地运行、源码公开可审计、个人免费使用。

往微信群、Telegram、Slack 或 Discord 转发推文时，只发裸链接往往没人点；而不少免费推文复制插件会在剪贴板末尾强塞一行推广广告。

PureCopy for X 让你一键获得干干净净、拿来即发的分享文案：

✨ 核心特性
• 原生风格按钮：无缝融入 x.com / twitter.com 每条推文的操作栏，完美适配浅色、暗蓝与深色主题。
• 纯净零广告尾巴：默认输出「完整正文 + 空行 + 干净链接」，自动清理 ?s=20 等追踪参数。
• 引流截断模式：支持按「前 N 段」或「最大字数」自动截断并追加 ...，轻松在微信群里抛钩子、把读者引导回你的 X 原帖。
• 快捷键临时切换：在 X 上按住 Option（Mac）/ Alt（Windows）点击复制按钮，可临时在「完整正文」与「引流截断」间一键切换。
• 链接前缀与自定义模板：支持快捷前缀（如「来源：」「原文：」「Source: 」）及自定义变量模板（{{text}} {{link}} {{url}} {{author}} {{handle}}）。
• 右键菜单快捷复制：划选推文里的任意几句话右键即可「复制选中内容 + 推文链接」，也可随时右键复制全文、引流摘要或纯链接。
• 精准提取：保留分段和 Emoji，自动隔离引用推文（Quote Tweet）内容，只复制目标推文。

🔒 纯本地 · 隐私安全
• 仅申请本地运行所需权限（storage、contextMenus、clipboardWrite、scripting）。
• 零数据收集、零外部网络请求，源码公开可审计：https://github.com/tianma-if/purecopy-for-x

## Privacy Practices (CWS Dashboard Form)
- **Single Purpose Description**:
  `Adds a one-click copy button to posts on x.com and twitter.com so users can copy the post text and canonical link to their clipboard in a customizable, watermark-free format.`
- **Permission Justifications**:
  - `storage`: `Used solely to persist and sync the user's preferred copy format settings (full vs. excerpt mode, link prefix, and custom template) across Chrome.`
  - `contextMenus`: `Used solely to register the "PureCopy for X" right-click menu on x.com and twitter.com so users can copy selected text + link, full post + link, excerpt + link, or clean link directly from the context menu.`
  - `clipboardWrite`: `Used solely to write the formatted post text and clean URL to the user's clipboard on click without triggering a site clipboard permission prompt.`
  - `scripting`: `Used solely to inject the content script into already-open x.com / twitter.com tabs on install or when the user invokes the right-click menu, so copying works without requiring a manual page refresh.`
  - `Host permissions (https://x.com/*, https://twitter.com/*)`: `Required by the content script to inject the copy button into post action bars and read the selected post's visible text and URL locally when the user clicks the button or context menu.`
- **Remote Code**: `No, I am not using Remote code.`
- **Data Usage**: `Does not collect or use any user data.` (Check all 3 compliance certifications)
- **Privacy Policy URL**: `https://github.com/tianma-if/purecopy-for-x/blob/main/PRIVACY.md`
