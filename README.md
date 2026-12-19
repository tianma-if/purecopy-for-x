<div align="center">
  <h1>
    <img src="./scripts/icon.svg" alt="PureCopy for X logo" width="48" align="absmiddle" /> PureCopy for X
  </h1>
  <p>
    <b>One-click, ad-free post &amp; clean link copier for X (Twitter).</b><br />
    Zero watermarks. Zero promotional tails. 100% local &amp; source-available.
  </p>
  <p>
    <b>English</b> | <a href="./README.zh-CN.md">简体中文</a>
  </p>
  <p>
    <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac" title="Install PureCopy for X for Google Chrome"><img src="https://raw.githubusercontent.com/alrra/browser-logos/58881b84c4d73adc03c06fa2c275a7abee02d935/src/chrome/chrome.svg" alt="Install PureCopy for X for Google Chrome" width="36" height="36" /></a>&nbsp;&nbsp;
    <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac" title="Install PureCopy for X for Microsoft Edge"><img src="https://raw.githubusercontent.com/alrra/browser-logos/58881b84c4d73adc03c06fa2c275a7abee02d935/src/edge/edge.svg" alt="Install PureCopy for X for Microsoft Edge" width="36" height="36" /></a>&nbsp;&nbsp;
    <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac" title="Install PureCopy for X for Brave"><img src="https://raw.githubusercontent.com/alrra/browser-logos/58881b84c4d73adc03c06fa2c275a7abee02d935/src/brave/brave.svg" alt="Install PureCopy for X for Brave" width="36" height="36" /></a>
  </p>
  <p>
    <sub>Install directly from the <a href="https://chromewebstore.google.com/detail/dhljnbigbmfbflejldfhpkjdhmepicac">Chrome Web Store</a> (Chrome, Edge, Brave, Arc &amp; other Chromium browsers)</sub>
  </p>
  <p>
    <img src="./example.png" alt="PureCopy for X usage example" width="540" />
  </p>
</div>

---

## Why PureCopy for X?

When sharing X posts to WeChat, Telegram, Slack, or Discord, pasting a bare URL often gives zero context — while many free copy extensions force promotional attribution tails (e.g. *"Reposted thanks to @..."*) unless you pay.

**PureCopy for X** gives you a native-styled copy button directly in every post's action bar on `x.com` / `twitter.com` — plus a right-click context menu — with clean, customizable output:

- **Default Mode (Full Post + Clean Link)**: Copies the post text, a blank line, and the canonical `https://x.com/<user>/status/<id>` URL (stripping `?s=20&t=...` tracking noise).
- **Excerpt / Hook Mode**: Automatically keeps only the first N paragraphs or N characters (with optional `...`) + your post link — ideal for sharing teasers in chat groups to drive readers back to your X post.
- **Quick Mode Toggle**: Hold **Option / Alt + Click** on the copy button to temporarily switch between Full Post and Excerpt mode.
- **Optional Link Prefix & Custom Template**: Add optional prefixes (`来源：`, `原文：`, `Source: `) or build your own template using `{{text}}`, `{{link}}`, `{{url}}`, `{{author}}`, `{{handle}}`.
- **Right-Click Context Menu**: Right-click anywhere on a post (or highlight any sentences) on X to copy **Selection + Post Link**, **Full Post + Link**, **Excerpt + Link**, or **Clean Link Only**.
- **Smart DOM Extraction**: Preserves paragraph breaks and emoji, ignores nested quoted tweets so you only copy the target post, and respects X's Light / Dim / Dark themes.
- **Privacy First**: Only uses minimal local permissions (`storage`, `contextMenus`, `clipboardWrite`, `scripting`). Zero analytics, zero external network requests.

## Development & Packaging

### Load Unpacked (Local Development)
1. Clone this repository:
   ```bash
   git clone https://github.com/tianma-if/purecopy-for-x.git
   ```
2. Open `chrome://extensions/` in Chrome, Edge, Arc, or Brave.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `extension/` folder.

### Scripts

```bash
# Run unit tests (Bun)
bun test

# Regenerate extension PNG icons from scripts/icon.svg
node scripts/generate-icons.mjs

# Build Chrome Web Store upload package -> dist/purecopy-for-x-v<version>.zip
node scripts/pack.mjs
```

## Privacy

See [PRIVACY.md](./PRIVACY.md). PureCopy for X collects no data and makes zero network requests.

## License

[PolyForm Noncommercial License 1.0.0](./LICENSE) — Source-available for personal and noncommercial use. Commercial use, redistribution for profit, or repackaging is not permitted without explicit permission from the author.
