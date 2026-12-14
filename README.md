# PureCopy for X

**One-click, ad-free post & clean link copier for X (Twitter).**  
Zero watermarks. Zero promotional tails. 100% local & source-available.

**一键纯净复制 X（Twitter）推文正文与干净链接。**  
零广告尾巴、零水印、零追踪、纯本地运行，源码公开可审计，专为社群分享与账号引流设计。

---

## Why PureCopy for X?

When sharing X posts to WeChat, Telegram, Slack, or Discord, pasting a bare URL often gives zero context — while many free copy extensions force promotional attribution tails (e.g. *"Reposted thanks to @..."*) unless you pay.

**PureCopy for X** gives you a native-styled copy button directly in every post's action bar on `x.com` / `twitter.com` with clean, customizable output:

- **Default Mode (Full Post + Clean Link)**: Copies the post text, a blank line, and the canonical `https://x.com/<user>/status/<id>` URL (stripping `?s=20&t=...` tracking noise).
- **Excerpt / Hook Mode**: Automatically keeps only the first N paragraphs or N characters (with optional `...`) + your post link — ideal for sharing teasers in chat groups to drive readers back to your X post.
- **Quick Mode Toggle**: Hold **Option / Alt + Click** on the copy button to temporarily switch between Full Post and Excerpt mode.
- **Optional Link Prefix & Custom Template**: Add optional prefixes (`来源：`, `原文：`, `Source: `) or build your own template using `{{text}}`, `{{link}}`, `{{url}}`, `{{author}}`, `{{handle}}`.
- **Right-Click Context Menu**: Right-click anywhere on a post (or highlight any sentences) on X to copy **Selection + Post Link**, **Full Post + Link**, **Excerpt + Link**, or **Clean Link Only**.
- **Smart DOM Extraction**: Preserves paragraph breaks and emoji, ignores nested quoted tweets so you only copy the target post, and respects X's Light / Dim / Dark themes.
- **Privacy First**: Only uses `storage` and `contextMenus` permissions. Zero analytics, zero external network requests.

## Installation

### Chrome Web Store
Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac) *(currently pending initial review; link goes live automatically once approved)*.

### Load Unpacked (Local Development)
1. Clone this repository:
   ```bash
   git clone https://github.com/tianma-if/purecopy-for-x.git
   ```
2. Open `chrome://extensions/` in Chrome, Edge, Arc, or Brave.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `extension/` folder.

## Development & Packaging

```bash
# Run unit tests (Bun)
bun test

# Regenerate extension PNG icons from scripts/icon.svg
node scripts/generate-icons.mjs

# Build Chrome Web Store upload package -> dist/purecopy-for-x-v1.0.0.zip
node scripts/pack.mjs
```

## Privacy

See [PRIVACY.md](./PRIVACY.md). PureCopy for X collects no data and makes zero network requests.

## License

[PolyForm Noncommercial License 1.0.0](./LICENSE) — Source-available for personal and noncommercial use. Commercial use, redistribution for profit, or repackaging is not permitted without explicit permission from the author.
