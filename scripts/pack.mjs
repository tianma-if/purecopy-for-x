import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const extDir = path.join(rootDir, 'extension');
const distDir = path.join(rootDir, 'dist');

const manifest = JSON.parse(fs.readFileSync(path.join(extDir, 'manifest.json'), 'utf8'));
const zipName = `purecopy-for-x-v${manifest.version}.zip`;
const zipPath = path.join(distDir, zipName);

fs.mkdirSync(distDir, { recursive: true });
if (fs.existsSync(zipPath)) {
  fs.unlinkSync(zipPath);
}

execFileSync('zip', ['-r', '-q', zipPath, '.', '-x', '*.DS_Store', '*__MACOSX*'], {
  cwd: extDir,
  stdio: 'inherit',
});

const stat = fs.statSync(zipPath);
console.log(`Packed ${zipPath} (${(stat.size / 1024).toFixed(1)} KB)`);
