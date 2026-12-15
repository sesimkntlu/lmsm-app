// Downloads the libraries listed in libs.json into docs/vendor/ and writes docs/vendor/MANIFEST.json
// (source, size and sha384 of every file). npm packages come through `npm pack`, which checks
// npm's own integrity hash. Runs on GitHub (workflow "Vendor libraries"), never in the browser.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';

const LIST = JSON.parse(readFileSync('.github/vendor/libs.json', 'utf8'));
const OUT = 'docs/vendor', TMP = '/tmp/vendor-src';
rmSync(OUT, { recursive: true, force: true }); rmSync(TMP, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
const sh = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
const sources = {};

function unpack(tgz, key) {
  const dir = join(TMP, key.replace(/[@/]/g, '_')); mkdirSync(dir, { recursive: true });
  sh('tar', ['-xzf', tgz, '-C', dir]);
  const top = readdirSync(dir)[0];                                  // usually "package"
  return join(dir, top);
}
function copy(root, files, src) {
  for (const [from, to] of Object.entries(files)) {
    const dst = join(OUT, to); mkdirSync(dirname(dst), { recursive: true });
    cpSync(join(root, from), dst, { recursive: true });
    sources[to] = src;
  }
}
for (const { pkg, files } of LIST.npm) {
  const name = sh('npm', ['pack', pkg, '--silent', '--pack-destination', TMP]).split('\n').pop();
  const integrity = sh('npm', ['view', pkg, 'dist.integrity']);
  copy(unpack(join(TMP, name), pkg), files, `npm ${pkg} (${integrity})`);
}
for (const { name, url, files } of LIST.tarball) {
  const tgz = join(TMP, name.replace(/[@/]/g, '_') + '.tgz');
  sh('curl', ['-fsSL', '--retry', '3', '-o', tgz, url]);
  copy(unpack(tgz, name), files, url);
}
for (const { url, to } of LIST.url) {
  const dst = join(OUT, to); mkdirSync(dirname(dst), { recursive: true });
  sh('curl', ['-fsSL', '--retry', '3', '-o', dst, url]); sources[to] = url;
}
for (const { pkg, content, to } of LIST.tailwind || []) {        // CSS built from one page's classes (no CDN script at run time)
  const dir = join(TMP, 'tw'); mkdirSync(dir, { recursive: true });
  sh('npm', ['init', '-y'], dir); sh('npm', ['install', '--silent', '--no-audit', '--no-fund', pkg], dir);
  writeFileSync(join(dir, 'in.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
  const dst = join(OUT, to); mkdirSync(dirname(dst), { recursive: true });
  sh(join(dir, 'node_modules', '.bin', 'tailwindcss'), ['-i', join(dir, 'in.css'), '-o', join(process.cwd(), dst), '--content', join(process.cwd(), content), '--minify'], dir);
  sources[to] = `built with ${pkg} from ${content}`;
}
const patched = {};
for (const { file, find, replace, why } of LIST.patch || []) {     // small, reviewed edits; each must match exactly once
  const p = join(OUT, file), src = readFileSync(p, 'utf8'), n = src.split(find).length - 1;
  if (n !== 1) throw new Error(`patch for ${file} matched ${n} times`);
  writeFileSync(p, src.replace(find, () => replace)); patched[file] = why;
}
const manifest = {};
(function walk(d) {
  for (const n of readdirSync(d).sort()) {
    const p = join(d, n); if (statSync(p).isDirectory()) { walk(p); continue; }
    const rel = p.slice(OUT.length + 1); if (rel === 'MANIFEST.json') continue;
    const buf = readFileSync(p);
    const src = Object.entries(sources).find(([k]) => rel === k || (k.endsWith('/') && rel.startsWith(k)));
    manifest[rel] = { bytes: buf.length, sha384: 'sha384-' + createHash('sha384').update(buf).digest('base64'), from: src ? src[1] : '?', ...(patched[rel] ? { patched: patched[rel] } : {}) };
  }
})(OUT);
writeFileSync(join(OUT, 'MANIFEST.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log(Object.keys(manifest).length + ' files in ' + OUT);
