/**
 * 构建脚本：把 src/ 组装成可直接部署到 Cloudflare Pages 的 dist/
 * 用法：node scripts/build.mjs
 */
import { mkdir, rm, copyFile, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

const log = (m) => console.log('  ' + m);

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'content'), { recursive: true });

// 1. 课程数据
const mod = await import(pathToFileURL(path.join(src, 'content.mjs')).href);
const course = mod.default;
if (!course.chapters?.length) throw new Error('课程没有章节');
const ids = new Set();
for (const c of course.chapters) {
  if (!c.id) throw new Error('章节缺少 id: ' + c.title);
  if (ids.has(c.id)) throw new Error('章节 id 重复: ' + c.id);
  ids.add(c.id);
}
await writeFile(path.join(dist, 'content/course.json'), JSON.stringify(course), 'utf8');
log(`课程数据 content/course.json（${course.chapters.length} 章）`);

// 2. 静态资源版本号：内容变化时 URL 变化，避免浏览器/CDN 拿到旧 CSS 与 JS
const versioned = ['style.css', 'app.js', 'auth.js', 'qrcode.min.js'];
const hashes = {};
for (const f of versioned) {
  const p = path.join(src, f);
  if (!existsSync(p)) continue;
  hashes[f] = createHash('sha256').update(await readFile(p)).digest('hex').slice(0, 8);
}
let html = await readFile(path.join(src, 'index.html'), 'utf8');
for (const [f, h] of Object.entries(hashes)) {
  html = html.split('/' + f).join('/' + f + '?v=' + h);
}
await writeFile(path.join(dist, 'index.html'), html, 'utf8');
log('index.html（静态资源已带内容版本号）');
for (const f of versioned) {
  const from = path.join(src, f);
  if (!existsSync(from)) continue;
  await copyFile(from, path.join(dist, f));
  log(f);
}
for (const f of ['favicon.svg', 'robots.txt']) {
  const from = path.join(src, f);
  if (existsSync(from)) { await copyFile(from, path.join(dist, f)); log(f); }
}
await writeFile(path.join(dist, 'version.txt'),
  Object.entries(hashes).map(([f, h]) => f + '=' + h).join('\n') + '\n', 'utf8');
log('version.txt');

// 3. Pages Worker
const workerSrc = path.join(src, '_worker.js');
if (existsSync(workerSrc)) {
  await copyFile(workerSrc, path.join(dist, '_worker.js'));
  log('_worker.js（/api/* 边缘接口 + SPA 回退）');
}

console.log(`\n✓ 构建完成 → ${path.relative(root, dist)}/`);
