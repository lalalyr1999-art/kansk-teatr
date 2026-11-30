import { spawnSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join } from 'node:path';

const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
  env: { ...process.env, GITHUB_PAGES: '1' },
  stdio: 'inherit'
});
if (result.status !== 0) process.exit(result.status || 1);

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const prefix = '/kansk-teatr/';
const extensions = new Set(['.html', '.js', '.css', '.json', '.xml', '.webmanifest']);
let changedFiles = 0;

async function processDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await processDirectory(path);
      continue;
    }
    if (!extensions.has(extname(entry.name))) continue;
    const original = await readFile(path, 'utf8');
    const updated = original
      .replace(/(["'`])\/(?!\/|kansk-teatr\/)/g, (_, quote) => `${quote}${prefix}`)
      .replace(/url\(\/(?!\/|kansk-teatr\/)/g, `url(${prefix}`);
    if (updated !== original) {
      await writeFile(path, updated, 'utf8');
      changedFiles += 1;
    }
  }
}

await processDirectory(dist);
console.log(`GitHub Pages paths prepared in ${changedFiles} files.`);
