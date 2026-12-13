// Code check: syntax of every .js file (and inline <script> blocks in .html when CHECK_HTML=1).
// Runs on GitHub for every pull request. Nothing here touches the live app.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const SKIP = new Set(['.git', 'node_modules', '.github']);
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p); else files.push(p);
  }
})('.');

let bad = 0, checked = 0;
for (const f of files) {
  const ext = extname(f).toLowerCase();
  if (ext === '.js') {
    checked++;
    try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
    catch (e) { bad++; console.error(`::error file=${f}::${String(e.stderr || e.message).trim().split('\n').slice(-3).join(' ')}`); }
  } else if (ext === '.html' && process.env.CHECK_HTML === '1') {
    const html = readFileSync(f, 'utf8');
    const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;
    let m, i = 0;
    while ((m = re.exec(html))) {
      i++;
      if (/type\s*=\s*["']?(application\/(ld\+)?json|text\/template|module)/i.test(m[1])) continue;
      checked++;
      try { new vm.Script(m[2], { filename: `${f} (inline script ${i})` }); }
      catch (e) { bad++; console.error(`::error file=${f}::inline script ${i}: ${e.message}`); }
    }
  }
}
console.log(`Checked ${checked} scripts, ${bad} with errors.`);
process.exit(bad ? 1 : 0);
