import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const svgPath = path.join(__dirname, 'icon.svg');
const outDir = path.join(rootDir, 'extension', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const chromePaths = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  'google-chrome',
  'chromium',
];

const chromeBin = chromePaths.find((p) => (p.startsWith('/') ? fs.existsSync(p) : false));
if (!chromeBin) {
  throw new Error('Google Chrome binary not found for SVG -> PNG rendering');
}

const svgContent = fs.readFileSync(svgPath, 'utf8');
const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: transparent; overflow: hidden; }
  svg { width: 100%; height: 100%; display: block; }
</style>
</head>
<body>${svgContent}</body>
</html>`;

const tmpHtml = path.join(outDir, '_icon_render.html');
const tmpHighRes = path.join(outDir, '_icon_512.png');
fs.writeFileSync(tmpHtml, html, 'utf8');

try {
  execFileSync(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--default-background-color=00000000',
      '--window-size=512,512',
      '--force-device-scale-factor=1',
      `--screenshot=${tmpHighRes}`,
      `file://${tmpHtml}`,
    ],
    { stdio: 'pipe' }
  );

  // Downsample cleanly with Pillow LANCZOS to 16, 32, 48, 128
  const pyScript = `
from PIL import Image
import os

src = Image.open(${JSON.stringify(tmpHighRes)}).convert("RGBA")
out_dir = ${JSON.stringify(outDir)}

for size in (16, 32, 48, 128):
    # For small toolbar icons (16/32), crop tightly around the 824x824 tile so it reads crisp in toolbars
    if size <= 32:
        box = (40, 40, 472, 472)
        cropped = src.crop(box)
        img = cropped.resize((size, size), Image.Resampling.LANCZOS)
    else:
        img = src.resize((size, size), Image.Resampling.LANCZOS)
    img.save(os.path.join(out_dir, f"icon{size}.png"), optimize=True)
    print(f"Generated icon{size}.png ({img.size})")
`;
  execFileSync('python3', ['-c', pyScript], { stdio: 'inherit' });
} finally {
  if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
  if (fs.existsSync(tmpHighRes)) fs.unlinkSync(tmpHighRes);
}
