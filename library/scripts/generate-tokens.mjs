#!/usr/bin/env node
/**
 * 由 spec/token-lock.json 生成 src/styles/tokens/*.css（禁止手改生成结果）。
 * 输出：color.css / typography.css / shape.css / motion.css / elevation.css / state.css
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const libRoot = path.resolve(__dirname, '..');
const lockPath = path.join(libRoot, 'spec', 'token-lock.json');
const outDir = path.join(libRoot, 'src', 'styles', 'tokens');

const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
const HEADER = (src) => `/* 由 library/scripts/generate-tokens.mjs 从 spec/token-lock.json 生成，禁止手改。来源：${src} */`;

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Za-z])(\d)/g, '$1-$2').toLowerCase();
const varName = (role) => `--m3e-color-${kebab(role)}`;

fs.mkdirSync(outDir, { recursive: true });

// ============================================================================
// color.css
// ============================================================================
function colorBlock(mapping, indent = '    ') {
  return Object.entries(mapping).map(([role, hex]) => `${indent}${varName(role)}: ${hex};`).join('\n');
}

const c = lock.color;
const lines = [];
lines.push(HEADER('ColorLightTokens.kt / ColorDarkTokens.kt / ColorScheme.kt expressiveLightColorScheme() / SchemeExpressive 2025'));
lines.push('@layer m3e.tokens {');
lines.push('  :root {');
lines.push(colorBlock(c.light.standard, '    '));
lines.push('    color-scheme: light;');
lines.push('  }');
lines.push('');
lines.push('  /* 显式浅色主题 */');
lines.push('  [data-m3e-theme="light"] {');
lines.push(colorBlock(c.light.standard, '    '));
lines.push('    color-scheme: light;');
lines.push('  }');
lines.push('');
lines.push('  /* 显式深色主题 */');
lines.push('  [data-m3e-theme="dark"] {');
lines.push(colorBlock(c.dark.standard, '    '));
lines.push('    color-scheme: dark;');
lines.push('  }');
lines.push('');
lines.push('  /* 默认跟随系统深色 */');
lines.push('  @media (prefers-color-scheme: dark) {');
lines.push('    :root:not([data-m3e-theme="light"]) {');
lines.push(colorBlock(c.dark.standard, '      '));
lines.push('      color-scheme: dark;');
lines.push('    }');
lines.push('  }');

for (const contrast of ['medium', 'high']) {
  lines.push('');
  lines.push(`  /* ---------- 对比度：${contrast} ---------- */`);
  lines.push('  [data-m3e-contrast="' + contrast + '"] {');
  lines.push(colorBlock(c.light[contrast], '    '));
  lines.push('  }');
  lines.push('  [data-m3e-theme="light"][data-m3e-contrast="' + contrast + '"] {');
  lines.push(colorBlock(c.light[contrast], '    '));
  lines.push('  }');
  lines.push('  [data-m3e-theme="dark"][data-m3e-contrast="' + contrast + '"],');
  lines.push('  [data-m3e-theme="dark"] [data-m3e-contrast="' + contrast + '"] {');
  lines.push(colorBlock(c.dark[contrast], '    '));
  lines.push('  }');
  lines.push('  @media (prefers-color-scheme: dark) {');
  lines.push('    :root:not([data-m3e-theme="light"])[data-m3e-contrast="' + contrast + '"],');
  lines.push('    :root:not([data-m3e-theme="light"]) [data-m3e-contrast="' + contrast + '"] {');
  lines.push(colorBlock(c.dark[contrast], '      '));
  lines.push('    }');
  lines.push('  }');
}
lines.push('}');
fs.writeFileSync(path.join(outDir, 'color.css'), lines.join('\n') + '\n');

// ============================================================================
// typography.css
// ============================================================================
const ty = lock.typography;
const rem = (sp) => `${Number((sp / 16).toFixed(5))}rem`;
const tLines = [];
tLines.push(HEADER('TypeScaleTokens.kt / TypefaceTokens.kt（30 styles：15 baseline + 15 Emphasized）'));
tLines.push('@layer m3e.tokens {');
tLines.push('  :root {');
tLines.push("    --m3e-font-brand: 'Roboto Variable', 'Roboto', system-ui, -apple-system, 'Segoe UI', 'Noto Sans SC', sans-serif;");
tLines.push("    --m3e-font-plain: 'Roboto Variable', 'Roboto', system-ui, -apple-system, 'Segoe UI', 'Noto Sans SC', sans-serif;");
tLines.push("    --m3e-font-mono: ui-monospace, 'SFMono-Regular', Consolas, 'Cascadia Mono', monospace;");
for (const [key, v] of Object.entries(ty)) {
  const k = kebab(key);
  tLines.push(`    --m3e-type-${k}-family: var(--m3e-font-${v.font});`);
  tLines.push(`    --m3e-type-${k}-size: ${rem(v.size)};`);
  tLines.push(`    --m3e-type-${k}-line-height: ${rem(v.lineHeight)};`);
  tLines.push(`    --m3e-type-${k}-weight: ${v.weight};`);
  tLines.push(`    --m3e-type-${k}-tracking: ${v.trackingEm}em;`);
}
tLines.push('  }');
tLines.push('');
tLines.push('  /* 字体工具类：.m3e-type-<role> */');
for (const [key] of Object.entries(ty)) {
  const k = kebab(key);
  tLines.push(
    `  .m3e-type-${k} { font-family: var(--m3e-type-${k}-family); font-size: var(--m3e-type-${k}-size); line-height: var(--m3e-type-${k}-line-height); font-weight: var(--m3e-type-${k}-weight); letter-spacing: var(--m3e-type-${k}-tracking); }`,
  );
}
tLines.push('}');
fs.writeFileSync(path.join(outDir, 'typography.css'), tLines.join('\n') + '\n');

// ============================================================================
// shape.css
// ============================================================================
const sh = lock.shape;
const shapeMap = { none: 'none', extraSmall: 'xs', small: 'sm', medium: 'md', large: 'lg', largeIncreased: 'lg-increased', extraLarge: 'xl', extraLargeIncreased: 'xl-increased', extraExtraLarge: 'xxl', full: 'full' };
const sLines = [];
sLines.push(HEADER('ShapeTokens.kt（8 档 shape scale + 方向变体）'));
sLines.push('@layer m3e.tokens {');
sLines.push('  :root {');
function radius(entry) {
  if (entry.kind === 'full') return '9999px';
  if (entry.radius !== undefined) return `${entry.radius}px`;
  return '0px';
}
for (const [key, alias] of Object.entries(shapeMap)) {
  sLines.push(`    --m3e-shape-${alias}: ${radius(sh.scale[key])};`);
}
const cornerShorthand = (entry) => {
  const c = entry.corners ?? {};
  const px = (v) => `${v ?? 0}px`;
  // 物理四角顺序：top-start / top-end / bottom-end / bottom-start（对应逻辑 topStart/topEnd/bottomEnd/bottomStart；LTR 下与物理一致，RTL 通过下方工具类处理）
  return `${px(c.topStart)} ${px(c.topEnd)} ${px(c.bottomEnd)} ${px(c.bottomStart)}`;
};
for (const [key, entry] of Object.entries(sh.cornerVariants)) {
  sLines.push(`    --m3e-shape-${kebab(key)}: ${cornerShorthand(entry)};`);
}
sLines.push('  }');
sLines.push('');
sLines.push('  /* 8 档 shape scale 工具类 */');
for (const [key, alias] of Object.entries(shapeMap)) {
  sLines.push(`  .m3e-corner-${alias} { border-radius: var(--m3e-shape-${alias}); }`);
}
sLines.push('  .m3e-corner-xs-top { border-radius: var(--m3e-shape-extra-small-top); }');
sLines.push('  .m3e-corner-lg-top { border-radius: var(--m3e-shape-large-top); }');
sLines.push('  .m3e-corner-xl-top { border-radius: var(--m3e-shape-extra-large-top); }');
sLines.push('  .m3e-corner-lg-start { border-start-start-radius: var(--m3e-shape-lg); border-end-start-radius: var(--m3e-shape-lg); }');
sLines.push('  .m3e-corner-lg-end { border-start-end-radius: var(--m3e-shape-lg); border-end-end-radius: var(--m3e-shape-lg); }');
sLines.push('}');
fs.writeFileSync(path.join(outDir, 'shape.css'), sLines.join('\n') + '\n');

// ============================================================================
// motion.css
// ============================================================================
const mo = lock.motion;
const bez = (arr) => `cubic-bezier(${arr.join(', ')})`;
const mLines = [];
mLines.push(HEADER('ExpressiveMotionTokens.kt / StandardMotionTokens.kt / MotionTokens.kt / 官方 Web 弹簧换算表'));
mLines.push('@layer m3e.tokens {');
mLines.push('  :root {');
mLines.push('    /* ---- 官方 Web 弹簧换算表（spring → curve + duration） ---- */');
for (const scheme of ['expressive', 'standard']) {
  for (const kind of ['spatial', 'effects']) {
    for (const speed of ['fast', 'default', 'slow']) {
      const v = mo.web[scheme][kind][speed];
      mLines.push(`    --m3e-motion-${scheme}-${speed}-${kind}-curve: ${bez(v.curve)};`);
      mLines.push(`    --m3e-motion-${scheme}-${speed}-${kind}-duration: ${v.duration}ms;`);
    }
  }
}
mLines.push('');
mLines.push('    /* ---- 弹簧参数（JS 手势 / 可中断动画使用） ---- */');
for (const scheme of ['expressive', 'standard']) {
  for (const speed of ['fast', 'default', 'slow']) {
    for (const kind of ['spatial', 'effects']) {
      const v = mo.spring[scheme][speed][kind];
      mLines.push(`    --m3e-spring-${scheme}-${speed}-${kind}-damping: ${v.damping};`);
      mLines.push(`    --m3e-spring-${scheme}-${speed}-${kind}-stiffness: ${v.stiffness};`);
    }
  }
}
mLines.push('');
mLines.push('    /* ---- 旧 easing / duration 回退令牌 ---- */');
for (const [key, arr] of Object.entries(mo.easing.values)) {
  mLines.push(`    --m3e-ease-${kebab(key).replace('-cubic-bezier', '')}: ${bez(arr)};`);
}
for (const [key, ms] of Object.entries(mo.duration.values)) {
  mLines.push(`    --m3e-duration-${kebab(key)}: ${ms}ms;`);
}
mLines.push('');
mLines.push('    /* ---- 当前动效方案别名（默认 expressive） ---- */');
for (const speed of ['fast', 'default', 'slow']) {
  for (const kind of ['spatial', 'effects']) {
    mLines.push(`    --m3e-motion-${speed}-${kind}-curve: var(--m3e-motion-expressive-${speed}-${kind}-curve);`);
    mLines.push(`    --m3e-motion-${speed}-${kind}-duration: var(--m3e-motion-expressive-${speed}-${kind}-duration);`);
    mLines.push(`    --m3e-motion-${speed}-${kind}: var(--m3e-motion-${speed}-${kind}-duration) var(--m3e-motion-${speed}-${kind}-curve);`);
  }
}
mLines.push('  }');
mLines.push('');
mLines.push('  [data-m3e-motion="standard"] {');
for (const speed of ['fast', 'default', 'slow']) {
  for (const kind of ['spatial', 'effects']) {
    mLines.push(`    --m3e-motion-${speed}-${kind}-curve: var(--m3e-motion-standard-${speed}-${kind}-curve);`);
    mLines.push(`    --m3e-motion-${speed}-${kind}-duration: var(--m3e-motion-standard-${speed}-${kind}-duration);`);
    mLines.push(`    --m3e-motion-${speed}-${kind}: var(--m3e-motion-${speed}-${kind}-duration) var(--m3e-motion-${speed}-${kind}-curve);`);
  }
}
mLines.push('  }');
mLines.push('  [data-m3e-motion="expressive"] {');
for (const speed of ['fast', 'default', 'slow']) {
  for (const kind of ['spatial', 'effects']) {
    mLines.push(`    --m3e-motion-${speed}-${kind}-curve: var(--m3e-motion-expressive-${speed}-${kind}-curve);`);
    mLines.push(`    --m3e-motion-${speed}-${kind}-duration: var(--m3e-motion-expressive-${speed}-${kind}-duration);`);
    mLines.push(`    --m3e-motion-${speed}-${kind}: var(--m3e-motion-${speed}-${kind}-duration) var(--m3e-motion-${speed}-${kind}-curve);`);
  }
}
mLines.push('  }');
mLines.push('');
mLines.push('  /* ---- 减弱动效 ---- */');
mLines.push('  @media (prefers-reduced-motion: reduce) {');
mLines.push('    :root {');
for (const speed of ['fast', 'default', 'slow']) {
  for (const kind of ['spatial', 'effects']) {
    mLines.push(`      --m3e-motion-${speed}-${kind}-duration: 0ms;`);
    mLines.push(`      --m3e-motion-${speed}-${kind}: 0ms linear;`);
  }
}
mLines.push('    }');
mLines.push('  }');
mLines.push('  [data-m3e-reduced-motion="true"] {');
for (const speed of ['fast', 'default', 'slow']) {
  for (const kind of ['spatial', 'effects']) {
    mLines.push(`    --m3e-motion-${speed}-${kind}-duration: 0ms;`);
    mLines.push(`    --m3e-motion-${speed}-${kind}: 0ms linear;`);
  }
}
mLines.push('  }');
mLines.push('}');
fs.writeFileSync(path.join(outDir, 'motion.css'), mLines.join('\n') + '\n');

// ============================================================================
// elevation.css
// ============================================================================
const el = lock.elevation;
const SHADOWS = {
  level0: 'none',
  level1: '0 1px 2px 0 rgb(0 0 0 / 0.3), 0 1px 3px 1px rgb(0 0 0 / 0.15)',
  level2: '0 1px 2px 0 rgb(0 0 0 / 0.3), 0 2px 6px 2px rgb(0 0 0 / 0.15)',
  level3: '0 1px 3px 0 rgb(0 0 0 / 0.3), 0 4px 8px 3px rgb(0 0 0 / 0.15)',
  level4: '0 2px 3px 0 rgb(0 0 0 / 0.3), 0 6px 10px 4px rgb(0 0 0 / 0.15)',
  level5: '0 4px 4px 0 rgb(0 0 0 / 0.3), 0 8px 12px 6px rgb(0 0 0 / 0.15)',
};
const eLines = [];
eLines.push(HEADER('ElevationTokens.kt + m3.material.io/styles/elevation（Web 阴影换算）'));
eLines.push('@layer m3e.tokens {');
eLines.push('  :root {');
for (let i = 0; i <= 5; i++) {
  eLines.push(`    --m3e-elevation-${i}: ${el[`level${i}`]}px;`);
  eLines.push(`    --m3e-elevation-shadow-${i}: ${SHADOWS[`level${i}`]};`);
}
eLines.push('  }');
eLines.push('}');
fs.writeFileSync(path.join(outDir, 'elevation.css'), eLines.join('\n') + '\n');

// ============================================================================
// state.css
// ============================================================================
const st = lock.state;
const stLines = [];
stLines.push(HEADER('StateTokens.kt + m3.material.io/styles/interaction-states/overview'));
stLines.push('@layer m3e.tokens {');
stLines.push('  :root {');
stLines.push(`    --m3e-state-hover-opacity: ${st.hover};`);
stLines.push(`    --m3e-state-focus-opacity: ${st.focus};`);
stLines.push(`    --m3e-state-pressed-opacity: ${st.pressed};`);
stLines.push(`    --m3e-state-dragged-opacity: ${st.dragged};`);
stLines.push(`    --m3e-state-disabled-opacity: ${st.disabled};`);
stLines.push('    --m3e-state-disabled-container-opacity: 0.1;');
stLines.push('    --m3e-state-focus-ring-width: 3px;');
stLines.push('    --m3e-state-focus-ring-offset: 2px;');
stLines.push('  }');
stLines.push('}');
fs.writeFileSync(path.join(outDir, 'state.css'), stLines.join('\n') + '\n');

console.log('[generate-tokens] ✓ 已生成 color/typography/shape/motion/elevation/state 令牌 CSS。');
