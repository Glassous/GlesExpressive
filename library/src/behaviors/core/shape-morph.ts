/**
 * MaterialShapes 形变：基于官方 35 个形状的等弧长采样数据（spec/shapes.json）做点对点插值。
 * 采样点按弧长等分，起点均为路径第一个锚点，因此任意两个形状可直接插值，无需重采样。
 */
import shapesSpec from '../../../spec/shapes.json';

export type ShapePoint = [number, number];

interface ShapeRecord {
  id: string;
  name: string;
  className: string;
  cubics: number[][];
  d: string;
  cssShape: string;
  samples: ShapePoint[];
}

const shapes = (shapesSpec as unknown as { shapes: Record<string, ShapeRecord> }).shapes;

export function getShapeIds(): string[] {
  return Object.keys(shapes);
}

export function getShape(id: string): ShapeRecord | null {
  return shapes[id] ?? null;
}

/** 插值得到归一化（0..1）轮廓点 */
export function morphShapeData(from: string, to: string, progress: number): ShapePoint[] {
  const a = shapes[from]?.samples;
  const b = shapes[to]?.samples;
  if (!a || !b) throw new Error(`[m3e] 未知形状：${!a ? from : to}`);
  const t = Math.min(1, Math.max(0, progress));
  const n = Math.min(a.length, b.length);
  const out: ShapePoint[] = [];
  for (let i = 0; i < n; i++) {
    out.push([a[i][0] + (b[i][0] - a[i][0]) * t, a[i][1] + (b[i][1] - a[i][1]) * t]);
  }
  return out;
}

/** 由归一化点集生成平滑闭合三次贝塞尔路径（Catmull-Rom） */
export function pointsToPath(points: ShapePoint[], size = 100): string {
  const n = points.length;
  if (n < 3) return '';
  const p = points.map(([x, y]) => [x * size, y * size] as ShapePoint);
  const f = (v: number) => Number(v.toFixed(2));
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n];
    const p1 = p[i];
    const p2 = p[(i + 1) % n];
    const p3 = p[(i + 2) % n];
    const c1: ShapePoint = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: ShapePoint = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}

/** 由归一化点集生成 CSS clip-path: shape() 值 */
export function pointsToCssShape(points: ShapePoint[]): string {
  const n = points.length;
  if (n < 3) return 'none';
  const pct = (v: number) => `${Number((v * 100).toFixed(2))}%`;
  let s = `shape(from ${pct(points[0][0])} ${pct(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1: ShapePoint = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: ShapePoint = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    s += `, curve to ${pct(p2[0])} ${pct(p2[1])} with ${pct(c1[0])} ${pct(c1[1])} / ${pct(c2[0])} ${pct(c2[1])}`;
  }
  return s + ', close)';
}

/**
 * 形状形变：返回 SVG 路径 d（默认 100×100 视口）。
 * 示例：el.style.clipPath = `path("${morphShape('circle', 'heart', 0.5)}")`;
 */
export function morphShape(from: string, to: string, progress: number, size = 100): string {
  return pointsToPath(morphShapeData(from, to, progress), size);
}

/** 形状形变：返回可直接赋给 clip-path 的 CSS shape() 字符串 */
export function morphShapeCss(from: string, to: string, progress: number): string {
  return pointsToCssShape(morphShapeData(from, to, progress));
}

export { shapesSpec };
