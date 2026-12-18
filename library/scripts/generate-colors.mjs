#!/usr/bin/env node
/**
 * 生成 medium / high 对比度配色并合并进 spec/token-lock.json。
 *
 * - standard：保持 Compose 1.5.0 官方令牌（extract-official.mjs 锁定）。
 * - medium / high：使用官方 @material/material-color-utilities@0.4.0 的
 *   SchemeExpressive（SpecVersion 2025, Platform phone），
 *   seed = #6750A4（Compose 默认调色板种子），contrastLevel = 0.5 / 1.0。
 * - 逐角色输出 48 个颜色到 lock.color.{light,dark}.{medium,high}，并记录生成元数据与 standard 差异。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const libRoot = path.resolve(__dirname, '..');
const lockPath = path.join(libRoot, 'spec', 'token-lock.json');

// 0.4.0 的部分 ESM 相对导入缺少 .js 后缀，原生 Node 无法直接解析；
// 这里用 esbuild 即时打包成单文件后再导入，不修改 node_modules。
async function loadMcu() {
  const result = await build({
    stdin: {
      contents: "export { Hct, SchemeExpressive, MaterialDynamicColors } from '@material/material-color-utilities';",
      resolveDir: libRoot,
      loader: 'js',
    },
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    mainFields: ['module', 'main'],
    write: false,
    logLevel: 'silent',
  });
  const tmpFile = path.join(os.tmpdir(), `m3e-mcu-${process.pid}-${Date.now()}.mjs`);
  fs.writeFileSync(tmpFile, result.outputFiles[0].text);
  try {
    return await import(pathToFileURL(tmpFile).href);
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
}

const { Hct, SchemeExpressive, MaterialDynamicColors } = await loadMcu();

if (!fs.existsSync(lockPath)) {
  console.error('[generate-colors] 缺少 spec/token-lock.json，请先运行 extract-official.mjs --write');
  process.exit(1);
}

const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
const SEED = 0xff6750a4;
const SEED_LABEL = '#6750A4';

const ROLES = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer', 'inversePrimary',
  'primaryFixed', 'primaryFixedDim', 'onPrimaryFixed', 'onPrimaryFixedVariant',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer',
  'secondaryFixed', 'secondaryFixedDim', 'onSecondaryFixed', 'onSecondaryFixedVariant',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer',
  'tertiaryFixed', 'tertiaryFixedDim', 'onTertiaryFixed', 'onTertiaryFixedVariant',
  'error', 'onError', 'errorContainer', 'onErrorContainer',
  'background', 'onBackground', 'surface', 'onSurface', 'surfaceVariant', 'onSurfaceVariant',
  'surfaceTint', 'inverseSurface', 'inverseOnSurface', 'outline', 'outlineVariant', 'scrim',
  'surfaceDim', 'surfaceBright', 'surfaceContainerLowest', 'surfaceContainerLow',
  'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest',
];

const argbToHex = (argb) => '#' + (argb & 0xffffff).toString(16).padStart(6, '0').toUpperCase();

const source = Hct.fromInt(SEED);
const levels = { medium: 0.5, high: 1.0 };

lock.colorGeneration = {
  tool: '@material/material-color-utilities@0.4.0',
  scheme: 'SchemeExpressive',
  specVersion: '2025',
  platform: 'phone',
  seed: SEED_LABEL,
  seedHct: { hue: Number(source.hue.toFixed(2)), chroma: Number(source.chroma.toFixed(2)), tone: Number(source.tone.toFixed(2)) },
  levels,
  note: 'standard 取自 Compose 1.5.0 源码（含 expressiveLightColorScheme 覆盖）；medium/high 由官方算法在相同 seed 下生成；切换对比度时调色板色相保持一致。',
};

for (const isDark of [false, true]) {
  const themeKey = isDark ? 'dark' : 'light';
  lock.color[themeKey] ||= {};
  for (const [name, level] of Object.entries(levels)) {
    const scheme = new SchemeExpressive(source, isDark, level, '2025', 'phone');
    const values = {};
    for (const role of ROLES) {
      const dc = MaterialDynamicColors[role];
      if (!dc) throw new Error(`MaterialDynamicColors 缺少角色：${role}`);
      values[role] = argbToHex(dc.getArgb(scheme));
    }
    lock.color[themeKey][name] = values;
  }
}

fs.writeFileSync(lockPath, JSON.stringify(lock, null, 1) + '\n');
console.log('[generate-colors] ✓ 已生成 light/dark × medium/high 共 4 套配色（SchemeExpressive / Spec 2025 / phone）。');
