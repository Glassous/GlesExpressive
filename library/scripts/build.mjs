#!/usr/bin/env node
/**
 * 构建 @gles/m3e：
 * 1. 拼接 CSS（按 @import 顺序内联，重写字体相对路径）
 * 2. 复制字体到 dist/fonts
 * 3. esbuild 打包行为入口（ESM，压缩）
 * 4. tsc 生成 .d.ts 到 dist/types
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const libRoot = path.resolve(__dirname, '..');
const srcDir = path.join(libRoot, 'src');
const stylesDir = path.join(srcDir, 'styles');
const distDir = path.join(libRoot, 'dist');

function inlineCss(file, seen = new Set()) {
  const abs = path.resolve(file);
  if (seen.has(abs)) return '';
  seen.add(abs);
  const raw = fs.readFileSync(abs, 'utf8');
  const dir = path.dirname(abs);
  const out = [];
  for (const line of raw.split(/\r?\n/)) {
    const importMatch = line.match(/^\s*@import\s+['"](.+?)['"]\s*;\s*$/);
    if (importMatch) {
      const target = path.resolve(dir, importMatch[1]);
      out.push(inlineCss(target, seen));
      continue;
    }
    out.push(line);
  }
  return out.join('\n');
}

function rewriteFontUrls(css) {
  return css
    .replace(/url\((['"]?)\.\.\/assets\/fonts\//g, 'url($1./fonts/')
    .replace(/url\((['"]?)\.\/assets\/fonts\//g, 'url($1./fonts/');
}

function buildCss() {
  const entries = [
    ['index.css', 'm3e.css'],
    ['legacy.css', 'm3e-legacy.css'],
  ];
  for (const [entry, outName] of entries) {
    const inlined = rewriteFontUrls(inlineCss(path.join(stylesDir, entry)));
    const banner = `/* @gles/m3e — Material 3 Expressive Web 组件库（${outName}）\n * 数值基线：androidx.compose.material3:material3 1.5.0 stable + m3.material.io（2026-12）\n * 由 library/scripts/build.mjs 生成，请勿手工编辑。 */\n`;
    fs.writeFileSync(path.join(distDir, outName), banner + inlined.trimStart() + '\n');
    const kb = (Buffer.byteLength(banner + inlined) / 1024).toFixed(1);
    console.log(`[build] CSS → dist/${outName} (${kb} KB)`);
  }
}

function copyFonts() {
  const from = path.join(srcDir, 'assets', 'fonts');
  const to = path.join(distDir, 'fonts');
  fs.mkdirSync(to, { recursive: true });
  if (!fs.existsSync(from)) {
    console.warn('[build] 未找到字体目录：', from);
    return;
  }
  for (const file of fs.readdirSync(from)) {
    fs.copyFileSync(path.join(from, file), path.join(to, file));
  }
  console.log(`[build] 字体 → dist/fonts (${fs.readdirSync(to).length} 个文件)`);
}

async function buildJs() {
  const result = await build({
    entryPoints: [path.join(srcDir, 'index.ts')],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: ['es2022'],
    minify: true,
    legalComments: 'none',
    outfile: path.join(distDir, 'm3e.js'),
    logLevel: 'warning',
  });
  if (result.errors.length) {
    console.error(result.errors);
    process.exit(1);
  }
  const size = (fs.statSync(path.join(distDir, 'm3e.js')).size / 1024).toFixed(1);
  console.log(`[build] JS → dist/m3e.js (${size} KB)`);
}

function buildTypes() {
  const tscBin = path.join(libRoot, '..', 'node_modules', 'typescript', 'bin', 'tsc');
  const res = spawnSync(process.execPath, [tscBin, '-p', path.join(libRoot, 'tsconfig.json')], {
    cwd: libRoot,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    console.error('[build] 类型声明生成失败');
    process.exit(res.status ?? 1);
  }
  console.log('[build] 类型声明 → dist/types');
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });
buildCss();
copyFonts();
await buildJs();
buildTypes();
console.log('[build] 完成 ✓');
