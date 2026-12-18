#!/usr/bin/env node
/**
 * 从官方 androidx.compose.material3:material3-android:1.5.0 源码提取设计令牌，
 * 生成 / 校验 spec/token-lock.json。
 *
 * 用法：
 *   node scripts/extract-official.mjs --write [--source <解压后的 sources 目录>]
 *   node scripts/extract-official.mjs            # 校验 lock 与源码一致
 *
 * 源码目录默认：%TEMP%/m3e-official/src-150
 * 源码不进入仓库；lock 文件进入仓库，供 generate-tokens.mjs / verify.mjs 使用。
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const libRoot = path.resolve(__dirname, '..');
const specDir = path.join(libRoot, 'spec');
const lockPath = path.join(specDir, 'token-lock.json');

const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const sourceArgIdx = args.indexOf('--source');
const sourceDir =
  sourceArgIdx >= 0
    ? path.resolve(args[sourceArgIdx + 1])
    : process.env.M3E_SOURCE ||
      path.join(os.tmpdir(), 'm3e-official', 'src-150');

const TOKENS = 'commonMain/androidx/compose/material3/tokens';
const M3 = 'commonMain/androidx/compose/material3';
const BASELINE = 'androidx.compose.material3:material3-android:1.5.0';

/** 官方 Web 弹簧换算表（m3.material.io/styles/motion/overview/specs，2026-12-18 核对） */
const WEB_SPRING_CURVES = {
  source: {
    specUrl: 'https://m3.material.io/styles/motion/overview/specs#e3e4f10b-6314-47b7-9051-988066081fa0',
    platform: 'web',
    note: '官方 “Web: Convert springs to curves” 换算表；用于无手势中断的 CSS 过渡。',
  },
  expressive: {
    spatial: {
      fast: { curve: [0.42, 1.67, 0.21, 0.9], duration: 350 },
      default: { curve: [0.38, 1.21, 0.22, 1.0], duration: 500 },
      slow: { curve: [0.39, 1.29, 0.35, 0.98], duration: 650 },
    },
    effects: {
      fast: { curve: [0.31, 0.94, 0.34, 1.0], duration: 150 },
      default: { curve: [0.34, 0.8, 0.34, 1.0], duration: 200 },
      slow: { curve: [0.34, 0.88, 0.34, 1.0], duration: 300 },
    },
  },
  standard: {
    spatial: {
      fast: { curve: [0.27, 1.06, 0.18, 1.0], duration: 350 },
      default: { curve: [0.27, 1.06, 0.18, 1.0], duration: 500 },
      slow: { curve: [0.27, 1.06, 0.18, 1.0], duration: 750 },
    },
    effects: {
      fast: { curve: [0.31, 0.94, 0.34, 1.0], duration: 150 },
      default: { curve: [0.34, 0.8, 0.34, 1.0], duration: 200 },
      slow: { curve: [0.34, 0.88, 0.34, 1.0], duration: 300 },
    },
  },
};

const ROLE_ORDER = [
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

const TYPE_ROLES = [
  'DisplayLarge', 'DisplayMedium', 'DisplaySmall',
  'HeadlineLarge', 'HeadlineMedium', 'HeadlineSmall',
  'TitleLarge', 'TitleMedium', 'TitleSmall',
  'BodyLarge', 'BodyMedium', 'BodySmall',
  'LabelLarge', 'LabelMedium', 'LabelSmall',
];

const CORE_TOKEN_FILES = new Set([
  'PaletteTokens.kt', 'ColorLightTokens.kt', 'ColorDarkTokens.kt', 'ColorSchemeKeyTokens.kt',
  'TypeScaleTokens.kt', 'TypographyTokens.kt', 'TypographyKeyTokens.kt', 'TypefaceTokens.kt',
  'ShapeTokens.kt', 'ShapeKeyTokens.kt', 'MotionTokens.kt', 'ExpressiveMotionTokens.kt',
  'StandardMotionTokens.kt', 'MotionSchemeKeyTokens.kt', 'ElevationTokens.kt', 'StateTokens.kt',
]);

function fail(msg) {
  console.error(`[extract-official] ${msg}`);
  process.exitCode = 1;
}

function readSource(rel) {
  const p = path.join(sourceDir, rel);
  if (!fs.existsSync(p)) throw new Error(`找不到官方源码文件：${p}`);
  return fs.readFileSync(p, 'utf8');
}

function camel(name) {
  return name.charAt(0).toLowerCase() + name.slice(1);
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Number(v).toString(16).padStart(2, '0')).join('').toUpperCase();
}

// ---------- Palette ----------
function parsePalette() {
  const src = readSource(`${TOKENS}/PaletteTokens.kt`);
  const palette = {};
  const re = /inline val (\w+): Color\s+get\(\) = Color\(red = ([^,]+), green = ([^,]+), blue = ([^)]+)\)/g;
  for (const m of src.matchAll(re)) {
    palette[m[1]] = rgbToHex(parseFloat(m[2]), parseFloat(m[3]), parseFloat(m[4]));
  }
  return palette;
}

// ---------- Color scheme ----------
function parseColorObject(file, palette) {
  const src = readSource(`${TOKENS}/${file}`);
  const map = {};
  const re = /inline val (\w+): [^\n]+\n\s*get\(\) = ([^\n]+)/g;
  for (const m of src.matchAll(re)) {
    const name = m[1];
    const ref = m[2].trim();
    let hex = null;
    if (ref.startsWith('PaletteTokens.')) hex = palette[ref.split('.')[1]];
    else if (palette[ref] !== undefined) hex = palette[ref];
    else if (/^[A-Z]\w+$/.test(ref)) hex = null; // 同文件角色引用（SurfaceTint -> Primary），稍后解析
    if (hex) map[camel(name)] = { hex, ref };
    else map[camel(name)] = { hex: null, ref };
  }
  for (const key of Object.keys(map)) {
    if (!map[key].hex && map[key].ref && map[map[key].ref]?.hex) {
      map[key].hex = map[map[key].ref].hex;
    }
  }
  return map;
}

function parseColors(palette) {
  const lightObj = parseColorObject('ColorLightTokens.kt', palette);
  const darkObj = parseColorObject('ColorDarkTokens.kt', palette);

  // expressiveLightColorScheme() 覆盖项（Compose 1.5.0 默认主题方案）
  const csSrc = readSource(`${M3}/ColorScheme.kt`);
  const block = csSrc.match(/public fun expressiveLightColorScheme\(\): ColorScheme =\s*lightColorScheme\(([\s\S]*?)\n\)/);
  const lightOverrides = {};
  if (block) {
    for (const m of block[1].matchAll(/(\w+)\s*=\s*PaletteTokens\.(\w+)/g)) {
      lightOverrides[camel(m[1])] = { hex: palette[m[2]], ref: `PaletteTokens.${m[2]}` };
    }
  }

  const build = (obj, overrides, file) => {
    const values = {};
    const sources = {};
    for (const role of ROLE_ORDER) {
      if (!obj[role]) throw new Error(`颜色角色缺失：${role}`);
      const o = overrides && overrides[role];
      values[role] = o ? o.hex : obj[role].hex;
      sources[role] = o
        ? { file: `${M3}/ColorScheme.kt`, symbol: `expressiveLightColorScheme().${role}`, ref: o.ref }
        : {
            file: `${TOKENS}/${file}`,
            symbol: `${file.replace('.kt', '')}.${role.charAt(0).toUpperCase() + role.slice(1)}`,
            palette: obj[role].ref,
          };
    }
    return { values, sources };
  };

  const light = build(lightObj, lightOverrides, 'ColorLightTokens.kt');
  const dark = build(darkObj, null, 'ColorDarkTokens.kt');
  return { light, dark };
}

// ---------- Typography ----------
function parseTypography() {
  const src = readSource(`${TOKENS}/TypeScaleTokens.kt`);
  const out = {};
  const weightMap = { WeightRegular: 400, WeightMedium: 500, WeightBold: 700 };
  const trackingNum = (raw) => parseFloat(raw.replace(/\.sp$/, ''));
  const parse = (prefix, key) => {
    const get = (prop) => {
      const re = new RegExp(`inline val ${prefix}${prop}:[^\\n]+\\n\\s*get\\(\\) = ([^\\n]+)`);
      const m = src.match(re);
      if (!m) throw new Error(`TypeScaleTokens 缺失：${prefix}${prop}`);
      return m[1].trim();
    };
    const size = parseFloat(get('Size').replace(/\.sp$/, ''));
    const lineHeight = parseFloat(get('LineHeight').replace(/\.sp$/, ''));
    const tracking = trackingNum(get('Tracking'));
    const weightRaw = get('Weight').replace('TypefaceTokens.', '');
    const fontRaw = get('Font').replace('TypefaceTokens.', '');
    out[key] = {
      size,
      lineHeight,
      weight: weightMap[weightRaw] ?? weightRaw,
      tracking,
      trackingEm: Number((tracking / size).toFixed(5)),
      font: fontRaw === 'Brand' ? 'brand' : 'plain',
      source: {
        file: `${TOKENS}/TypeScaleTokens.kt`,
        symbol: `TypeScaleTokens.${prefix}{Size,LineHeight,Weight,Tracking,Font}`,
      },
    };
  };
  for (const role of TYPE_ROLES) parse(role, camel(role));
  for (const role of TYPE_ROLES) parse(`${role}Emphasized`, camel(role) + 'Emphasized');
  return out;
}

// ---------- Shape ----------
function parseShapes() {
  const src = readSource(`${TOKENS}/ShapeTokens.kt`);
  const corner = (name, kind) => {
    const re = new RegExp(`val ${name} =\\s*RoundedCornerShape\\(([\\s\\S]*?)\\)\\n`, 'm');
    const m = src.match(re);
    if (!m) throw new Error(`ShapeTokens 缺失：${name}`);
    const body = m[1].replace(/\s+/g, ' ').trim();
    if (/^[\d.]+\.dp$/.test(body)) return { kind, radius: parseFloat(body) };
    const vals = {};
    for (const pm of body.matchAll(/(topStart|topEnd|bottomEnd|bottomStart)\s*=\s*([\d.]+)\.dp/g)) {
      vals[pm[1]] = parseFloat(pm[2]);
    }
    return { kind, corners: vals };
  };
  return {
    scale: {
      none: /val CornerNone = RectangleShape/.test(src) ? { kind: 'none', radius: 0 } : corner('CornerNone', 'none'),
      extraSmall: corner('CornerExtraSmall', 'rounded'),
      small: corner('CornerSmall', 'rounded'),
      medium: corner('CornerMedium', 'rounded'),
      large: corner('CornerLarge', 'rounded'),
      largeIncreased: corner('CornerLargeIncreased', 'rounded'),
      extraLarge: corner('CornerExtraLarge', 'rounded'),
      extraLargeIncreased: corner('CornerExtraLargeIncreased', 'rounded'),
      extraExtraLarge: corner('CornerExtraExtraLarge', 'rounded'),
      full: /val CornerFull = CircleShape/.test(src) ? { kind: 'full' } : corner('CornerFull', 'full'),
    },
    cornerVariants: {
      extraSmallTop: corner('CornerExtraSmallTop', 'rounded'),
      largeTop: corner('CornerLargeTop', 'rounded'),
      extraLargeTop: corner('CornerExtraLargeTop', 'rounded'),
      largeStart: corner('CornerLargeStart', 'rounded'),
      largeEnd: corner('CornerLargeEnd', 'rounded'),
    },
    source: { file: `${TOKENS}/ShapeTokens.kt`, symbol: 'ShapeTokens.Corner*' },
  };
}

// ---------- Motion ----------
function parseMotion() {
  const parseConsts = (file, objName) => {
    const src = readSource(`${TOKENS}/${file}`);
    const out = {};
    for (const m of src.matchAll(/const val (\w+) = ([\d.]+)f/g)) out[m[1]] = parseFloat(m[2]);
    if (Object.keys(out).length === 0) {
      for (const m of src.matchAll(/const val (\w+) = ([\d.]+)/g)) out[m[1]] = parseFloat(m[2]);
    }
    return { out, file };
  };
  const springs = (file) => {
    const { out } = parseConsts(file);
    const pick = (tier) => {
      const d = out[`Spring${tier}SpatialDamping`];
      const s = out[`Spring${tier}SpatialStiffness`];
      const de = out[`Spring${tier}EffectsDamping`];
      const se = out[`Spring${tier}EffectsStiffness`];
      return {
        spatial: { damping: d, stiffness: s },
        effects: { damping: de, stiffness: se },
      };
    };
    return {
      fast: pick('Fast'),
      default: pick('Default'),
      slow: pick('Slow'),
      source: { file: `${TOKENS}/${file}`, symbol: `${file.replace('.kt', '')}.Spring*` },
    };
  };
  const mtSrc = readSource(`${TOKENS}/MotionTokens.kt`);
  const duration = {};
  for (const m of mtSrc.matchAll(/const val Duration(\w+) = ([\d.]+)/g)) duration[camel(m[1])] = parseFloat(m[2]);
  const easing = {};
  for (const m of mtSrc.matchAll(/inline val Easing(\w+)CubicBezier:[^\n]+\n\s*get\(\) = CubicBezierEasing\(([^)]+)\)/g)) {
    easing[camel(m[1])] = m[2].split(',').map((v) => parseFloat(v.trim()));
  }
  return {
    spring: {
      expressive: springs('ExpressiveMotionTokens.kt'),
      standard: springs('StandardMotionTokens.kt'),
    },
    web: WEB_SPRING_CURVES,
    easing: { values: easing, source: { file: `${TOKENS}/MotionTokens.kt`, symbol: 'MotionTokens.Easing*CubicBezier' } },
    duration: { values: duration, source: { file: `${TOKENS}/MotionTokens.kt`, symbol: 'MotionTokens.Duration*' } },
  };
}

// ---------- Elevation ----------
function parseElevation() {
  const src = readSource(`${TOKENS}/ElevationTokens.kt`);
  const values = {};
  for (const m of src.matchAll(/val Level(\d):[^\n]+\n\s*get\(\) = ([\d.]+)\.dp/g)) values[`level${m[1]}`] = parseFloat(m[2]);
  return { ...values, source: { file: `${TOKENS}/ElevationTokens.kt`, symbol: 'ElevationTokens.Level0..5' } };
}

// ---------- State layers ----------
function parseState() {
  const src = readSource(`${TOKENS}/StateTokens.kt`);
  const values = {};
  for (const m of src.matchAll(/const val (\w+) = ([\d.]+)f/g)) {
    const key = m[1].replace('StateLayerOpacity', '');
    values[camel(key)] = parseFloat(m[2]);
  }
  // disabled 38%：官方状态层规范 & 组件禁用内容透明度令牌（如 FilledButtonTokens.DisabledLabelTextOpacity）
  const btnSrc = readSource(`${TOKENS}/FilledButtonTokens.kt`);
  const disabledM = btnSrc.match(/const val DisabledLabelTextOpacity = ([\d.]+)f/);
  const disabled = disabledM ? parseFloat(disabledM[1]) : 0.38;
  return {
    ...values,
    disabled,
    source: {
      file: `${TOKENS}/StateTokens.kt`,
      symbol: 'StateTokens.*StateLayerOpacity',
      disabledSource: `${TOKENS}/FilledButtonTokens.kt#DisabledLabelTextOpacity`,
      specUrl: 'https://m3.material.io/styles/interaction-states/overview',
    },
  };
}

// ---------- Component tokens（全部 *Tokens.kt 解析为可追溯的扁平表） ----------
function parseComponentTokens() {
  const dir = path.join(sourceDir, TOKENS);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('Tokens.kt') && !CORE_TOKEN_FILES.has(f)).sort();
  const raw = {};
  for (const file of files) {
    const src = fs.readFileSync(path.join(dir, file), 'utf8');
    const objName = file.replace('.kt', '');
    const map = {};
    // const val
    for (const m of src.matchAll(/const val (\w+)\s*=\s*([^\n]+)/g)) {
      map[m[1]] = { raw: m[2].trim(), value: normalizeValue(m[2]) };
    }
    // inline val / val with get() = ... 或 = ...
    const re = /(?:inline )?val (\w+)(?::\s*([\w.]+))?\s*\n\s*(?:get\(\)\s*=\s*([^\n]+)|=\s*([\s\S]*?)(?=\n\s*(?:inline )?(?:val|const) |\n\}|$))/g;
    for (const m of src.matchAll(re)) {
      const name = m[1];
      const expr = (m[3] ?? m[4] ?? '').trim().replace(/\s+/g, ' ');
      if (!expr) continue;
      map[name] = { raw: expr, value: normalizeValue(expr) };
    }
    raw[objName] = map;
  }
  // 跨文件数值引用解析（ElevationTokens.Level0 / XTokens.Const）
  const resolve = (expr, depth = 0) => {
    if (depth > 4) return expr;
    const m = expr.match(/^(\w+)\.(\w+)$/);
    if (!m) return normalizeValue(expr);
    const [, obj, member] = m;
    if (obj === 'ElevationTokens') {
      const mm = member.match(/^Level(\d)$/);
      if (mm) return Number(mm[1]);
    }
    if (raw[obj] && raw[obj][member]) {
      const v = raw[obj][member].value;
      if (typeof v === 'number') return v;
      if (typeof v === 'string') return resolve(v, depth + 1);
    }
    if (obj === 'TypefaceTokens' || obj === 'ShapeKeyTokens' || obj === 'ColorSchemeKeyTokens') return expr;
    return expr;
  };
  const resolved = {};
  for (const [obj, map] of Object.entries(raw)) {
    resolved[obj] = {};
    for (const [name, entry] of Object.entries(map)) {
      let v = entry.value;
      if (typeof v === 'string') v = resolve(v);
      resolved[obj][name] = { value: v, expression: entry.raw };
    }
  }
  return resolved;
}

function normalizeValue(rawIn) {
  const raw = String(rawIn).trim().replace(/\s+/g, ' ');
  let m;
  if ((m = raw.match(/^(-?[\d.]+)\.dp$/))) return Number(m[1]);
  if ((m = raw.match(/^(-?[\d.]+)\.sp$/))) return Number(m[1]);
  if ((m = raw.match(/^(-?[\d.]+)f$/))) return Number(m[1]);
  if ((m = raw.match(/^-?[\d.]+$/))) return Number(raw);
  if (raw === 'true' || raw === 'false') return raw === 'true';
  if ((m = raw.match(/^RoundedCornerShape\(([\d.]+)\.dp\)$/))) return { radius: Number(m[1]) };
  if ((m = raw.match(/^Color\(red = ([\d.]+)f?, green = ([\d.]+)f?, blue = ([\d.]+)f?/))) {
    return rgbToHex(parseInt(m[1], 10) * 255 > 1 ? parseInt(m[1], 10) : Math.round(parseFloat(m[1]) * 255),
      parseInt(m[2], 10) * 255 > 1 ? parseInt(m[2], 10) : Math.round(parseFloat(m[2]) * 255),
      parseInt(m[3], 10) * 255 > 1 ? parseInt(m[3], 10) : Math.round(parseFloat(m[3]) * 255));
  }
  return raw;
}

// ---------- 主流程 ----------
function extractAll() {
  const palette = parsePalette();
  const colors = parseColors(palette);
  return {
    palette,
    color: { light: { standard: colors.light.values }, dark: { standard: colors.dark.values } },
    colorSources: { standard: { light: colors.light.sources, dark: colors.dark.sources } },
    typography: parseTypography(),
    shape: parseShapes(),
    motion: parseMotion(),
    elevation: parseElevation(),
    state: parseState(),
    componentTokens: parseComponentTokens(),
  };
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

if (!fs.existsSync(sourceDir)) {
  if (fs.existsSync(lockPath)) {
    console.log(`[extract-official] 未找到官方源码目录（${sourceDir}），跳过源码复核；使用已锁定的 spec/token-lock.json。`);
    process.exit(0);
  }
  fail(`缺少官方源码目录：${sourceDir}。请下载 material3-android-1.5.0-sources.jar 并解压到该目录，或使用 --source 指定。`);
  process.exit(1);
}

const extracted = extractAll();
const existing = fs.existsSync(lockPath) ? JSON.parse(fs.readFileSync(lockPath, 'utf8')) : null;

if (WRITE || !existing) {
  const lock = existing ?? {};
  lock.meta = {
    name: 'M3E 官方令牌锁定表',
    baseline: BASELINE,
    generatedAt: new Date().toISOString().slice(0, 10),
    generatedBy: 'library/scripts/extract-official.mjs',
    priority: '源码令牌 > 官方规范页面 > 官方算法生成',
    colorSeed: '#6750A4',
    notes: [
      'standard 配色逐角色取自 ColorLightTokens.kt / ColorDarkTokens.kt，并应用 ColorScheme.kt 中 expressiveLightColorScheme() 的 on*Container 覆盖。',
      'medium / high 对比度由 generate-colors.mjs 使用 @material/material-color-utilities@0.4.0 的 SchemeExpressive（SpecVersion 2025, Platform phone）生成。',
      'web 动效曲线取自官方 Web 换算表（m3.material.io/styles/motion/overview/specs）。',
      'componentTokens 由全部 *Tokens.kt 自动解析，expression 保留官方源码表达式。',
    ],
    sources: {
      maven: 'https://dl.google.com/dl/android/maven2/androidx/compose/material3/material3-android/1.5.0/material3-android-1.5.0-sources.jar',
      docs: 'https://developer.android.com/reference/kotlin/androidx/compose/material3/tokens/package-summary',
      design: 'https://m3.material.io/',
    },
  };
  lock.color = { light: { ...(existing?.color?.light ?? {}), standard: extracted.color.light.standard }, dark: { ...(existing?.color?.dark ?? {}), standard: extracted.color.dark.standard } };
  lock.colorSources = extracted.colorSources;
  lock.typography = extracted.typography;
  lock.shape = extracted.shape;
  lock.motion = extracted.motion;
  lock.elevation = extracted.elevation;
  lock.state = extracted.state;
  lock.componentTokens = extracted.componentTokens;
  lock.palette = extracted.palette;
  fs.mkdirSync(specDir, { recursive: true });
  fs.writeFileSync(lockPath, JSON.stringify(lock, null, 1) + '\n');
  console.log(`[extract-official] 已写入 ${path.relative(libRoot, lockPath)}：48 角色 × 2 主题、30 字阶、${Object.keys(extracted.componentTokens).length} 个组件令牌文件。`);
  process.exit(0);
}

// 校验模式
const checks = [
  ['color.light.standard', existing.color?.light?.standard, extracted.color.light.standard],
  ['color.dark.standard', existing.color?.dark?.standard, extracted.color.dark.standard],
  ['colorSources', existing.colorSources, extracted.colorSources],
  ['typography', existing.typography, extracted.typography],
  ['shape', existing.shape, extracted.shape],
  ['motion', existing.motion, extracted.motion],
  ['elevation', existing.elevation, extracted.elevation],
  ['state', existing.state, extracted.state],
  ['componentTokens', existing.componentTokens, extracted.componentTokens],
];
let failed = 0;
for (const [name, locked, fresh] of checks) {
  if (!deepEqual(locked, fresh)) {
    failed++;
    fail(`token-lock.json 的 ${name} 与官方源码不一致，请运行 node scripts/extract-official.mjs --write 重新锁定。`);
  }
}
if (failed === 0) console.log('[extract-official] ✓ token-lock.json 与官方材料 3 1.5.0 源码一致。');
else process.exit(1);
