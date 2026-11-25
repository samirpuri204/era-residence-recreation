/**
 * Static build: assembles the ERA Residence site into dist/.
 *
 * Source layout
 *   site/    page markup (one HTML file per route, already asset-localised)
 *   public/  css, js, fonts, vendor libraries, media
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const site = path.join(root, 'site');
const publicDir = path.join(root, 'public');

function rm(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, entry.name);
    const d = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

rm(dist);
fs.mkdirSync(dist, { recursive: true });

// routes: site/index.html -> dist/index.html ; site/apartments/index.html -> dist/apartments/index.html
copyDir(site, dist);
copyDir(publicDir, dist);

const count = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1),
    0,
  );

console.log(`Built ${count(dist)} files into dist/`);
