import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

async function files(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map(entry => entry.isDirectory() ? files(join(directory, entry.name), `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]));
  return groups.flat();
}

const paths = (await files('dist')).filter(path => /\.(?:js|css|woff2?|png|svg|webmanifest)$/.test(path) && path !== 'sw.js').map(path => `/${path}`).sort();
const precache = ['/', '/data/catalog.json', ...paths];
const template = await readFile('src/pwa/sw-template.js', 'utf8');
const contentHash = createHash('sha256').update(template);
for (const path of precache) contentHash.update(await readFile(path === '/' ? 'dist/index.html' : `dist${path}`));
const hash = contentHash.digest('hex').slice(0, 12);
const output = template.replace('__STATIC_CACHE__', `vfmaudio-shell-${hash}`).replace('__PRECACHE__', JSON.stringify(precache));
await writeFile('dist/sw.js', output);
console.log(`Built service worker ${hash} with ${precache.length} offline resources.`);
