/**
 * M3E Progress Indicators 行为：1:1 复刻官方 Compose Material3 1.5.0 进度指示器几何与动效
 * - 线性平直（LinearProgressIndicator.kt）：容器高 4 / 笔画 4 / 圆帽 / 间隙 4；
 *   确定：活动 + 轨道（带间隙裁剪）+ 4px 停靠点；不定：1750ms 双线四段关键帧动画
 *   （head/tail 1000/1000/850/850ms + 延迟 0/250/650/900ms，EmphasizedAccelerate 缓动）
 * - 线性波浪（LinearWavyProgressIndicator.kt + LinearWavyProgressModifiers.kt）：
 *   容器高 10 / 二次贝塞尔波（半波长锚点、控制点高 h - stroke）/ 确定波长 40、不定 20 /
 *   波速 = 每秒 1 波长 / 振幅函数（≤10% 或 ≥95% 为 0，其余 1）/ 轨道为平直线段 / 停靠点随进度收缩
 * - 圆形平直（ProgressIndicator.kt）：40×40 / 笔画 4 / 圆帽 / 间隙 4；
 *   确定：270° 起画，轨道与活动之间按 gapSizeSweep 留空；不定：6000ms 循环
 *   （全局旋转 1080° 线性 + 附加旋转 90°/1500ms 停顿关键帧 + 进度 0.1↔0.87）
 * - 圆形波浪（CircularWavyProgressIndicator.kt + CircularWavyProgressModifiers.kt）：
 *   48×48 / 9 顶点圆（轨道）↔ 9 顶点圆角波浪星（活动，innerRadius 0.75）/ 笔画 4 /
 *   路径按弧长截取 + 9000ms 波相位旋转
 */
import { registerBehavior } from './core/init';
import { clamp } from './core/dom';
import { observeResize } from './core/measure';
import progressShapes from '../../spec/progress-shapes.json';

const SVG_NS = 'http://www.w3.org/2000/svg';

type Cubic = number[];
type Point = [number, number];
type Easing = (u: number) => number;
interface Keyframe {
  t: number;
  v: number;
  ease?: Easing;
}

const linear: Easing = (u) => u;

/** CSS cubic-bezier(x1,y1,x2,y2) */
function cubicBezier(x1: number, y1: number, x2: number, y2: number): Easing {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const dx = sampleX(t) - x;
      if (Math.abs(dx) < 1e-6) return sampleY(t);
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 24; i++) {
      const val = sampleX(t);
      if (Math.abs(val - x) < 1e-6) break;
      if (val < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sampleY(t);
  };
}

const EASE_EMPH_ACCEL = cubicBezier(0.3, 0, 0.8, 0.15);
const EASE_EMPH_DECEL = cubicBezier(0.05, 0.7, 0.1, 1);
const EASE_STANDARD = cubicBezier(0.2, 0, 0, 1);

function evalKeyframes(t: number, frames: Keyframe[]): number {
  if (t <= frames[0].t) return frames[0].v;
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (t <= b.t) {
      const span = b.t - a.t;
      if (span <= 0) return b.v;
      const u = (t - a.t) / span;
      return a.v + (b.v - a.v) * (b.ease ?? linear)(u);
    }
  }
  return frames[frames.length - 1].v;
}

// ---- 关键帧定义（ProgressIndicator.kt 1.5.0 常量） ----
const LINEAR_INDETERMINATE_DURATION = 1750;
const linearIndeterminateHead1: Keyframe[] = [
  { t: 0, v: 0 },
  { t: 1000, v: 1, ease: EASE_EMPH_ACCEL },
];
const linearIndeterminateTail1: Keyframe[] = [
  { t: 250, v: 0 },
  { t: 1250, v: 1, ease: EASE_EMPH_ACCEL },
];
const linearIndeterminateHead2: Keyframe[] = [
  { t: 650, v: 0 },
  { t: 1500, v: 1, ease: EASE_EMPH_ACCEL },
];
const linearIndeterminateTail2: Keyframe[] = [
  { t: 900, v: 0 },
  { t: 1750, v: 1, ease: EASE_EMPH_ACCEL },
];

const CIRCULAR_INDETERMINATE_DURATION = 6000;
const circularAdditionalRotationFrames: Keyframe[] = [
  { t: 0, v: 0 },
  { t: 300, v: 90, ease: EASE_EMPH_DECEL },
  { t: 1500, v: 90 },
  { t: 1800, v: 180, ease: EASE_EMPH_DECEL },
  { t: 3000, v: 180 },
  { t: 3300, v: 270, ease: EASE_EMPH_DECEL },
  { t: 4500, v: 270 },
  { t: 4800, v: 360, ease: EASE_EMPH_DECEL },
  { t: 6000, v: 360 },
];
const circularProgressFrames: Keyframe[] = [
  { t: 0, v: 0.1 },
  { t: 3000, v: 0.87, ease: EASE_STANDARD },
  { t: 6000, v: 0.1 },
];

const LINEAR_STROKE = 4;
const LINEAR_GAP = 4;
const LINEAR_WAVE_HEIGHT = 10;
const LINEAR_FLAT_HEIGHT = 4;
const LINEAR_STOP_SIZE = 4;

const CIRCULAR_FLAT_SIZE = 40;
const CIRCULAR_WAVE_SIZE = 48;
const CIRCULAR_STROKE = 4;
const CIRCULAR_GAP = 4;
const CIRCULAR_WAVE_PERIOD = 9000;

/** 线性波浪形状：二次贝塞尔波（锚点间距 λ/2，控制点纵坐标 ±(h - stroke)，波峰 = (h-stroke)/2） */
function linearWaveY(x: number, height: number, wavelength: number, amplitude: number, phase: number): number {
  const center = height / 2;
  if (amplitude === 0) return center;
  const half = wavelength / 2;
  const u = x + phase;
  const seg = Math.floor(u / half);
  const t = u / half - seg;
  const sign = seg % 2 === 0 ? 1 : -1;
  return center + amplitude * sign * 2 * t * (1 - t) * (height - LINEAR_STROKE);
}

function polylinePath(points: Point[]): string {
  if (points.length === 0) return '';
  let d = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 1; i < points.length; i++) d += `L${points[i][0].toFixed(2)} ${points[i][1].toFixed(2)}`;
  return d;
}

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

// ---- 圆形波浪多边形（来自 spec/progress-shapes.json 的官方 Cubic 数据） ----
interface ShapePath {
  points: Point[];
  cumulative: number[];
  length: number;
}

function buildPolygonPath(cubics: Cubic[]): ShapePath {
  const points: Point[] = [];
  const steps = 32;
  for (const c of cubics) {
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x =
        c[0] * u * u * u + c[2] * 3 * t * u * u + c[4] * 3 * t * t * u + c[6] * t * t * t;
      const y =
        c[1] * u * u * u + c[3] * 3 * t * u * u + c[5] * 3 * t * t * u + c[7] * t * t * t;
      points.push([x, y]);
    }
  }
  points.push(points[0]);
  const cumulative: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    cumulative.push(cumulative[i - 1] + Math.hypot(dx, dy));
  }
  return { points, cumulative, length: cumulative[cumulative.length - 1] };
}

function pointAtDistance(shape: ShapePath, dist: number): Point {
  const total = shape.length;
  let d = ((dist % total) + total) % total;
  // 二分查找所在线段
  let lo = 0;
  let hi = shape.cumulative.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (shape.cumulative[mid] <= d) lo = mid;
    else hi = mid;
  }
  const a = shape.points[lo];
  const b = shape.points[lo + 1];
  const segLen = shape.cumulative[lo + 1] - shape.cumulative[lo];
  const f = segLen > 0 ? (d - shape.cumulative[lo]) / segLen : 0;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

function sampleClosedSegment(shape: ShapePath, from: number, to: number, sampleStep = 0.018): Point[] {
  const span = to - from;
  if (span <= 0.0005) return [];
  const count = Math.max(2, Math.ceil(Math.abs(span) / sampleStep));
  const pts: Point[] = [];
  for (let i = 0; i <= count; i++) pts.push(pointAtDistance(shape, from + (span * i) / count));
  return pts;
}

const circleShape = buildPolygonPath((progressShapes as unknown as { circle9: { cubics: Cubic[] } }).circle9.cubics);
const starShape = buildPolygonPath((progressShapes as unknown as { star9: { cubics: Cubic[] } }).star9.cubics);

function transformPolygonPoints(pts: Point[], size: number): Point[] {
  const scale = size - CIRCULAR_STROKE;
  const offset = (size - scale) / 2;
  return pts.map(([x, y]) => [offset + x * scale, offset + y * scale]);
}

function rotatePoints(pts: Point[], degrees: number, center: number): Point[] {
  const a = (degrees * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return pts.map(([x, y]) => {
    const dx = x - center;
    const dy = y - center;
    return [center + dx * cos - dy * sin, center + dx * sin + dy * cos];
  });
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, sweepDeg: number): string {
  if (sweepDeg <= 0.001) return '';
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  if (sweepDeg >= 359.999) {
    const a0 = toRad(startDeg);
    const a1 = toRad(startDeg + 180);
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 1 1 ${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 1 1 ${x0.toFixed(2)} ${y0.toFixed(2)}`;
  }
  const a0 = toRad(startDeg);
  const a1 = toRad(startDeg + sweepDeg);
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

function isIndeterminate(el: HTMLElement): boolean {
  if (el.classList.contains('m3e-linear-progress--indeterminate') || el.classList.contains('m3e-circular-progress--indeterminate')) return true;
  const attr = el.getAttribute('data-m3e-indeterminate');
  return attr !== null && attr !== 'false';
}

function prefersReducedMotion(el: HTMLElement): boolean {
  if (el.closest('[data-m3e-reduced-motion="true"]')) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

registerBehavior('progress', ({ el, signal }) => {
  const circular = el.classList.contains('m3e-circular-progress') || el.dataset.m3eKind === 'circular';
  let wavy = el.classList.contains('m3e-linear-progress--wavy') || el.classList.contains('m3e-circular-progress--wavy') || el.dataset.m3eVariant === 'wavy';
  let indeterminate = isIndeterminate(el);

  if (!el.hasAttribute('role')) el.setAttribute('role', 'progressbar');
  if (!el.hasAttribute('aria-valuemin')) el.setAttribute('aria-valuemin', '0');
  if (!el.hasAttribute('aria-valuemax')) el.setAttribute('aria-valuemax', '100');

  const readValue = (): number => {
    const raw = el.dataset.m3eValue ?? el.getAttribute('aria-valuenow') ?? '0';
    return clamp(Number(raw) || 0, 0, 100) / 100;
  };

  let svg: SVGSVGElement | null = null;
  let trackPath: SVGPathElement | null = null;
  let activePath0: SVGPathElement | null = null;
  let activePath1: SVGPathElement | null = null;
  let rotateGroup: SVGGElement | null = null;
  let stopCircle: SVGCircleElement | null = null;

  let width = 240;
  let height = LINEAR_FLAT_HEIGHT;
  let size = CIRCULAR_FLAT_SIZE;

  let raf = 0;
  let startTime = 0;
  let lastKey = '';
  let applyAriaValue = true;

  const makeSvg = (w: number, h: number, cls: string): SVGSVGElement =>
    svgEl('svg', {
      class: cls,
      viewBox: `0 0 ${w} ${h}`,
      width: '100%',
      height: '100%',
      'aria-hidden': 'true',
      focusable: 'false',
    });

  const build = () => {
    const rect = el.getBoundingClientRect();
    svg?.remove();
    svg = null;
    trackPath = null;
    activePath0 = null;
    activePath1 = null;
    rotateGroup = null;
    stopCircle = null;
    lastKey = '';

    el.classList.add(circular ? 'm3e-circular-progress--enhanced' : 'm3e-linear-progress--enhanced');

    if (circular) {
      size = Math.max(16, Math.round(rect.width || (wavy ? CIRCULAR_WAVE_SIZE : CIRCULAR_FLAT_SIZE)));
      svg = makeSvg(size, size, 'm3e-circular-progress__svg');
      rotateGroup = svgEl('g', { class: 'm3e-circular-progress__rotate' });
      trackPath = svgEl('path', { class: 'm3e-circular-progress__track' });
      activePath0 = svgEl('path', { class: 'm3e-circular-progress__active' });
      rotateGroup.append(trackPath, activePath0);
      svg.append(rotateGroup);
      el.prepend(svg);
    } else {
      width = Math.max(8, Math.round(rect.width || 240));
      height = wavy ? LINEAR_WAVE_HEIGHT : LINEAR_FLAT_HEIGHT;
      svg = makeSvg(width, height, 'm3e-linear-progress__svg');
      trackPath = svgEl('path', { class: 'm3e-linear-progress__track', 'stroke-width': LINEAR_STROKE });
      activePath0 = svgEl('path', { class: 'm3e-linear-progress__active', 'stroke-width': LINEAR_STROKE });
      activePath1 = svgEl('path', { class: 'm3e-linear-progress__active', 'stroke-width': LINEAR_STROKE });
      stopCircle = svgEl('circle', { class: 'm3e-linear-progress__stop-svg', r: LINEAR_STOP_SIZE / 2 });
      if (!wavy) stopCircle.setAttribute('cy', String(LINEAR_FLAT_HEIGHT / 2));
      else stopCircle.setAttribute('cy', String(LINEAR_WAVE_HEIGHT / 2));
      svg.append(trackPath, activePath0, activePath1, stopCircle);
      el.prepend(svg);
    }
    renderFrame(0, true);
  };

  // ---- 线性渲染 ----
  const lineSegmentsToPath = (segments: [number, number][], w: number, y: number): string => {
    const cap = LINEAR_STROKE / 2;
    let d = '';
    for (const [sf, ef] of segments) {
      if (Math.abs(ef - sf) <= 0) continue;
      const x1 = clamp(Math.min(sf, ef) * w, cap, w - cap);
      const x2 = clamp(Math.max(sf, ef) * w, cap, w - cap);
      d += `M${x1.toFixed(2)} ${y}L${x2.toFixed(2)} ${y}`;
    }
    return d;
  };

  const waveSegmentPath = (x1: number, x2: number, w: number, h: number, wavelength: number, amplitude: number, phase: number): string => {
    const cap = LINEAR_STROKE / 2;
    const start = clamp(x1, cap, w - cap);
    const end = clamp(x2, cap, w - cap);
    if (end <= start) return '';
    const pts: Point[] = [];
    const steps = Math.max(2, Math.ceil((end - start) / 1.5));
    for (let i = 0; i <= steps; i++) {
      const x = start + ((end - start) * i) / steps;
      pts.push([x, linearWaveY(x, h, wavelength, amplitude, phase)]);
    }
    return polylinePath(pts);
  };

  const linearIndeterminateFrames = (t: number) => {
    const tt = t % LINEAR_INDETERMINATE_DURATION;
    const head1 = evalKeyframes(tt, linearIndeterminateHead1);
    const tail1 = evalKeyframes(tt, linearIndeterminateTail1);
    const head2 = evalKeyframes(tt, linearIndeterminateHead2);
    const tail2 = evalKeyframes(tt, linearIndeterminateTail2);
    return { head1, tail1, head2, tail2 };
  };

  /** 官方 LinearWavyProgressModifiers.updateDrawPaths：轨道为平直线段，自适应间距/端帽 */
  const linearWavyTrackSegments = (pairs: [number, number][], w: number): [number, number][] => {
    const cap = LINEAR_STROKE / 2;
    const segments: [number, number][] = [];
    let nextEnd = w - cap;
    let segStart = nextEnd;
    let adjustedTrackGapSize = 0;
    let activeVisible = false;
    pairs.forEach(([startF, endF], i) => {
      if (i === 0) {
        const barHead = endF * w;
        adjustedTrackGapSize = barHead < cap ? 0 : Math.min(barHead - cap, LINEAR_GAP);
        activeVisible = barHead >= cap;
      }
      const barTail = startF * w;
      const barHead = endF * w;
      const adjustedBarHead = clamp(barHead, cap, w - cap);
      const adaptiveSpacing = activeVisible ? adjustedTrackGapSize + cap * 2 : adjustedTrackGapSize;
      if (nextEnd > adjustedBarHead + adaptiveSpacing) {
        const x = Math.max(cap, adjustedBarHead + adaptiveSpacing);
        segments.push([[segStart / w], [x / w]] as unknown as [number, number]);
        segments[segments.length - 1] = [segStart, x];
        nextEnd = x;
      }
      if (barHead > barTail) {
        nextEnd = Math.max(cap, clamp(barTail, cap, w - cap) - adaptiveSpacing);
        segStart = nextEnd;
      }
    });
    if (nextEnd > cap) segments.push([nextEnd, cap]);
    return segments;
  };

  const renderLinearFlat = (p: number, t: number) => {
    const w = width;
    const h = LINEAR_FLAT_HEIGHT;
    const y = h / 2;
    const gapFraction = (LINEAR_GAP + LINEAR_STROKE) / w;
    if (indeterminate) {
      const { head1, tail1, head2, tail2 } = linearIndeterminateFrames(t);
      const tracks: [number, number][] = [];
      if (head1 < 1 - gapFraction) {
        const start = head1 > 0 ? head1 + gapFraction : 0;
        tracks.push([start, 1]);
      }
      if (tail1 > gapFraction) {
        const start = head2 > 0 ? head2 + gapFraction : 0;
        const end = tail1 < 1 ? tail1 - gapFraction : 1;
        if (end > start) tracks.push([start, end]);
      }
      if (tail2 > gapFraction) {
        const end = tail2 < 1 ? tail2 - gapFraction : 1;
        tracks.push([0, end]);
      }
      trackPath?.setAttribute('d', lineSegmentsToPath(tracks, w, y));
      const act: [number, number][] = [];
      if (head1 - tail1 > 0) act.push([tail1, head1]);
      if (head2 - tail2 > 0) act.push([tail2, head2]);
      activePath0?.setAttribute('d', lineSegmentsToPath(act.slice(0, 1), w, y));
      activePath1?.setAttribute('d', lineSegmentsToPath(act.slice(1), w, y));
      stopCircle?.setAttribute('cx', String(-10));
      stopCircle?.setAttribute('r', '0');
      return;
    }
    const trackStart = p + Math.min(p, gapFraction);
    const trackD = trackStart <= 1 ? lineSegmentsToPath([[trackStart, 1]], w, y) : '';
    const activeD = p > 0 ? lineSegmentsToPath([[0, p]], w, y) : '';
    trackPath?.setAttribute('d', trackD);
    activePath0?.setAttribute('d', activeD);
    activePath1?.setAttribute('d', '');
    if (stopCircle) {
      stopCircle.setAttribute('r', String(LINEAR_STOP_SIZE / 2));
      stopCircle.setAttribute('cx', String(w - LINEAR_STOP_SIZE / 2));
    }
  };

  const linearAmplitude = (p: number): number => (p <= 0.1 || p >= 0.95 ? 0 : 1);

  const renderLinearWavy = (p: number, t: number) => {
    const w = width;
    const h = LINEAR_WAVE_HEIGHT;
    const y = h / 2;
    const waveOffset = (t % 1000) / 1000;
    if (indeterminate) {
      const wavelength = 20;
      const phase = waveOffset * wavelength;
      const { head1, tail1, head2, tail2 } = linearIndeterminateFrames(t);
      const pairs: [number, number][] = [];
      if (head1 - tail1 > 0) pairs.push([tail1, head1]);
      if (head2 - tail2 > 0) pairs.push([tail2, head2]);
      const act = pairs.map(([sf, ef]) => waveSegmentPath(sf * w, ef * w, w, h, wavelength, 1, phase));
      activePath0?.setAttribute('d', act[0] ?? '');
      activePath1?.setAttribute('d', act[1] ?? '');
      const tracks = linearWavyTrackSegments(pairs, w);
      trackPath?.setAttribute('d', lineSegmentsToPath(tracks.map(([x1, x2]) => [x1 / w, x2 / w]), w, y));
      if (stopCircle) {
        stopCircle.setAttribute('r', '0');
        stopCircle.setAttribute('cx', '-10');
      }
      return;
    }
    const wavelength = 40;
    const phase = waveOffset * wavelength;
    const amp = linearAmplitude(p);
    const barTail = 0;
    const barHead = p * w;
    const activeD = p > 0 ? waveSegmentPath(barTail * w, barHead, w, h, wavelength, amp, phase) : '';
    activePath0?.setAttribute('d', activeD);
    activePath1?.setAttribute('d', '');
    const tracks = linearWavyTrackSegments([[0, p]], w);
    trackPath?.setAttribute('d', lineSegmentsToPath(tracks.map(([x1, x2]) => [x1 / w, x2 / w]), w, y));
    // 停靠点：随进度靠近末端而收缩消失
    if (stopCircle) {
      const cap = LINEAR_STROKE / 2;
      let stopSize = Math.min(LINEAR_STROKE, LINEAR_STOP_SIZE);
      let indicatorX = w - stopSize;
      const progressX = w * p + cap;
      if (indicatorX <= progressX) {
        stopSize = Math.max(0, stopSize - (progressX - indicatorX));
        indicatorX = progressX;
      }
      stopCircle.setAttribute('r', String(Math.max(0, stopSize / 2)));
      stopCircle.setAttribute('cx', String(stopSize > 0 ? indicatorX + stopSize / 2 : -10));
    }
  };

  // ---- 圆形渲染 ----
  const renderCircularFlat = (p: number, t: number) => {
    if (!trackPath || !activePath0 || !rotateGroup) return;
    const w = size;
    const r = w / 2 - CIRCULAR_STROKE / 2;
    const cx = w / 2;
    const cy = w / 2;
    if (indeterminate) {
      const tt = t % CIRCULAR_INDETERMINATE_DURATION;
      const globalRotation = (tt / CIRCULAR_INDETERMINATE_DURATION) * 1080;
      const additional = evalKeyframes(tt, circularAdditionalRotationFrames);
      const sweep = evalKeyframes(tt, circularProgressFrames) * 360;
      rotateGroup.setAttribute('transform', `rotate(${(globalRotation + additional).toFixed(3)} ${cx} ${cy})`);
      trackPath.setAttribute('d', '');
      activePath0.setAttribute('d', arcPath(cx, cy, r, 0, sweep));
      return;
    }
    const sweep = p * 360;
    const gapSweep = ((CIRCULAR_GAP + CIRCULAR_STROKE) / (Math.PI * w)) * 360;
    const trackStart = 270 + sweep + Math.min(sweep, gapSweep);
    const trackSweep = 360 - sweep - Math.min(sweep, gapSweep) * 2;
    rotateGroup.removeAttribute('transform');
    trackPath.setAttribute('d', trackSweep > 0 ? arcPath(cx, cy, r, trackStart, trackSweep) : '');
    activePath0.setAttribute('d', sweep > 0 ? arcPath(cx, cy, r, 270, sweep) : '');
  };

  const renderCircularWavy = (p: number, t: number, rotateDeg: number, animatedSweep = false) => {
    if (!trackPath || !activePath0 || !rotateGroup) return;
    const w = size;
    const cx = w / 2;
    const cy = w / 2;
    const amplitude = indeterminate ? 1 : linearAmplitude(p);
    const progressShape = amplitude > 0 ? starShape : circleShape;
    const waveOffset = amplitude > 0 ? (t % CIRCULAR_WAVE_PERIOD) / CIRCULAR_WAVE_PERIOD : 0;
    const cap = CIRCULAR_STROKE / 2;
    const pStopPx = p * progressShape.length;
    // 进度路径：沿弧长截取 + 波相位平移（波峰沿多边形轮廓流动）
    const shift = waveOffset * progressShape.length;
    const from = shift;
    const to = shift + p * progressShape.length;
    const progPtsScaled = transformPolygonPoints(sampleClosedSegment(progressShape, from, to), w);
    const progPts = rotatePoints(progPtsScaled, -waveOffset * 360, cx);
    activePath0.setAttribute('d', p > 0 ? polylinePath(progPts) : '');

    // 轨道：9 顶点圆（或星形振幅为 0 时？官方轨道始终为 trackPolygon=circle）
    const trackSpacing = Math.min(pStopPx, CIRCULAR_GAP) + Math.min(pStopPx, cap) * 2;
    const tStart = p * circleShape.length + trackSpacing;
    const tStop = circleShape.length - trackSpacing;
    if (tStop > tStart) {
      const trkPts = transformPolygonPoints(sampleClosedSegment(circleShape, tStart, tStop), w);
      trackPath.setAttribute('d', polylinePath(trkPts));
    } else {
      trackPath.setAttribute('d', '');
    }
    if (rotateDeg !== 0) rotateGroup.setAttribute('transform', `rotate(${rotateDeg.toFixed(3)} ${cx} ${cy})`);
    else rotateGroup.removeAttribute('transform');
    void animatedSweep;
  };

  const renderFrame = (t: number, force = false) => {
    const p = indeterminate ? 0 : readValue();
    if (!circular) {
      const key = `${indeterminate}:${wavy}:${p.toFixed(5)}:${t}`;
      if (!force && key === lastKey) return;
      lastKey = key;
      if (wavy) renderLinearWavy(p, t);
      else renderLinearFlat(p, t);
    } else if (wavy) {
      if (indeterminate) {
        const tt = t % CIRCULAR_INDETERMINATE_DURATION;
        const globalRotation = (tt / CIRCULAR_INDETERMINATE_DURATION) * 1080;
        const additional = evalKeyframes(tt, circularAdditionalRotationFrames);
        const sweep = evalKeyframes(tt, circularProgressFrames);
        renderCircularWavy(sweep, t, globalRotation + additional + 90, true);
      } else {
        renderCircularWavy(p, t, 0);
      }
    } else {
      renderCircularFlat(p, t);
    }

    // 同步 aria-valuenow（确定进度）
    if (!indeterminate) {
      const v = Math.round(p * 100);
      if (applyAriaValue && el.getAttribute('aria-valuenow') !== String(v)) {
        applyAriaValue = false;
        el.setAttribute('aria-valuenow', String(v));
        applyAriaValue = true;
      }
    } else if (el.hasAttribute('aria-valuenow')) {
      applyAriaValue = false;
      el.removeAttribute('aria-valuenow');
      applyAriaValue = true;
    }
  };

  const shouldAnimate = (): boolean => {
    if (prefersReducedMotion(el)) return false;
    if (indeterminate) return true;
    return wavy; // 确定波浪：波相位持续流动（官方 waveSpeed = wavelength，每秒 1 波长）
  };

  const stopLoop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const frame = (now: number) => {
    if (!svg) return;
    if (!startTime) startTime = now;
    renderFrame(now - startTime);
    if (shouldAnimate()) raf = requestAnimationFrame(frame);
    else raf = 0;
  };

  const restartLoop = () => {
    stopLoop();
    startTime = 0;
    lastKey = '';
    if (!svg) return;
    if (shouldAnimate()) raf = requestAnimationFrame(frame);
    else renderFrame(0, true);
  };

  // 初始布局（等一帧确保尺寸）
  raf = requestAnimationFrame(() => {
    raf = 0;
    build();
    restartLoop();
  });

  observeResize(
    el,
    () => {
      const rect = el.getBoundingClientRect();
      const next = circular
        ? Math.max(16, Math.round(rect.width || (wavy ? CIRCULAR_WAVE_SIZE : CIRCULAR_FLAT_SIZE)))
        : Math.max(8, Math.round(rect.width || 240));
      if ((circular && next === size) || (!circular && next === width)) return;
      build();
      restartLoop();
    },
    signal,
  );

  const mo = new MutationObserver((records) => {
    if (!applyAriaValue) return;
    let needBuild = false;
    let needRender = false;
    for (const r of records) {
      const name = r.attributeName ?? '';
      if (name === 'data-m3e-indeterminate') {
        const next = isIndeterminate(el);
        if (next !== indeterminate) {
          indeterminate = next;
          needBuild = true;
        }
      } else if (name === 'data-m3e-value' || name === 'aria-valuenow') {
        needRender = true;
      } else if (name === 'class') {
        const nextIndet = isIndeterminate(el);
        const nextWavy =
          el.classList.contains('m3e-linear-progress--wavy') ||
          el.classList.contains('m3e-circular-progress--wavy') ||
          el.dataset.m3eVariant === 'wavy';
        if (nextIndet !== indeterminate || nextWavy !== wavy) {
          indeterminate = nextIndet;
          wavy = nextWavy;
          needBuild = true;
        }
      }
    }
    if (needBuild) {
      build();
      restartLoop();
    } else if (needRender) {
      renderFrame(raf ? (performance.now() - (startTime || performance.now())) : 0, true);
      restartLoop();
    }
  });
  mo.observe(el, { attributes: true, attributeFilter: ['data-m3e-value', 'aria-valuenow', 'data-m3e-indeterminate', 'class'] });

  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onMotionChange = () => restartLoop();
  mq?.addEventListener?.('change', onMotionChange);
  const rootObserver = new MutationObserver(() => restartLoop());
  rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-m3e-reduced-motion'] });

  signal.addEventListener(
    'abort',
    () => {
      stopLoop();
      mo.disconnect();
      rootObserver.disconnect();
      mq?.removeEventListener?.('change', onMotionChange);
      svg?.remove();
      el.classList.remove('m3e-circular-progress--enhanced', 'm3e-linear-progress--enhanced');
    },
    { once: true },
  );

  (el as HTMLElement & { m3eProgress?: { setValue: (v: number) => void; setIndeterminate: (v: boolean) => void } }).m3eProgress = {
    setValue: (v: number) => {
      el.dataset.m3eValue = String(clamp(v, 0, 100));
    },
    setIndeterminate: (v: boolean) => {
      if (v) el.setAttribute('data-m3e-indeterminate', 'true');
      else el.removeAttribute('data-m3e-indeterminate');
    },
  };
});
