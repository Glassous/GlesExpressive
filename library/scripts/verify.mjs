#!/usr/bin/env node
/**
 * 库校验脚本：
 * 1. token-lock 与官方源码一致性（调用 extract-official.mjs 校验模式）
 * 2. 令牌 CSS 与 token-lock 数值一致性（形状/颜色/字体/动效/高度/状态）
 * 3. 36 个官方组件覆盖度（components.json、CSS/JS/演示页齐全）
 * 4. 组件 CSS 无硬编码颜色、无 RTL 物理属性违规、全部被入口引入
 * 5. 关键尺寸抽样断言、字体资源存在、行为已注册
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const libRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(libRoot, '..');
const stylesDir = path.join(libRoot, 'src', 'styles');
const lock = JSON.parse(fs.readFileSync(path.join(libRoot, 'spec', 'token-lock.json'), 'utf8'));
const componentsSpec = JSON.parse(fs.readFileSync(path.join(libRoot, 'spec', 'components.json'), 'utf8'));

const failures = [];
const fail = (msg) => failures.push(msg);
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const read = (p) => fs.readFileSync(p, 'utf8');

// ---------------------------------------------------------------------------
// 1. 官方源码令牌校验
// ---------------------------------------------------------------------------
const extract = spawnSync(process.execPath, [path.join(__dirname, 'extract-official.mjs')], { encoding: 'utf8' });
if (extract.status !== 0) {
  fail(`extract-official 校验失败：${extract.stderr || extract.stdout}`);
} else {
  console.log('[verify] 1/6 官方令牌锁校验通过');
}

// ---------------------------------------------------------------------------
// 2. 令牌 CSS 与 token-lock 一致性
// ---------------------------------------------------------------------------
const parseVars = (css) => {
  const map = new Map();
  const re = /(--m3e-[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(css))) map.set(m[1], m[2].trim());
  return map;
};

// 形状
{
  const css = parseVars(read(path.join(stylesDir, 'tokens', 'shape.css')));
  const alias = { none: 'none', extraSmall: 'xs', small: 'sm', medium: 'md', large: 'lg', largeIncreased: 'lg-increased', extraLarge: 'xl', extraLargeIncreased: 'xl-increased', extraExtraLarge: 'xxl', full: 'full' };
  for (const [key, name] of Object.entries(alias)) {
    const entry = lock.shape.scale[key];
    const expected = entry.kind === 'full' ? '9999px' : `${entry.radius}px`;
    const actual = css.get(`--m3e-shape-${name}`);
    if (actual !== expected) fail(`形状令牌 --m3e-shape-${name} 期望 ${expected}，实际 ${actual}`);
  }
  for (const [key, entry] of Object.entries(lock.shape.cornerVariants)) {
    const c = entry.corners;
    const expected = `${c.topStart}px ${c.topEnd}px ${c.bottomEnd}px ${c.bottomStart}px`;
    const actual = css.get(`--m3e-shape-${kebab(key)}`);
    if (actual !== expected) fail(`形状令牌 --m3e-shape-${kebab(key)} 期望 ${expected}，实际 ${actual}`);
  }
}

// 颜色（:root 首个块 = light standard）
{
  const raw = read(path.join(stylesDir, 'tokens', 'color.css'));
  const rootBlock = raw.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
  const css = parseVars(rootBlock);
  const standard = lock.color.light.standard;
  let checked = 0;
  for (const [key, hex] of Object.entries(standard)) {
    const name = `--m3e-color-${kebab(key)}`;
    const actual = css.get(name);
    if (!actual) fail(`缺少颜色令牌 ${name}`);
    else if (actual.toLowerCase() !== String(hex).toLowerCase()) fail(`颜色令牌 ${name} 期望 ${hex}，实际 ${actual}`);
    checked += 1;
  }
  if (checked < 40) fail(`light.standard 颜色角色数量异常：${checked}`);
}

// 字体
{
  const css = parseVars(read(path.join(stylesDir, 'tokens', 'typography.css')));
  const rem = (px) => {
    const v = px / 16;
    return `${Number.isInteger(v) ? v : parseFloat(v.toFixed(5))}rem`;
  };
  for (const [key, t] of Object.entries(lock.typography)) {
    const name = kebab(key);
    const checks = [
      [`--m3e-type-${name}-size`, rem(t.size)],
      [`--m3e-type-${name}-line-height`, rem(t.lineHeight)],
      [`--m3e-type-${name}-weight`, String(t.weight)],
      [`--m3e-type-${name}-tracking`, `${parseFloat(t.trackingEm.toFixed(6))}em`],
    ];
    for (const [varName, expected] of checks) {
      const actual = css.get(varName);
      if (actual !== expected) fail(`字体令牌 ${varName} 期望 ${expected}，实际 ${actual}`);
    }
    const fam = css.get(`--m3e-type-${name}-family`);
    const expectedFam = t.font === 'brand' ? 'var(--m3e-font-brand)' : 'var(--m3e-font-plain)';
    if (fam !== expectedFam) fail(`字体令牌 --m3e-type-${name}-family 期望 ${expectedFam}，实际 ${fam}`);
  }
}

// 动效（官方 Web 换算表）
{
  const css = parseVars(read(path.join(stylesDir, 'tokens', 'motion.css')));
  for (const scheme of ['expressive', 'standard']) {
    for (const kind of ['spatial', 'effects']) {
      for (const speed of ['fast', 'default', 'slow']) {
        const entry = lock.motion.web[scheme][kind][speed];
        const curveName = `--m3e-motion-${scheme}-${speed}-${kind}-curve`;
        const durationName = `--m3e-motion-${scheme}-${speed}-${kind}-duration`;
        const expectedCurve = `cubic-bezier(${entry.curve.join(', ')})`;
        const expectedDuration = `${entry.duration}ms`;
        if (css.get(curveName) !== expectedCurve) fail(`动效令牌 ${curveName} 期望 ${expectedCurve}，实际 ${css.get(curveName)}`);
        if (css.get(durationName) !== expectedDuration) fail(`动效令牌 ${durationName} 期望 ${expectedDuration}，实际 ${css.get(durationName)}`);
      }
    }
  }
}

// 高度 / 状态
{
  const elev = parseVars(read(path.join(stylesDir, 'tokens', 'elevation.css')));
  for (let i = 0; i <= 5; i += 1) {
    const expected = `${lock.elevation[`level${i}`]}px`;
    if (elev.get(`--m3e-elevation-${i}`) !== expected) fail(`高度令牌 --m3e-elevation-${i} 期望 ${expected}，实际 ${elev.get(`--m3e-elevation-${i}`)}`);
  }
  const state = parseVars(read(path.join(stylesDir, 'tokens', 'state.css')));
  for (const key of ['hover', 'focus', 'pressed', 'dragged', 'disabled']) {
    if (state.get(`--m3e-state-${key}-opacity`) !== String(lock.state[key])) {
      fail(`状态令牌 --m3e-state-${key}-opacity 期望 ${lock.state[key]}，实际 ${state.get(`--m3e-state-${key}-opacity`)}`);
    }
  }
}
console.log('[verify] 2/6 令牌 CSS 与 token-lock 一致');

// ---------------------------------------------------------------------------
// 3. 36 组件覆盖度
// ---------------------------------------------------------------------------
const collectImports = (entryFile) => {
  const seen = new Set();
  const walk = (file) => {
    const abs = path.resolve(stylesDir, file);
    if (seen.has(abs) || !fs.existsSync(abs)) return;
    seen.add(abs);
    const raw = read(abs);
    for (const m of raw.matchAll(/^\s*@import\s+['"](.+?)['"]\s*;/gm)) walk(path.resolve(path.dirname(abs), m[1]));
  };
  walk(entryFile);
  return seen;
};
const coreImported = collectImports('index.css');
const legacyImported = collectImports('legacy.css');

if (componentsSpec.components.length !== 36) fail(`components.json 应恰好 36 条，实际 ${componentsSpec.components.length}`);
if (componentsSpec.total !== 36) fail('components.json total 字段应为 36');

const registered = new Set();
{
  const dir = path.join(libRoot, 'src', 'behaviors');
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.ts')) continue;
    const raw = read(path.join(dir, file));
    for (const m of raw.matchAll(/registerBehavior\(\s*['"]([a-z0-9-]+)['"]/g)) registered.add(m[1]);
  }
}
const tokenKeys = new Set(Object.keys(lock.componentTokens ?? {}).map((k) => `${k}.kt`));
const ids = new Set();
for (const c of componentsSpec.components) {
  for (const field of ['id', 'category', 'name_zh', 'name_en', 'status', 'specUrl', 'demoRoute']) {
    if (!c[field]) fail(`组件 ${c.id ?? '(unknown)'} 缺少字段 ${field}`);
  }
  if (ids.has(c.id)) fail(`组件 id 重复：${c.id}`);
  ids.add(c.id);
  if (!/^https:\/\/m3\.material\.io\/components\//.test(c.specUrl)) fail(`组件 ${c.id} 官方规范 URL 非法：${c.specUrl}`);
  if (!['核心', '核心+Legacy', 'Legacy', '核心（设计规范）'].includes(c.status)) fail(`组件 ${c.id} status 非法：${c.status}`);

  const hasCore = c.status.includes('核心');
  let coreCssCount = 0;
  let legacyCssCount = 0;
  for (const rel of c.css ?? []) {
    const abs = path.join(stylesDir, rel);
    if (!fs.existsSync(abs)) {
      fail(`组件 ${c.id} 的 CSS 文件不存在：${rel}`);
      continue;
    }
    if (coreImported.has(abs)) coreCssCount += 1;
    if (legacyImported.has(abs)) legacyCssCount += 1;
  }
  if (hasCore && coreCssCount === 0) fail(`组件 ${c.id} 无核心 CSS 被 index.css 引入`);
  if (c.status === 'Legacy' && legacyCssCount === 0) fail(`Legacy 组件 ${c.id} 无 CSS 被 legacy.css 引入`);
  if (c.migration?.legacyCss) {
    for (const rel of String(c.migration.legacyCss).split(/[、,，\s]+/).filter(Boolean)) {
      const abs = path.join(stylesDir, rel);
      if (!fs.existsSync(abs)) fail(`组件 ${c.id} migration.legacyCss 不存在：${rel}`);
      if (!legacyImported.has(abs)) fail(`组件 ${c.id} migration.legacyCss 未被 legacy.css 引入：${rel}`);
    }
  }
  for (const behavior of c.js ?? []) {
    if (!registered.has(behavior)) fail(`组件 ${c.id} 引用的行为未注册：${behavior}`);
  }
  const apis = c.composeApis ?? [];
  if (hasCore && apis.length > 0) {
    if (!c.tokenSources || c.tokenSources.length === 0) fail(`组件 ${c.id} 缺少 tokenSources`);
    for (const src of c.tokenSources ?? []) {
      if (!tokenKeys.has(src)) fail(`组件 ${c.id} tokenSource 不在 token-lock 中：${src}`);
    }
  }
  if (!c.webNotes) fail(`组件 ${c.id} 缺少 webNotes`);
  if (c.demoRoute !== `/components/${c.id}`) fail(`组件 ${c.id} demoRoute 期望 /components/${c.id}`);
}
// 允许的官方目录全集
const expectedIds = ['button-groups', 'buttons', 'extended-fabs', 'fab-menu', 'fabs', 'icon-buttons', 'segmented-buttons', 'split-buttons', 'date-pickers', 'time-pickers', 'loading-indicator', 'progress-indicators', 'navigation-bar', 'navigation-drawer', 'navigation-rail', 'bottom-sheets', 'side-sheets', 'app-bars', 'badges', 'cards', 'carousel', 'checkbox', 'chips', 'dialogs', 'divider', 'lists', 'menus', 'radio-button', 'search', 'sliders', 'snackbar', 'switch', 'tabs', 'text-fields', 'toolbars', 'tooltips'];
for (const id of expectedIds) if (!ids.has(id)) fail(`缺少官方组件目录：${id}`);
for (const id of ids) if (!expectedIds.includes(id)) fail(`components.json 含非官方组件目录：${id}`);

// 演示站页面存在性（构建前也需要通过：页面文件应随仓库存在）
for (const id of expectedIds) {
  const page = path.join(repoRoot, 'demo', 'src', 'pages', 'components', `${id}.vue`);
  if (!fs.existsSync(page)) fail(`缺少演示页：demo/src/pages/components/${id}.vue`);
}
console.log(`[verify] 3/6 36 组件覆盖与溯源字段检查完成（注册行为 ${registered.size} 个）`);

// ---------------------------------------------------------------------------
// 4. CSS 卫生：无硬编码颜色、无 RTL 物理属性、目录文件全部被入口引入
// ---------------------------------------------------------------------------
const colorRe = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
const physRe = /\b(padding|margin|border)-(left|right)\b|\btext-align\s*:\s*(left|right)\b|\bfloat\s*:\s*(left|right)\b/;
for (const [dirName, imported] of [['components', coreImported], ['legacy', legacyImported]]) {
  const dir = path.join(stylesDir, dirName);
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.css')) continue;
    const abs = path.join(dir, file);
    const rel = `${dirName}/${file}`;
    if (!imported.has(abs)) fail(`${rel} 未被入口 CSS 引入`);
    const raw = read(abs).replace(/\/\*[\s\S]*?\*\//g, '');
    raw.split(/\r?\n/).forEach((line, i) => {
      if (colorRe.test(line)) fail(`${rel}:${i + 1} 存在硬编码颜色：${line.trim()}`);
      if (physRe.test(line)) fail(`${rel}:${i + 1} 存在 RTL 不安全的物理属性：${line.trim()}`);
    });
  }
}
console.log('[verify] 4/6 CSS 卫生检查完成');

// ---------------------------------------------------------------------------
// 5. 关键尺寸抽样断言（直接读取组件 CSS 源文件）
// ---------------------------------------------------------------------------
const cssOf = (rel) => read(path.join(stylesDir, rel));
const dimensionChecks = [
  ['components/button.css', ['--m3e-btn-height: 32px', '--m3e-btn-height: 40px', '--m3e-btn-height: 56px', '--m3e-btn-height: 96px', '--m3e-btn-height: 136px']],
  ['components/icon-button.css', ['--m3e-ib-size: 32px', '--m3e-ib-size: 40px', '--m3e-ib-size: 56px', '--m3e-ib-size: 96px', '--m3e-ib-size: 136px']],
  ['components/fab.css', ['--m3e-fab-size: 56px', '--m3e-fab-size: 80px', '--m3e-fab-size: 96px']],
  ['components/extended-fab.css', ['--m3e-ext-fab-height: 56px', '--m3e-ext-fab-height: 80px', '--m3e-ext-fab-height: 96px']],
  ['components/checkbox.css', ['width: 18px', 'height: 18px', 'border: 2px solid']],
  ['components/radio.css', ['width: 20px', 'height: 20px']],
  ['components/switch.css', ['width: 52px', 'height: 32px', 'width: 16px', 'width: 24px', 'width: 28px']],
  ['components/slider.css', ['height: 44px', 'height: 16px', 'width: 4px']],
  ['components/chip.css', ['--m3e-chip-height: 32px']],
  ['components/text-field.css', ['min-height: 56px', '--m3e-tf-indicator-focus-width: 2px']],
  ['components/snackbar.css', ['min-height: 48px', 'min-height: 68px']],
  ['components/tabs.css', ['min-height: 48px', 'height: 3px']],
  ['components/badge.css', ['min-width: 6px', 'min-width: 16px']],
  ['components/divider.css', ['1px']],
  ['components/loading-indicator.css', ['--m3e-loading-size: 48px', '--m3e-loading-active: 38px']],
  ['components/dialog.css', ['--m3e-shape-xl', '--m3e-elevation-shadow-3']],
  ['components/navigation-bar.css', ['height: 64px', 'height: 80px', 'width: 64px', 'height: 32px']],
  ['components/navigation-rail.css', ['--m3e-rail-width: 96px', '--m3e-rail-width: 80px', '--m3e-rail-width: 280px']],
  ['components/app-bar.css', ['min-height: 136px', 'min-height: 112px', 'min-height: 152px', 'min-height: 120px']],
  ['components/toolbar.css', ['height: 64px']],
  ['components/date-picker.css', ['width: 360px', 'height: 568px', 'width: 328px', 'min-height: 512px', 'min-height: 120px']],
  ['components/time-picker.css', ['--m3e-tp-dial: 256px', '--m3e-tp-field-h: 80px', 'width: 360px']],
  ['components/card.css', ['gap: 8px', 'padding: 16px', 'var(--m3e-shape-md)']],
  ['components/list.css', ['min-height: 56px', 'min-height: 72px', 'min-height: 88px']],
];
for (const [rel, needles] of dimensionChecks) {
  const css = cssOf(rel);
  for (const needle of needles) {
    if (!css.includes(needle)) fail(`尺寸断言失败：${rel} 缺少 “${needle}”`);
  }
}
console.log('[verify] 5/6 关键尺寸断言完成');

// ---------------------------------------------------------------------------
// 6. 字体与构建产物前置检查
// ---------------------------------------------------------------------------
for (const font of ['Roboto-Variable.ttf', 'MaterialSymbolsOutlined.ttf', 'Roboto-OFL.txt', 'MaterialSymbols-LICENSE.txt']) {
  if (!fs.existsSync(path.join(libRoot, 'src', 'assets', 'fonts', font))) fail(`缺少字体资源：${font}`);
}
console.log('[verify] 6/6 字体资源检查完成');

if (failures.length) {
  console.error(`\n[verify] 失败 ${failures.length} 项：`);
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}
console.log('\n[verify] 全部通过 ✓（36/36 组件覆盖）');
