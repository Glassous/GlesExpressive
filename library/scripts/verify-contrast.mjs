#!/usr/bin/env node
/**
 * 对比度校验：6 套配色（light/dark × standard/medium/high）全部语义配对检查。
 * 生成 library/spec/contrast-report.json，失败时退出码 1。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const libRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lock = JSON.parse(fs.readFileSync(path.join(libRoot, 'spec', 'token-lock.json'), 'utf8'));

const toLinear = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (fg, bg) => {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// [前景角色, 背景角色, 最低阈值, 用途说明]
const PAIRS = [
  ['primary', 'onPrimary', 4.5, '填充按钮/选中态文字'],
  ['primaryContainer', 'onPrimaryContainer', 4.5, '主容器（tonal）文字'],
  ['secondary', 'onSecondary', 4.5, '次强调文字'],
  ['secondaryContainer', 'onSecondaryContainer', 4.5, '导航指示器/选中项文字'],
  ['tertiary', 'onTertiary', 4.5, '第三强调文字'],
  ['tertiaryContainer', 'onTertiaryContainer', 4.5, 'Menu 选中项/第三容器文字'],
  ['error', 'onError', 4.5, '错误按钮文字'],
  ['errorContainer', 'onErrorContainer', 4.5, '错误容器文字'],
  ['surface', 'onSurface', 4.5, '正文/标题'],
  ['surface', 'onSurfaceVariant', 4.5, '次级文字'],
  ['surfaceContainerLow', 'onSurface', 4.5, '低层容器文字'],
  ['surfaceContainer', 'onSurface', 4.5, '标准容器文字（导航栏/菜单）'],
  ['surfaceContainerHigh', 'onSurface', 4.5, '高容器文字（对话框/搜索栏）'],
  ['surfaceContainerHighest', 'onSurface', 4.5, '最高容器文字（文本域/卡片）'],
  ['surfaceContainerLow', 'onSurfaceVariant', 4.5, '低层容器次级文字'],
  ['surfaceContainer', 'onSurfaceVariant', 4.5, '标准容器次级文字'],
  ['surfaceContainerHigh', 'onSurfaceVariant', 4.5, '高容器次级文字'],
  ['surfaceContainerHighest', 'onSurfaceVariant', 4.5, '最高容器次级文字'],
  ['inverseSurface', 'inverseOnSurface', 4.5, 'Snackbar/Tooltip 文字'],
  ['inverseSurface', 'inversePrimary', 4.5, 'Snackbar 动作文字'],
  ['surface', 'outline', 3.0, '边框/非文本图形'],
  ['surface', 'primary', 3.0, '图标/指示条（非文本）'],
  ['surface', 'secondary', 3.0, '图标/焦点环'],
  ['surface', 'error', 3.0, '错误指示'],
];

const schemes = {};
for (const theme of ['light', 'dark']) {
  for (const contrastLevel of ['standard', 'medium', 'high']) {
    schemes[`${theme}-${contrastLevel}`] = lock.color[theme][contrastLevel];
  }
}

let total = 0;
let passed = 0;
const failures = [];
const report = {
  generatedAt: new Date().toISOString(),
  source: 'androidx.compose.material3:material3:1.5.0 (ColorLightTokens/ColorDarkTokens/expressive schemes) + SchemeExpressive(Hct.fromInt(0xFF6750A4))',
  wcag: { normalText: 4.5, largeText: 3.0, nonText: 3.0 },
  schemes: {},
};

for (const [schemeName, palette] of Object.entries(schemes)) {
  const entries = [];
  for (const [fg, bg, threshold, usage] of PAIRS) {
    const fgHex = palette[fg];
    const bgHex = palette[bg];
    if (!fgHex || !bgHex) {
      failures.push({ scheme: schemeName, pair: `${kebab(fg)} / ${kebab(bg)}`, error: 'missing color role' });
      continue;
    }
    const ratio = Number(contrast(fgHex, bgHex).toFixed(2));
    const pass = ratio >= threshold;
    total += 1;
    if (pass) passed += 1;
    else failures.push({ scheme: schemeName, pair: `${kebab(fg)} / ${kebab(bg)}`, ratio, threshold });
    entries.push({
      pair: `${kebab(fg)} / ${kebab(bg)}`,
      foreground: fgHex,
      background: bgHex,
      ratio,
      threshold,
      pass,
      usage,
    });
  }
  const minRatio = Math.min(...entries.filter((e) => e.threshold >= 4.5).map((e) => e.ratio));
  report.schemes[schemeName] = { minTextRatio: minRatio, entries };
}

report.summary = {
  schemes: Object.keys(schemes).length,
  pairsPerScheme: PAIRS.length,
  total,
  passed,
  failed: failures.length,
  failures,
};

const outFile = path.join(libRoot, 'spec', 'contrast-report.json');
fs.writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n');

console.log(`[verify-contrast] 方案 ${report.summary.schemes} × 配对 ${PAIRS.length} = ${total} 项，通过 ${passed}，失败 ${failures.length}`);
for (const [name, data] of Object.entries(report.schemes)) {
  console.log(`  - ${name.padEnd(15)} 最低正文对比度 ${data.minTextRatio.toFixed(2)}:1`);
}
if (failures.length) {
  console.error('[verify-contrast] 失败项：');
  for (const f of failures) console.error('  ', JSON.stringify(f));
  process.exit(1);
}
console.log('[verify-contrast] 通过 ✓ → spec/contrast-report.json');
