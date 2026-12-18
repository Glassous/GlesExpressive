/**
 * M3E Loading Indicator 行为：1:1 复刻官方 Compose Material3 1.5.0 LoadingIndicator.kt
 * - 不定进度：在 7 个 MaterialShapes（SoftBurst → Cookie9Sided → Pentagon → Pill → Sunny →
 *   Cookie4Sided → Oval → SoftBurst）之间做官方 Morph 形变；每 650ms 启动一次阻尼比 0.6 /
 *   刚度 200 的弹簧（阈值 0.1）；每段形变伴随 90° 旋转；全局 4666ms 线性旋转 360°。
 * - 确定进度：Circle(旋转 360°/20) → SoftBurst，按进度旋转 -progress×180°。
 * - 形变已离线由官方算法（Morph / PolygonMeasure / FeatureMapping）预计算到
 *   spec/loading-morphs.json，运行时只做三次贝塞尔逐点插值与缩放居中。
 */
import { registerBehavior } from './core/init';
import loadingSpec from '../../spec/loading-morphs.json';

type Cubic = [number, number, number, number, number, number, number, number];
interface MorphRecord {
  from: string;
  to: string;
  pairs: [number[], number[]][];
}

const spec = loadingSpec as unknown as {
  meta: { indeterminate: { morphIntervalMs: number; globalRotationDurationMs: number } };
  indeterminate: { scaleFactor: number; morphs: MorphRecord[] };
  determinate: { scaleFactor: number; morphs: MorphRecord[] };
};

const SVG_SIZE = 48;
const MORPH_INTERVAL = spec.meta.indeterminate.morphIntervalMs; // 650
const GLOBAL_ROTATION_DURATION = spec.meta.indeterminate.globalRotationDurationMs; // 4666
const INITIAL_TARGET_ANGLE = 90;

// 官方 spring(dampingRatio = 0.6f, stiffness = 200f, visibilityThreshold = 0.1f)（质量 = 1）
const ZETA = 0.6;
const STIFFNESS = 200;
const VISIBILITY_THRESHOLD = 0.1;
const OMEGA0 = Math.sqrt(STIFFNESS);
const SQRT_ONE_MINUS_ZETA2 = Math.sqrt(1 - ZETA * ZETA);
const OMEGA_D = OMEGA0 * SQRT_ONE_MINUS_ZETA2;
const DECAY = ZETA * OMEGA0;

function springValue(t: number): number {
  if (t <= 0) return 0;
  return 1 - Math.exp(-DECAY * t) * (Math.cos(OMEGA_D * t) + (ZETA / SQRT_ONE_MINUS_ZETA2) * Math.sin(OMEGA_D * t));
}

function springVelocity(t: number): number {
  if (t <= 0) return 0;
  return (OMEGA0 / SQRT_ONE_MINUS_ZETA2) * Math.exp(-DECAY * t) * Math.sin(OMEGA_D * t);
}

/** 弹簧从 0 → 1 达到 Animatable 结束条件（进入阈值且速度收敛）的时刻（秒） */
const SPRING_DONE_SECONDS = (() => {
  const dt = 1 / 600;
  for (let t = dt; t < 2; t += dt) {
    if (Math.abs(springValue(t) - 1) < VISIBILITY_THRESHOLD && Math.abs(springVelocity(t)) < 0.5) return t;
  }
  return 0.5;
})();

/** 对官方 Morph 匹配结果做三次贝塞尔插值（允许 progress 略超出 [0,1] 以还原弹簧过冲） */
function interpolateCubics(morph: MorphRecord, progress: number): Cubic[] {
  const n = morph.pairs.length;
  const out: Cubic[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = morph.pairs[i][0];
    const b = morph.pairs[i][1];
    const c = new Array(8) as Cubic;
    for (let k = 0; k < 8; k++) c[k] = a[k] + (b[k] - a[k]) * progress;
    out[i] = c;
  }
  // 与 Morph.asCubics 一致：最后一段的终点强制对齐到第一段的起点，避免闭合缝隙
  if (n > 0) {
    const first = out[0];
    out[n - 1][6] = first[0];
    out[n - 1][7] = first[1];
  }
  return out;
}

/** processPath：按 size×scaleFactor 缩放，再把路径包围盒中心平移到画布中心（24,24） */
function cubicsToPathData(cubics: Cubic[], scaleFactor: number): string {
  const scale = SVG_SIZE * scaleFactor;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of cubics) {
    for (let k = 0; k < 8; k += 2) {
      const x = c[k] * scale;
      const y = c[k + 1] * scale;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  const tx = SVG_SIZE / 2 - (minX + maxX) / 2;
  const ty = SVG_SIZE / 2 - (minY + maxY) / 2;
  const f = (v: number) => Number(v.toFixed(2));
  const first = cubics[0];
  let d = `M${f(first[0] * scale + tx)} ${f(first[1] * scale + ty)}`;
  for (const c of cubics) {
    d += `C${f(c[2] * scale + tx)} ${f(c[3] * scale + ty)} ${f(c[4] * scale + tx)} ${f(c[5] * scale + ty)} ${f(c[6] * scale + tx)} ${f(c[7] * scale + ty)}`;
  }
  return `${d}Z`;
}

function prefersReducedMotion(el: HTMLElement): boolean {
  if (el.closest('[data-m3e-reduced-motion="true"]')) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

registerBehavior('loading-indicator', ({ el, signal }) => {
  const indeterminate = !el.classList.contains('m3e-loading-indicator--determinate');
  const scaleFactor = indeterminate ? spec.indeterminate.scaleFactor : spec.determinate.scaleFactor;
  const morphs = indeterminate ? spec.indeterminate.morphs : spec.determinate.morphs;

  if (!el.hasAttribute('role')) el.setAttribute('role', 'progressbar');
  if (indeterminate) {
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) el.setAttribute('aria-label', 'Loading');
  } else if (!el.hasAttribute('aria-valuemin')) el.setAttribute('aria-valuemin', '0');

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'm3e-loading-indicator__svg');
  svg.setAttribute('viewBox', `0 0 ${SVG_SIZE} ${SVG_SIZE}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('class', 'm3e-loading-indicator__path');
  svg.appendChild(path);
  el.appendChild(svg);
  el.classList.add('m3e-loading-indicator--enhanced');

  /** 读取确定进度（0..1）：优先 aria-valuenow / data-m3e-value（0..100），其次 data-m3e-progress（0..1） */
  const readProgress = (): number => {
    const rawP = el.dataset.m3eProgress;
    if (rawP !== undefined && rawP !== '') {
      const v = Number(rawP);
      return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
    }
    const raw = el.getAttribute('aria-valuenow') ?? el.dataset.m3eValue;
    const v = raw !== null && raw !== '' ? Number(raw) : 0;
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v / 100)) : 0;
  };

  let raf = 0;
  let startTime = 0;
  let lastStatic = '';

  const renderDeterminate = () => {
    const p = readProgress();
    const morph = morphs[0];
    const adjusted = p === 1 ? 1 : p;
    path.setAttribute('d', cubicsToPathData(interpolateCubics(morph, adjusted), scaleFactor));
    path.setAttribute('transform', `rotate(${(-p * 180).toFixed(2)} ${SVG_SIZE / 2} ${SVG_SIZE / 2})`);
    if (el.getAttribute('aria-valuenow') !== String(Math.round(p * 100))) {
      el.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    }
  };

  const renderIndeterminateFrame = (elapsedMs: number) => {
    const cycle = Math.floor(elapsedMs / MORPH_INTERVAL);
    const tCycle = elapsedMs - cycle * MORPH_INTERVAL;
    const idxBase = cycle % morphs.length;
    const targetBase = (INITIAL_TARGET_ANGLE + cycle * 90) % 360;
    let idx: number;
    let progress: number;
    let rotation: number;
    if (tCycle / 1000 >= SPRING_DONE_SECONDS) {
      // 官方在弹簧结束时即推进到下一形状与下一 90° 目标角，并等待下一 650ms 周期
      idx = (idxBase + 1) % morphs.length;
      progress = 0;
      rotation = (targetBase + 90) % 360;
    } else {
      progress = springValue(tCycle / 1000);
      idx = idxBase;
      rotation = progress * 90 + targetBase;
    }
    const globalRotation = (elapsedMs % GLOBAL_ROTATION_DURATION) / GLOBAL_ROTATION_DURATION * 360;
    const totalRotation = rotation + globalRotation;
    const key = `${idx}:${progress.toFixed(5)}:${totalRotation.toFixed(3)}`;
    if (key === lastStatic) return;
    lastStatic = key;
    path.setAttribute('d', cubicsToPathData(interpolateCubics(morphs[idx], progress), scaleFactor));
    path.setAttribute('transform', `rotate(${totalRotation.toFixed(3)} ${SVG_SIZE / 2} ${SVG_SIZE / 2})`);
  };

  const renderStatic = () => {
    path.setAttribute('d', cubicsToPathData(interpolateCubics(morphs[0], 0), scaleFactor));
    path.setAttribute('transform', `rotate(${INITIAL_TARGET_ANGLE} ${SVG_SIZE / 2} ${SVG_SIZE / 2})`);
    lastStatic = '';
  };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const frame = (now: number) => {
    if (prefersReducedMotion(el)) {
      renderStatic();
      raf = 0;
      return;
    }
    if (!startTime) startTime = now;
    renderIndeterminateFrame(now - startTime);
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    stop();
    lastStatic = '';
    if (indeterminate) {
      if (prefersReducedMotion(el)) renderStatic();
      else raf = requestAnimationFrame(frame);
    } else {
      renderDeterminate();
    }
  };

  // 动画生命周期：先等一帧，避免初始化时锁定错误的时间基准
  start();

  // 确定进度：属性驱动的增量重绘
  const mo = new MutationObserver((records) => {
    let needRender = false;
    let needRestart = false;
    for (const r of records) {
      const name = r.attributeName ?? '';
      if (name === 'data-m3e-value' || name === 'data-m3e-progress' || name === 'aria-valuenow') needRender = true;
      if (name === 'class') needRestart = true;
    }
    if (needRestart) {
      start();
    } else if (needRender && !indeterminate) {
      renderDeterminate();
    }
  });
  mo.observe(el, { attributes: true, attributeFilter: ['data-m3e-value', 'data-m3e-progress', 'aria-valuenow', 'class'] });

  // 减弱动效：系统偏好变化或祖先属性切换时重启动画
  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onMotionPreferenceChange = () => start();
  mq?.addEventListener?.('change', onMotionPreferenceChange);
  const rootObserver = new MutationObserver(() => {
    if (indeterminate) start();
  });
  rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-m3e-reduced-motion'] });

  signal.addEventListener(
    'abort',
    () => {
      stop();
      mo.disconnect();
      rootObserver.disconnect();
      mq?.removeEventListener?.('change', onMotionPreferenceChange);
      svg.remove();
      el.classList.remove('m3e-loading-indicator--enhanced');
    },
    { once: true },
  );
});
