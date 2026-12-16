import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const storeDir = path.join(rootDir, 'store');
const svgIcon = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8');
fs.mkdirSync(storeDir, { recursive: true });

const chromeBin = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(chromeBin)) {
  throw new Error('Google Chrome not found');
}

const commonStyles = `
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
  }
`;

const screenshot1Html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${commonStyles}
  body {
    width: 1280px;
    height: 800px;
    background: radial-gradient(circle at 18% 18%, #162638 0%, #0b0f14 55%, #070a0e 100%);
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    padding: 52px 64px;
    justify-content: space-between;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .brand-logo { width: 48px; height: 48px; }
  .brand-logo svg { width: 48px; height: 48px; display: block; }
  .brand-name { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
  .pill {
    padding: 8px 16px;
    border-radius: 9999px;
    background: rgba(0, 186, 124, 0.14);
    border: 1px solid rgba(0, 186, 124, 0.35);
    color: #34d399;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .hero {
    margin-top: 10px;
    text-align: center;
  }
  .hero h1 {
    margin: 0;
    font-size: 46px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.15;
  }
  .hero h1 span { color: #38bdf8; }
  .hero p {
    margin: 14px 0 0;
    font-size: 20px;
    color: #94a3b8;
  }
  .stage {
    display: grid;
    grid-template-columns: 1fr 72px 1fr;
    align-items: center;
    gap: 12px;
    margin-top: 18px;
  }
  .card {
    background: #11161d;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 20px;
    padding: 26px 28px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.45);
  }
  .card-label {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #64748b;
    margin-bottom: 16px;
  }
  .tweet-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
  }
  .avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: linear-gradient(135deg, #38bdf8, #1d9bf0);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 18px;
    color: #fff;
  }
  .author { font-weight: 700; font-size: 16px; }
  .handle { color: #71767b; font-size: 14px; }
  .tweet-body {
    font-size: 16px;
    line-height: 1.6;
    color: #e7e9ea;
    margin-bottom: 18px;
  }
  .tweet-body p { margin: 0 0 12px; }
  .tweet-body p:last-child { margin-bottom: 0; }
  .action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 14px;
    border-top: 1px solid #2f3336;
    color: #71767b;
    font-size: 14px;
  }
  .actions-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .pure-btn-highlight {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 9999px;
    background: rgba(29, 155, 240, 0.18);
    border: 1.5px solid #1d9bf0;
    color: #38bdf8;
    font-weight: 700;
    font-size: 13px;
    box-shadow: 0 0 0 6px rgba(29, 155, 240, 0.1);
  }
  .arrow {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #38bdf8;
    font-size: 32px;
    font-weight: 800;
  }
  .chat-bubble {
    background: #1b222c;
    border: 1px solid rgba(56, 189, 248, 0.25);
    border-radius: 16px;
    padding: 20px 22px;
    font-size: 15.5px;
    line-height: 1.6;
    color: #e2e8f0;
  }
  .chat-bubble p { margin: 0 0 12px; }
  .chat-link { color: #38bdf8; font-weight: 600; word-break: break-all; }
  .no-ad-banner {
    margin-top: 16px;
    padding: 12px 14px;
    border-radius: 12px;
    background: rgba(0, 186, 124, 0.12);
    border: 1px solid rgba(0, 186, 124, 0.3);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13.5px;
    color: #6ee7b7;
  }
  .strike {
    text-decoration: line-through;
    color: #94a3b8;
    opacity: 0.7;
    font-size: 12.5px;
  }
</style>
</head>
<body>
  <div class="top">
    <div class="brand">
      <div class="brand-logo">${svgIcon}</div>
      <div class="brand-name">PureCopy for X</div>
    </div>
    <div class="pill">✓ 100% Free · Zero Watermarks · Source-Available</div>
  </div>

  <div class="hero">
    <h1>One-Click <span>Pure Copy</span> for X Posts</h1>
    <p>Copy post text + clean canonical URL straight into WeChat, Telegram, Slack, or Discord.</p>
  </div>

  <div class="stage">
    <div class="card">
      <div class="card-label">On X.com — Native Action Bar Button</div>
      <div class="tweet-head">
        <div class="avatar">T</div>
        <div>
          <div class="author">Tianma</div>
          <div class="handle">@tianma_if · 2m</div>
        </div>
      </div>
      <div class="tweet-body">
        <p>Just open-sourced a lightweight Chrome extension for copying X posts without annoying promo watermarks.</p>
        <p>One click copies your post text + a clean canonical link — ready for WeChat, Telegram, or Slack.</p>
      </div>
      <div class="action-bar">
        <span>💬 18</span>
        <span>🔁 42</span>
        <span>❤️ 196</span>
        <div class="actions-right">
          <span>🔖</span>
          <span class="pure-btn-highlight">📋 PureCopy</span>
        </div>
      </div>
    </div>

    <div class="arrow">→</div>

    <div class="card">
      <div class="card-label">Pasted Result — Clean & Ready to Share</div>
      <div class="chat-bubble">
        <p>Just open-sourced a lightweight Chrome extension for copying X posts without annoying promo watermarks.</p>
        <p>One click copies your post text + a clean canonical link — ready for WeChat, Telegram, or Slack.</p>
        <div class="chat-link">https://x.com/tianma_if/status/2131979409171349850</div>
      </div>
      <div class="no-ad-banner">
        <span>✓ Clean URL (?s=20 stripped)</span>
        <span class="strike">Reposted thanks to @SomeAdBot</span>
      </div>
    </div>
  </div>
</body>
</html>`;

const screenshot2Html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${commonStyles}
  body {
    width: 1280px;
    height: 800px;
    background: linear-gradient(135deg, #0d131a 0%, #101926 50%, #0a1017 100%);
    color: #f8fafc;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: 54px;
    padding: 64px 72px;
    align-items: center;
  }
  .left h2 {
    margin: 0 0 18px;
    font-size: 44px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.15;
  }
  .left h2 span { color: #38bdf8; }
  .left p {
    margin: 0 0 28px;
    font-size: 19px;
    line-height: 1.6;
    color: #94a3b8;
  }
  .features {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .feat {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 16px;
    padding: 16px 18px;
  }
  .feat-ico {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: rgba(29, 155, 240, 0.16);
    color: #38bdf8;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }
  .feat-title { font-size: 16px; font-weight: 700; margin-bottom: 3px; }
  .feat-desc { font-size: 14px; color: #94a3b8; line-height: 1.45; }

  .popup-frame {
    width: 390px;
    margin: 0 auto;
    background: #16181c;
    border: 1px solid #2f3336;
    border-radius: 20px;
    box-shadow: 0 28px 80px rgba(0,0,0,0.55);
    overflow: hidden;
    color: #e7e9ea;
  }
  .p-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px;
    border-bottom: 1px solid #2f3336;
    background: #0f1419;
  }
  .p-brand { display: flex; align-items: center; gap: 10px; }
  .p-logo svg { width: 32px; height: 32px; display: block; }
  .p-title { font-size: 15px; font-weight: 700; }
  .p-sub { font-size: 11.5px; color: #71767b; }
  .p-lang {
    border: 1px solid #2f3336;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11.5px;
    font-weight: 600;
    color: #e7e9ea;
  }
  .p-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 14px; }
  .p-seg {
    display: grid;
    grid-template-columns: 1fr 1fr;
    background: #0f1419;
    border: 1px solid #2f3336;
    border-radius: 10px;
    padding: 3px;
  }
  .p-seg span {
    text-align: center;
    padding: 8px;
    font-size: 13px;
    font-weight: 600;
    color: #71767b;
    border-radius: 7px;
  }
  .p-seg span.active {
    background: #eff3f4;
    color: #0f1419;
  }
  .p-card {
    background: #0f1419;
    border: 1px solid #2f3336;
    border-radius: 12px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 13px;
  }
  .p-row { display: flex; align-items: center; justify-content: space-between; }
  .p-pill {
    background: rgba(29, 155, 240, 0.18);
    color: #38bdf8;
    padding: 3px 10px;
    border-radius: 7px;
    font-weight: 700;
    font-size: 12px;
  }
  .p-switch {
    width: 34px; height: 20px; border-radius: 999px; background: #1d9bf0; position: relative;
  }
  .p-switch::after {
    content: ""; position: absolute; right: 2px; top: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff;
  }
  .p-chips { display: flex; gap: 6px; margin-top: 4px; }
  .p-chip {
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11.5px;
    border: 1px solid #2f3336;
    color: #94a3b8;
  }
  .p-chip.active {
    background: rgba(29, 155, 240, 0.18);
    border-color: #1d9bf0;
    color: #38bdf8;
    font-weight: 600;
  }
  .p-preview {
    background: #0f1419;
    border: 1px solid #2f3336;
    border-radius: 12px;
    padding: 12px 14px;
    font-size: 12.5px;
    line-height: 1.55;
    color: #e7e9ea;
  }
  .p-preview .url { color: #38bdf8; margin-top: 8px; display: block; }
  .p-foot {
    padding: 12px 18px;
    border-top: 1px solid #2f3336;
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    background: #0f1419;
  }
  .p-green { color: #00ba7c; font-weight: 700; }
</style>
</head>
<body>
  <div class="left">
    <h2>Excerpt Mode &amp;<br/><span>Custom Templates</span></h2>
    <p>Share just enough context to spark curiosity in chat groups — and bring readers back to your X post.</p>
    <div class="features">
      <div class="feat">
        <div class="feat-ico">✂️</div>
        <div>
          <div class="feat-title">Full Post or Excerpt / Hook Mode</div>
          <div class="feat-desc">Keep full text by default, or auto-trim by first N paragraphs / N characters with "...".</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-ico">⚡</div>
        <div>
          <div class="feat-title">Option / Alt + Click Quick Switch</div>
          <div class="feat-desc">Hold Alt (Option on Mac) while clicking to instantly flip between Full and Excerpt mode.</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-ico">🔒</div>
        <div>
          <div class="feat-title">100% Local · Zero Tracking</div>
          <div class="feat-desc">Runs completely inside your browser with zero external requests and zero ad attributions.</div>
        </div>
      </div>
    </div>
  </div>

  <div>
    <div class="popup-frame">
      <div class="p-head">
        <div class="p-brand">
          <div class="p-logo">${svgIcon}</div>
          <div>
            <div class="p-title">PureCopy for X</div>
            <div class="p-sub">Zero watermarks. Zero ads.</div>
          </div>
        </div>
        <div class="p-lang">中文</div>
      </div>
      <div class="p-body">
        <div class="p-seg">
          <span>Full Post</span>
          <span class="active">Excerpt / Hook</span>
        </div>
        <div class="p-card">
          <div class="p-row"><span>Truncate by</span><span class="p-pill">First 2 Paragraphs</span></div>
          <div class="p-row"><span>Append "..." when truncated</span><span class="p-switch"></span></div>
          <div class="p-row"><span>Strip tracking params (?s=20)</span><span class="p-switch"></span></div>
          <div>
            <div style="font-size:12px;color:#71767b;margin-bottom:4px;">Link prefix</div>
            <div class="p-chips">
              <span class="p-chip active">None</span>
              <span class="p-chip">来源：</span>
              <span class="p-chip">原文：</span>
              <span class="p-chip">Source: </span>
            </div>
          </div>
        </div>
        <div class="p-preview">
          Just open-sourced a clean, ad-free Chrome extension for copying X posts.<br/><br/>
          One click copies your post text + canonical URL — with optional excerpt mode...
          <span class="url">https://x.com/tianma_if/status/2131979409171349850</span>
        </div>
      </div>
      <div class="p-foot">
        <span class="p-green">100% Local · No Watermark</span>
        <span style="color:#71767b;">GitHub</span>
      </div>
    </div>
  </div>
</body>
</html>`;

const promoTileHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${commonStyles}
  body {
    width: 440px;
    height: 280px;
    background: radial-gradient(circle at 20% 20%, #1a2c42 0%, #0b0f14 70%);
    color: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 28px;
  }
  .logo svg { width: 76px; height: 76px; display: block; margin-bottom: 12px; }
  h1 {
    margin: 0;
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  p {
    margin: 8px 0 14px;
    font-size: 14px;
    color: #94a3b8;
    line-height: 1.4;
  }
  .tag {
    padding: 5px 14px;
    border-radius: 999px;
    background: rgba(0, 186, 124, 0.16);
    border: 1px solid rgba(0, 186, 124, 0.4);
    color: #34d399;
    font-size: 12px;
    font-weight: 700;
  }
</style>
</head>
<body>
  <div class="logo">${svgIcon}</div>
  <h1>PureCopy for X</h1>
  <p>One-click post &amp; clean link copy.<br/>Excerpt mode &amp; custom templates.</p>
  <div class="tag">Zero Watermarks · Zero Ads</div>
</body>
</html>`;

function renderAsset(html, width, height, outName) {
  const tmpHtml = path.join(storeDir, `_tmp_${outName}.html`);
  const tmpPng = path.join(storeDir, `_tmp_${outName}.png`);
  const outPng = path.join(storeDir, outName);

  fs.writeFileSync(tmpHtml, html, 'utf8');
  try {
    execFileSync(
      chromeBin,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        `--window-size=${width},${height}`,
        '--force-device-scale-factor=1',
        `--screenshot=${tmpPng}`,
        `file://${tmpHtml}`,
      ],
      { stdio: 'pipe' }
    );

    // Ensure exact dimensions and 24-bit opaque RGB PNG (Chrome Web Store requirement)
    const py = `
from PIL import Image
im = Image.open(${JSON.stringify(tmpPng)}).convert("RGB")
if im.size != (${width}, ${height}):
    im = im.resize((${width}, ${height}), Image.Resampling.LANCZOS)
im.save(${JSON.stringify(outPng)}, format="PNG", optimize=True)
print("Saved", ${JSON.stringify(outName)}, im.size, im.mode)
`;
    execFileSync('python3', ['-c', py], { stdio: 'inherit' });
  } finally {
    if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
}

function frameRealScreenshot(srcPath, width, height, outName) {
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Screenshot not found: ${srcPath}`);
  }
  const outPng = path.join(storeDir, outName);
  const py = `
from PIL import Image, ImageDraw, ImageFilter

W, H = ${width}, ${height}
src = Image.open(${JSON.stringify(srcPath)}).convert("RGB")
sw, sh = src.size

# Subtle light backdrop matching macOS / X Light mode
canvas = Image.new("RGB", (W, H))
px = canvas.load()
for y in range(H):
    t = y / (H - 1)
    r = round(243 - 9 * t)
    g = round(246 - 8 * t)
    b = round(250 - 6 * t)
    for x in range(W):
        px[x, y] = (r, g, b)

target_h = H - 48
target_w = round(sw * target_h / sh)
resized = src.resize((target_w, target_h), Image.Resampling.LANCZOS)

radius = 14
mask = Image.new("L", (target_w, target_h), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, target_w - 1, target_h - 1), radius=radius, fill=255)

pad = 44
shadow = Image.new("RGBA", (target_w + pad * 2, target_h + pad * 2), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle(
    (pad, pad + 10, pad + target_w - 1, pad + target_h + 9),
    radius=radius, fill=(15, 23, 42, 46)
)
shadow = shadow.filter(ImageFilter.GaussianBlur(20))

x0 = (W - target_w) // 2
y0 = (H - target_h) // 2
out = canvas.convert("RGBA")
out.alpha_composite(shadow, (x0 - pad, y0 - pad))
out.paste(resized, (x0, y0), mask)

border = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(border).rounded_rectangle(
    (x0, y0, x0 + target_w - 1, y0 + target_h - 1),
    radius=radius, outline=(15, 23, 42, 26), width=1
)
out = Image.alpha_composite(out, border).convert("RGB")
out.save(${JSON.stringify(outPng)}, format="PNG", optimize=True)
print("Saved", ${JSON.stringify(outName)}, out.size, out.mode)
`;
  execFileSync('python3', ['-c', py], { stdio: 'inherit' });
}

renderAsset(screenshot1Html, 1280, 800, 'screenshot-1-one-click.png');
renderAsset(screenshot2Html, 1280, 800, 'screenshot-2-excerpt-mode.png');
frameRealScreenshot(path.join(rootDir, 'example.png'), 1280, 800, 'screenshot-3-context-menu.png');
renderAsset(promoTileHtml, 440, 280, 'promo-small-440x280.png');
