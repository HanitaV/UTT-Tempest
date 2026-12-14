import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const pdfName = 'UTT-Tempest-370-Cau-Triet-Hoc-Mac-Lenin.pdf';
const src = path.join(rootDir, pdfName);
const dest = path.join(rootDir, 'dist', pdfName);

if (fs.existsSync(src) && fs.existsSync(path.join(rootDir, 'dist'))) {
  fs.copyFileSync(src, dest);
  console.log(`[UTT Tempest] Copied ${pdfName} -> dist/`);
}
