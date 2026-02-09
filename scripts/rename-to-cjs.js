import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distElectronDir = path.join(__dirname, '../dist-electron');

fs.readdirSync(distElectronDir).forEach((file) => {
  if (file.endsWith('.js')) {
    const oldPath = path.join(distElectronDir, file);
    const newPath = path.join(distElectronDir, file.replace('.js', '.cjs'));
    fs.renameSync(oldPath, newPath);
    console.log(`Renamed: ${file} -> ${file.replace('.js', '.cjs')}`);
  }
});

console.log('All .js files in dist-electron renamed to .cjs');
