#!/usr/bin/env node
/**
 * 移植官方 RoundedPolygon 算法（androidx.graphics:graphics-shapes-android:1.0.1），
 * 从 MaterialShapes.kt（androidx.compose.material3:material3-android:1.5.0）的几何定义
 * 生成 35 个归一化形状：
 *   - spec/shapes.json：cubics、SVG path d、CSS shape()、等弧长采样点（供 morphShape 使用）
 *   - src/styles/shapes.css：8 档圆角 + 35 个形状工具类
 *
 * 算法来源：androidx/graphics/graphics-shapes RoundedPolygon.kt / Shapes.kt / Cubic.kt / Utils.kt
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const libRoot = path.resolve(__dirname, '..');
const specDir = path.join(libRoot, 'spec');
const stylesDir = path.join(libRoot, 'src', 'styles');

// ============================================================================
// 官方 RoundedPolygon 算法移植（JS）
// ============================================================================
const PI = Math.PI;
const EPS = 1e-4;
const MIN = Number.MIN_VALUE;
const UNROUNDED = { radius: 0, smoothing: 0 };
const round = (radius, smoothing = 0) => ({ radius, smoothing });

const pt = (x, y) => ({ x, y });
const add = (a, b) => pt(a.x + b.x, a.y + b.y);
const sub = (a, b) => pt(a.x - b.x, a.y - b.y);
const mul = (a, k) => pt(a.x * k, a.y * k);
const div = (a, k) => pt(a.x / k, a.y / k);
const dot = (a, b) => a.x * b.x + a.y * b.y;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lerp = (a, b, f) => (1 - f) * a + f * b;
const lerpPt = (a, b, f) => pt(lerp(a.x, b.x, f), lerp(a.y, b.y, f));
const rotate90 = (v) => pt(-v.y, v.x);
const clockwise = (a, b) => a.x * b.y - a.y * b.x > 0;
const toRadians = (deg) => (deg / 360) * 2 * PI;

function direction(v) {
  const d = Math.hypot(v.x, v.y);
  if (!(d > 0)) throw new Error('零长度向量无法求方向');
  return pt(v.x / d, v.y / d);
}

function radialToCartesian(radius, angleRad) {
  return pt(Math.cos(angleRad) * radius, Math.sin(angleRad) * radius);
}

// ---- Cubic：8 元数组 [ax0, ay0, c0x, c0y, c1x, c1y, ax1, ay1] ----
function cubicStraightLine(x0, y0, x1, y1) {
  return [x0, y0, lerp(x0, x1, 1 / 3), lerp(y0, y1, 1 / 3), lerp(x0, x1, 2 / 3), lerp(y0, y1, 2 / 3), x1, y1];
}

function cubicCircularArc(cx, cy, x0, y0, x1, y1) {
  const p0d = direction(pt(x0 - cx, y0 - cy));
  const p1d = direction(pt(x1 - cx, y1 - cy));
  const rp0 = rotate90(p0d);
  const rp1 = rotate90(p1d);
  const isCw = dot(rp0, pt(x1 - cx, y1 - cy)) >= 0;
  const cosa = dot(p0d, p1d);
  if (cosa > 0.999) return cubicStraightLine(x0, y0, x1, y1);
  const k =
    (Math.hypot(x0 - cx, y0 - cy) * 4 / 3) *
    ((Math.sqrt(2 * (1 - cosa)) - Math.sqrt(1 - cosa * cosa)) / (1 - cosa)) *
    (isCw ? 1 : -1);
  return [
    x0, y0,
    x0 + rp0.x * k, y0 + rp0.y * k,
    x1 - rp1.x * k, y1 - rp1.y * k,
    x1, y1,
  ];
}

const cubicPoint = (c, t) => {
  const u = 1 - t;
  return pt(
    c[0] * (u * u * u) + c[2] * (3 * t * u * u) + c[4] * (3 * t * t * u) + c[6] * (t * t * t),
    c[1] * (u * u * u) + c[3] * (3 * t * u * u) + c[5] * (3 * t * t * u) + c[7] * (t * t * t),
  );
};

const cubicZeroLength = (c) => Math.abs(c[0] - c[6]) < EPS && Math.abs(c[1] - c[7]) < EPS;
const cubicReverse = (c) => [c[6], c[7], c[4], c[5], c[2], c[3], c[0], c[1]];

function cubicSplit(c, t) {
  const u = 1 - t;
  const p = cubicPoint(c, t);
  return [
    [
      c[0], c[1],
      c[0] * u + c[2] * t, c[1] * u + c[3] * t,
      c[0] * u * u + c[2] * 2 * u * t + c[4] * t * t, c[1] * u * u + c[3] * 2 * u * t + c[5] * t * t,
      p.x, p.y,
    ],
    [
      p.x, p.y,
      c[2] * u * u + c[4] * 2 * u * t + c[6] * t * t, c[3] * u * u + c[5] * 2 * u * t + c[7] * t * t,
      c[4] * u + c[6] * t, c[5] * u + c[7] * t,
      c[6], c[7],
    ],
  ];
}

function transformCubic(c, f) {
  const p0 = f(c[0], c[1]);
  const p1 = f(c[2], c[3]);
  const p2 = f(c[4], c[5]);
  const p3 = f(c[6], c[7]);
  return [p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y];
}

function cubicBoundsApprox(c, bounds) {
  const xs = [c[0], c[2], c[4], c[6]];
  const ys = [c[1], c[3], c[5], c[7]];
  const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  bounds[0] = Math.min(bounds[0], b[0]);
  bounds[1] = Math.min(bounds[1], b[1]);
  bounds[2] = Math.max(bounds[2], b[2]);
  bounds[3] = Math.max(bounds[3], b[3]);
}

// ---- RoundedCorner ----
function makeRoundedCorner(p0, p1, p2, rounding) {
  const d1 = direction(sub(p0, p1));
  const d2 = direction(sub(p2, p1));
  const cornerRadius = rounding?.radius ?? 0;
  const smoothing = rounding?.smoothing ?? 0;
  const cosAngle = dot(d1, d2);
  const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));
  const expectedRoundCut = sinAngle > 1e-3 ? (cornerRadius * (cosAngle + 1)) / sinAngle : 0;
  const expectedCut = (1 + smoothing) * expectedRoundCut;
  let center = pt(0, 0);

  const actualSmoothing = (allowedCut) => {
    if (allowedCut > expectedCut) return smoothing;
    if (allowedCut > expectedRoundCut) {
      return (smoothing * (allowedCut - expectedRoundCut)) / (expectedCut - expectedRoundCut);
    }
    return 0;
  };

  const lineIntersection = (p0i, d0i, p1i, d1i) => {
    const rotatedD1 = rotate90(d1i);
    const den = dot(d0i, rotatedD1);
    if (Math.abs(den) < EPS) return null;
    const num = dot(sub(p1i, p0i), rotatedD1);
    if (Math.abs(den) < EPS * Math.abs(num)) return null;
    return add(p0i, mul(d0i, num / den));
  };

  const computeFlankingCurve = (
    actualRoundCut, actualSmoothingValue, corner, sideStart,
    circleSegmentIntersection, otherCircleSegmentIntersection, circleCenter, actualR,
  ) => {
    const sideDirection = direction(sub(sideStart, corner));
    const curveStart = add(corner, mul(sideDirection, actualRoundCut * (1 + actualSmoothingValue)));
    const p = lerpPt(
      circleSegmentIntersection,
      div(add(circleSegmentIntersection, otherCircleSegmentIntersection), 2),
      actualSmoothingValue,
    );
    const curveEnd = add(circleCenter, mul(direction(sub(p, circleCenter)), actualR));
    const circleTangent = rotate90(sub(curveEnd, circleCenter));
    const anchorEnd = lineIntersection(sideStart, sideDirection, curveEnd, circleTangent) ?? circleSegmentIntersection;
    const anchorStart = div(add(curveStart, mul(anchorEnd, 2)), 3);
    return [
      curveStart.x, curveStart.y,
      anchorStart.x, anchorStart.y,
      anchorEnd.x, anchorEnd.y,
      curveEnd.x, curveEnd.y,
    ];
  };

  const getCubics = (allowedCut0, allowedCut1 = allowedCut0) => {
    const allowedCut = Math.min(allowedCut0, allowedCut1);
    if (expectedRoundCut < EPS || allowedCut < EPS || cornerRadius < EPS) {
      center = p1;
      return [cubicStraightLine(p1.x, p1.y, p1.x, p1.y)];
    }
    const actualRoundCut = Math.min(allowedCut, expectedRoundCut);
    const s0 = actualSmoothing(allowedCut0);
    const s1 = actualSmoothing(allowedCut1);
    const actualR = (cornerRadius * actualRoundCut) / expectedRoundCut;
    const centerDistance = Math.sqrt(actualR * actualR + actualRoundCut * actualRoundCut);
    center = add(p1, mul(direction(div(add(d1, d2), 2)), centerDistance));
    const ci0 = add(p1, mul(d1, actualRoundCut));
    const ci2 = add(p1, mul(d2, actualRoundCut));
    const flanking0 = computeFlankingCurve(actualRoundCut, s0, p1, p0, ci0, ci2, center, actualR);
    const flanking2 = cubicReverse(
      computeFlankingCurve(actualRoundCut, s1, p1, p2, ci2, ci0, center, actualR),
    );
    return [
      flanking0,
      cubicCircularArc(center.x, center.y, flanking0[6], flanking0[7], flanking2[0], flanking2[1]),
      flanking2,
    ];
  };

  return {
    get expectedRoundCut() { return expectedRoundCut; },
    get expectedCut() { return expectedCut; },
    getCenter: () => center,
    getCubics,
  };
}

// ---- RoundedPolygon ----
function makePolygon(features, centerX, centerY) {
  const cubics = [];
  let firstCubic = null;
  let lastCubic = null;
  let splitStart = null;
  let splitEnd = null;
  if (features.length > 0 && features[0].cubics.length === 3) {
    const centerCubic = features[0].cubics[1];
    const [s, e] = cubicSplit(centerCubic, 0.5);
    splitStart = [features[0].cubics[0], s];
    splitEnd = [e, features[0].cubics[2]];
  }
  for (let i = 0; i <= features.length; i++) {
    let featureCubics;
    if (i === 0 && splitEnd) featureCubics = splitEnd;
    else if (i === features.length) {
      if (splitStart) featureCubics = splitStart;
      else break;
    } else featureCubics = features[i].cubics;
    for (const raw of featureCubics) {
      const cubic = raw.slice();
      if (!cubicZeroLength(cubic)) {
        if (lastCubic) cubics.push(lastCubic);
        lastCubic = cubic;
        if (!firstCubic) firstCubic = cubic;
      } else if (lastCubic) {
        lastCubic[6] = cubic[6];
        lastCubic[7] = cubic[7];
      }
    }
  }
  if (lastCubic && firstCubic) {
    cubics.push([
      lastCubic[0], lastCubic[1], lastCubic[2], lastCubic[3],
      lastCubic[4], lastCubic[5], firstCubic[0], firstCubic[1],
    ]);
  }

  return {
    features,
    centerX,
    centerY,
    cubics,
    transformed(f) {
      const c = f(centerX, centerY);
      const fs = features.map((feat) => ({
        type: feat.type,
        convex: feat.convex,
        vertex: feat.vertex ? f(feat.vertex.x, feat.vertex.y) : undefined,
        center: feat.center ? f(feat.center.x, feat.center.y) : undefined,
        cubics: feat.cubics.map((cu) => transformCubic(cu, f)),
      }));
      return makePolygon(fs, c.x, c.y);
    },
    normalized() {
      const bounds = [Infinity, Infinity, -Infinity, -Infinity];
      for (const c of cubics) cubicBoundsApprox(c, bounds);
      const width = bounds[2] - bounds[0];
      const height = bounds[3] - bounds[1];
      const side = Math.max(width, height);
      const offsetX = (side - width) / 2 - bounds[0];
      const offsetY = (side - height) / 2 - bounds[1];
      return this.transformed((x, y) => pt((x + offsetX) / side, (y + offsetY) / side));
    },
  };
}

function roundedPolygonFromVertices(vertices, rounding = UNROUNDED, perVertexRounding = null, centerX = MIN, centerY = MIN) {
  const n = vertices.length;
  const roundedCorners = [];
  for (let i = 0; i < n; i++) {
    const vtxRounding = perVertexRounding ? perVertexRounding[i] : rounding;
    roundedCorners.push(
      makeRoundedCorner(vertices[(i + n - 1) % n], vertices[i], vertices[(i + 1) % n], vtxRounding),
    );
  }
  const cutAdjusts = [];
  for (let ix = 0; ix < n; ix++) {
    const a = roundedCorners[ix];
    const b = roundedCorners[(ix + 1) % n];
    const expectedRoundCut = a.expectedRoundCut + b.expectedRoundCut;
    const expectedCut = a.expectedCut + b.expectedCut;
    const sideSize = dist(vertices[ix], vertices[(ix + 1) % n]);
    if (expectedRoundCut > sideSize) cutAdjusts.push([sideSize / expectedRoundCut, 0]);
    else if (expectedCut > sideSize) {
      cutAdjusts.push([1, (sideSize - expectedRoundCut) / (expectedCut - expectedRoundCut)]);
    } else cutAdjusts.push([1, 1]);
  }
  const corners = [];
  for (let i = 0; i < n; i++) {
    const allowedCuts = [];
    for (let delta = 0; delta <= 1; delta++) {
      const [roundCutRatio, cutRatio] = cutAdjusts[(i + n - 1 + delta) % n];
      const rc = roundedCorners[i];
      allowedCuts.push(rc.expectedRoundCut * roundCutRatio + (rc.expectedCut - rc.expectedRoundCut) * cutRatio);
    }
    corners.push(roundedCorners[i].getCubics(allowedCuts[0], allowedCuts[1]));
  }
  const features = [];
  for (let i = 0; i < n; i++) {
    const prev = vertices[(i + n - 1) % n];
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];
    const convex = clockwise(sub(curr, prev), sub(next, curr));
    features.push({ type: 'corner', cubics: corners[i], vertex: curr, center: roundedCorners[i].getCenter(), convex });
    const lastC = corners[i][corners[i].length - 1];
    const nextFirst = corners[(i + 1) % n][0];
    features.push({ type: 'edge', cubics: [cubicStraightLine(lastC[6], lastC[7], nextFirst[0], nextFirst[1])] });
  }
  let cx, cy;
  if (centerX === MIN || centerY === MIN) {
    let sx = 0;
    let sy = 0;
    for (const v of vertices) {
      sx += v.x;
      sy += v.y;
    }
    cx = sx / (n * 2);
    cy = sy / (n * 2);
  } else {
    cx = centerX;
    cy = centerY;
  }
  return makePolygon(features, cx, cy);
}

function regularPolygon(numVertices, radius = 1, centerX = 0, centerY = 0, rounding = UNROUNDED, perVertexRounding = null) {
  const vertices = [];
  for (let i = 0; i < numVertices; i++) {
    const v = radialToCartesian(radius, (PI / numVertices) * 2 * i);
    vertices.push(pt(v.x + centerX, v.y + centerY));
  }
  return roundedPolygonFromVertices(vertices, rounding, perVertexRounding, centerX, centerY);
}

function circlePolygon(numVertices = 8, radius = 1, centerX = 0, centerY = 0) {
  const theta = PI / numVertices;
  return regularPolygon(numVertices, radius / Math.cos(theta), centerX, centerY, round(radius, 0), null);
}

function rectanglePolygon({ width = 2, height = 2, rounding = UNROUNDED, perVertexRounding = null, centerX = 0, centerY = 0 } = {}) {
  const left = centerX - width / 2;
  const top = centerY - height / 2;
  const right = centerX + width / 2;
  const bottom = centerY + height / 2;
  return roundedPolygonFromVertices(
    [pt(right, bottom), pt(left, bottom), pt(left, top), pt(right, top)],
    rounding, perVertexRounding, centerX, centerY,
  );
}

function starPolygon({ numVerticesPerRadius, radius = 1, innerRadius = 0.5, rounding = UNROUNDED, innerRounding = null, centerX = 0, centerY = 0 }) {
  let pv = null;
  if (innerRounding) {
    pv = [];
    for (let i = 0; i < numVerticesPerRadius; i++) pv.push(rounding, innerRounding);
  }
  const vertices = [];
  for (let i = 0; i < numVerticesPerRadius; i++) {
    const v1 = radialToCartesian(radius, (PI / numVerticesPerRadius) * 2 * i);
    vertices.push(pt(v1.x + centerX, v1.y + centerY));
    const v2 = radialToCartesian(innerRadius, (PI / numVerticesPerRadius) * (2 * i + 1));
    vertices.push(pt(v2.x + centerX, v2.y + centerY));
  }
  return roundedPolygonFromVertices(vertices, rounding, pv, centerX, centerY);
}

// ---- Matrix 变换（等价于 Compose Matrix.rotateZ / scale；绕原点旋转/缩放，平移不影响归一化结果）----
const rotateZ = (deg) => (x, y) => {
  const a = (deg * PI) / 180;
  return pt(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a));
};
const scaleXY = (sx, sy) => (x, y) => pt(x * sx, y * sy);

// ============================================================================
// MaterialShapes.kt 的 35 个形状定义（1:1 移植）
// ============================================================================
const R15 = round(0.15);
const R20 = round(0.2);
const R30 = round(0.3);
const R50 = round(0.5);
const R100 = round(1);
const NEG45 = rotateZ(-45);
const NEG90 = rotateZ(-90);
const NEG135 = rotateZ(-135);

const P = (x, y, r = UNROUNDED) => ({ o: pt(x, y), r });

function rotateDegrees(p, deg, center) {
  const a = toRadians(deg);
  const off = sub(p, center);
  return add(pt(off.x * Math.cos(a) - off.y * Math.sin(a), off.x * Math.sin(a) + off.y * Math.cos(a)), center);
}

function doRepeat(points, reps, center, mirroring) {
  if (mirroring) {
    const out = [];
    const angles = points.map((p) => (Math.atan2(p.o.y - center.y, p.o.x - center.x) * 180) / PI);
    const distances = points.map((p) => Math.hypot(p.o.x - center.x, p.o.y - center.y));
    const actualReps = reps * 2;
    const sectionAngle = 360 / actualReps;
    for (let it = 0; it < actualReps; it++) {
      for (let index = 0; index < points.length; index++) {
        const i = it % 2 === 0 ? index : points.length - 1 - index;
        if (i > 0 || it % 2 === 0) {
          const a = toRadians(
            sectionAngle * it + (it % 2 === 0 ? angles[i] : sectionAngle - angles[i] + 2 * angles[0]),
          );
          const finalPoint = add(mul(pt(Math.cos(a), Math.sin(a)), distances[i]), center);
          out.push({ o: finalPoint, r: points[i].r });
        }
      }
    }
    return out;
  }
  const out = [];
  const np = points.length;
  for (let it = 0; it < np * reps; it++) {
    const base = it % np;
    const p = rotateDegrees(points[base].o, Math.floor(it / np) * (360 / reps), center);
    out.push({ o: p, r: points[base].r });
  }
  return out;
}

function customPolygon(pnr, reps, center = pt(0.5, 0.5), mirroring = false) {
  const actual = doRepeat(pnr, reps, center, mirroring);
  return roundedPolygonFromVertices(
    actual.map((p) => p.o), UNROUNDED, actual.map((p) => p.r), center.x, center.y,
  );
}

const MATERIAL_SHAPES = {
  circle: () => circlePolygon(10).normalized(),
  square: () => rectanglePolygon({ width: 1, height: 1, rounding: R30 }).normalized(),
  slanted: () => customPolygon([P(0.926, 0.97, round(0.189, 0.811)), P(-0.021, 0.967, round(0.187, 0.057))], 2).normalized(),
  arch: () => regularPolygon(4, 1, 0, 0, UNROUNDED, [R100, R100, R20, R20]).transformed(NEG135).normalized(),
  fan: () => customPolygon([
    P(1.004, 1.0, round(0.148, 0.417)), P(0.0, 1.0, round(0.151)), P(0.0, -0.003, round(0.148)), P(0.978, 0.02, round(0.803)),
  ], 1).normalized(),
  arrow: () => customPolygon([
    P(0.5, 0.892, round(0.313)), P(-0.216, 1.05, round(0.207)), P(0.499, -0.16, round(0.215, 1.0)), P(1.225, 1.06, round(0.211)),
  ], 1).normalized(),
  'semi-circle': () => rectanglePolygon({ width: 1.6, height: 1, perVertexRounding: [R20, R20, R100, R100] }).normalized(),
  oval: () => circlePolygon().transformed(scaleXY(1, 0.64)).transformed(NEG45).normalized(),
  pill: () => customPolygon([P(0.961, 0.039, round(0.426)), P(1.001, 0.428), P(1.0, 0.609, round(1.0))], 2, pt(0.5, 0.5), true).normalized(),
  triangle: () => regularPolygon(3, 1, 0, 0, R20, null).transformed(NEG90).normalized(),
  diamond: () => customPolygon([P(0.5, 1.096, round(0.151, 0.524)), P(0.04, 0.5, round(0.159))], 2).normalized(),
  'clam-shell': () => customPolygon([
    P(0.171, 0.841, round(0.159)), P(-0.02, 0.5, round(0.14)), P(0.17, 0.159, round(0.159)),
  ], 2).normalized(),
  pentagon: () => customPolygon([
    P(0.5, -0.009, round(0.172)), P(1.03, 0.365, round(0.164)), P(0.828, 0.97, round(0.169)),
  ], 1, pt(0.5, 0.5), true).normalized(),
  gem: () => customPolygon([
    P(0.499, 1.023, round(0.241, 0.778)), P(-0.005, 0.792, round(0.208)), P(0.073, 0.258, round(0.228)), P(0.433, 0.0, round(0.491)),
  ], 1, pt(0.5, 0.5), true).normalized(),
  sunny: () => starPolygon({ numVerticesPerRadius: 8, radius: 1, innerRadius: 0.8, rounding: R15 }).normalized(),
  'very-sunny': () => customPolygon([P(0.5, 1.08, round(0.085)), P(0.358, 0.843, round(0.085))], 8).normalized(),
  'cookie-4-sided': () => customPolygon([P(1.237, 1.236, round(0.258)), P(0.5, 0.918, round(0.233))], 4).normalized(),
  'cookie-6-sided': () => customPolygon([P(0.723, 0.884, round(0.394)), P(0.5, 1.099, round(0.398))], 6).normalized(),
  'cookie-7-sided': () => starPolygon({ numVerticesPerRadius: 7, radius: 1, innerRadius: 0.75, rounding: R50 }).transformed(NEG90).normalized(),
  'cookie-9-sided': () => starPolygon({ numVerticesPerRadius: 9, radius: 1, innerRadius: 0.8, rounding: R50 }).transformed(NEG90).normalized(),
  'cookie-12-sided': () => starPolygon({ numVerticesPerRadius: 12, radius: 1, innerRadius: 0.8, rounding: R50 }).transformed(NEG90).normalized(),
  ghostish: () => customPolygon([
    P(0.5, 0.0, round(1.0)), P(1.0, 0.0, round(1.0)), P(1.0, 1.14, round(0.254, 0.106)), P(0.575, 0.906, round(0.253)),
  ], 1, pt(0.5, 0.5), true).normalized(),
  'clover-4-leaf': () => customPolygon([P(0.5, 0.074), P(0.725, -0.099, round(0.476))], 4, pt(0.5, 0.5), true).normalized(),
  'clover-8-leaf': () => customPolygon([P(0.5, 0.036), P(0.758, -0.101, round(0.209))], 8).normalized(),
  burst: () => customPolygon([P(0.5, -0.006, round(0.006)), P(0.592, 0.158, round(0.006))], 12).normalized(),
  'soft-burst': () => customPolygon([P(0.193, 0.277, round(0.053)), P(0.176, 0.055, round(0.053))], 10).normalized(),
  boom: () => customPolygon([P(0.457, 0.296, round(0.007)), P(0.5, -0.051, round(0.007))], 15).normalized(),
  'soft-boom': () => customPolygon([
    P(0.733, 0.454), P(0.839, 0.437, round(0.532)), P(0.949, 0.449, round(0.439, 1.0)), P(0.998, 0.478, round(0.174)),
  ], 16, pt(0.5, 0.5), true).normalized(),
  flower: () => customPolygon([
    P(0.37, 0.187), P(0.416, 0.049, round(0.381)), P(0.479, 0.001, round(0.095)),
  ], 8, pt(0.5, 0.5), true).normalized(),
  puffy: () => customPolygon([
    P(0.5, 0.053), P(0.545, -0.04, round(0.405)), P(0.67, -0.035, round(0.426)), P(0.717, 0.066, round(0.574)),
    P(0.722, 0.128), P(0.777, 0.002, round(0.36)), P(0.914, 0.149, round(0.66)), P(0.926, 0.289, round(0.66)),
    P(0.881, 0.346), P(0.94, 0.344, round(0.126)), P(1.003, 0.437, round(0.255)),
  ], 2, pt(0.5, 0.5), true).transformed(scaleXY(1, 0.742)).normalized(),
  'puffy-diamond': () => customPolygon([
    P(0.87, 0.13, round(0.146)), P(0.818, 0.357), P(1.0, 0.332, round(0.853)),
  ], 4, pt(0.5, 0.5), true).normalized(),
  'pixel-circle': () => customPolygon([
    P(0.5, 0.0), P(0.704, 0.0), P(0.704, 0.065), P(0.843, 0.065), P(0.843, 0.148), P(0.926, 0.148), P(0.926, 0.296), P(1.0, 0.296),
  ], 2, pt(0.5, 0.5), true).normalized(),
  'pixel-triangle': () => customPolygon([
    P(0.11, 0.5), P(0.113, 0.0), P(0.287, 0.0), P(0.287, 0.087), P(0.421, 0.087), P(0.421, 0.17),
    P(0.56, 0.17), P(0.56, 0.265), P(0.674, 0.265), P(0.675, 0.344), P(0.789, 0.344), P(0.789, 0.439), P(0.888, 0.439),
  ], 1, pt(0.5, 0.5), true).normalized(),
  bun: () => customPolygon([
    P(0.796, 0.5), P(0.853, 0.518, round(1)), P(0.992, 0.631, round(1)), P(0.968, 1.0, round(1)),
  ], 2, pt(0.5, 0.5), true).normalized(),
  heart: () => customPolygon([
    P(0.5, 0.268, round(0.016)), P(0.792, -0.066, round(0.958)), P(1.064, 0.276, round(1.0)), P(0.501, 0.946, round(0.129)),
  ], 1, pt(0.5, 0.5), true).normalized(),
};

// ============================================================================
// 路径 / 采样输出
// ============================================================================
const fmt = (n, digits = 3) => {
  const v = Number(n.toFixed(digits));
  return Object.is(v, -0) ? '0' : String(v);
};

function cubicsToSvgPath(cubics, scale = 100) {
  const parts = [];
  for (let i = 0; i < cubics.length; i++) {
    const c = cubics[i];
    if (i === 0) parts.push(`M${fmt(c[0] * scale, 2)} ${fmt(c[1] * scale, 2)}`);
    parts.push(
      `C${fmt(c[2] * scale, 2)} ${fmt(c[3] * scale, 2)} ${fmt(c[4] * scale, 2)} ${fmt(c[5] * scale, 2)} ${fmt(c[6] * scale, 2)} ${fmt(c[7] * scale, 2)}`,
    );
  }
  return parts.join(' ') + ' Z';
}

function pct(n) {
  return `${fmt(n * 100, 2)}%`;
}

function cubicsToCssShape(cubics) {
  const first = cubics[0];
  let out = `shape(from ${pct(first[0])} ${pct(first[1])}`;
  for (const c of cubics) {
    out += `, curve to ${pct(c[6])} ${pct(c[7])} with ${pct(c[2])} ${pct(c[3])} / ${pct(c[4])} ${pct(c[5])}`;
  }
  return out + ', close)';
}

function sampleCubics(cubics, count = 72) {
  // 累积弧长表
  const segs = [];
  let total = 0;
  for (const c of cubics) {
    const N = 24;
    const pts = [];
    let prev = cubicPoint(c, 0);
    let len = 0;
    pts.push({ t: 0, p: prev, len: 0 });
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const p = cubicPoint(c, t);
      len += Math.hypot(p.x - prev.x, p.y - prev.y);
      pts.push({ t, p, len });
      prev = p;
    }
    segs.push({ cubic: c, pts, length: len });
    total += len;
  }
  const samples = [];
  for (let i = 0; i < count; i++) {
    const target = (total * i) / count;
    let acc = 0;
    let seg = segs[segs.length - 1];
    for (const s of segs) {
      if (target <= acc + s.length + 1e-9) {
        seg = s;
        break;
      }
      acc += s.length;
    }
    const local = Math.min(Math.max(target - acc, 0), seg.length);
    let a = seg.pts[0];
    let b = seg.pts[seg.pts.length - 1];
    for (let j = 1; j < seg.pts.length; j++) {
      if (seg.pts[j].len >= local) {
        a = seg.pts[j - 1];
        b = seg.pts[j];
        break;
      }
    }
    const span = b.len - a.len;
    const f = span > 1e-9 ? (local - a.len) / span : 0;
    const p = cubicPoint(seg.cubic, lerp(a.t, b.t, f));
    samples.push([Number(p.x.toFixed(4)), Number(p.y.toFixed(4))]);
  }
  return { samples, totalLength: Number(total.toFixed(4)) };
}

const pascal = (id) =>
  id.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');

const shapes = {};
for (const [id, build] of Object.entries(MATERIAL_SHAPES)) {
  const poly = build();
  const cubics = poly.cubics.map((c) => c.map((v) => Number(v.toFixed(4))));
  const { samples, totalLength } = sampleCubics(cubics);
  shapes[id] = {
    id,
    name: pascal(id),
    className: `m3e-shape-${id}`,
    cubicCount: cubics.length,
    perimeter: totalLength,
    cubics,
    d: cubicsToSvgPath(cubics),
    cssShape: cubicsToCssShape(cubics),
    samples,
  };
}

// ============================================================================
// 官方 Morph 匹配算法移植（androidx.graphics:graphics-shapes 1.0.1）
// 用于 Loading Indicator：Morph.kt / PolygonMeasure.kt / FeatureMapping.kt / FloatMapping.kt
// ============================================================================
const DIST_EPS = 1e-4;
const ANGLE_EPS = 1e-6;
const TWO_PI = 2 * PI;
const positiveModulo = (num, mod) => ((num % mod) + mod) % mod;
const angleOf = (x, y) => (Math.atan2(y, x) + TWO_PI) % TWO_PI;

function polyBounds(poly) {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const c of poly.cubics) cubicBoundsApprox(c, b);
  return b;
}

// RoundedPolygon.calculateMaxBounds
function polyMaxBounds(poly) {
  let maxDistSquared = 0;
  for (const c of poly.cubics) {
    const ax = c[0] - poly.centerX;
    const ay = c[1] - poly.centerY;
    const mid = cubicPoint(c, 0.5);
    const mx = mid.x - poly.centerX;
    const my = mid.y - poly.centerY;
    maxDistSquared = Math.max(maxDistSquared, ax * ax + ay * ay, mx * mx + my * my);
  }
  const d = Math.sqrt(maxDistSquared);
  return [poly.centerX - d, poly.centerY - d, poly.centerX + d, poly.centerY + d];
}

function calculateScaleFactor(polygons) {
  let scaleFactor = 1;
  for (const p of polygons) {
    const b = polyBounds(p);
    const mb = polyMaxBounds(p);
    const scaleX = (b[2] - b[0]) / (mb[2] - mb[0]);
    const scaleY = (b[3] - b[1]) / (mb[3] - mb[1]);
    scaleFactor = Math.min(scaleFactor, Math.max(scaleX, scaleY));
  }
  return scaleFactor;
}

class AngleMeasurer {
  constructor(cx, cy) {
    this.cx = cx;
    this.cy = cy;
  }
  measureCubic(c) {
    const a0 = angleOf(c[0] - this.cx, c[1] - this.cy);
    const a1 = angleOf(c[6] - this.cx, c[7] - this.cy);
    const m = positiveModulo(a1 - a0, TWO_PI);
    return m > TWO_PI - DIST_EPS ? 0 : m;
  }
  findCubicCutPoint(c, m) {
    const angle0 = angleOf(c[0] - this.cx, c[1] - this.cy);
    const f = (t) => {
      const p = cubicPoint(c, t);
      const a = angleOf(p.x - this.cx, p.y - this.cy);
      return Math.abs(positiveModulo(a - angle0, TWO_PI) - m);
    };
    let a = 0;
    let b = 1;
    while (b - a > 1e-5) {
      const c1 = (2 * a + b) / 3;
      const c2 = (2 * b + a) / 3;
      if (f(c1) < f(c2)) b = c2;
      else a = c1;
    }
    return (a + b) / 2;
  }
}

class MeasuredPolygon {
  constructor(measurer, features, cubics, outlineProgress) {
    this.measurer = measurer;
    this.features = features;
    const measured = [];
    let start = 0;
    for (let i = 0; i < cubics.length; i++) {
      if (outlineProgress[i + 1] - outlineProgress[i] > DIST_EPS) {
        measured.push(new MeasuredCubic(measurer, cubics[i], start, outlineProgress[i + 1]));
        start = outlineProgress[i + 1];
      }
    }
    measured[measured.length - 1].endOutlineProgress = 1;
    this.cubics = measured;
  }
  get length() {
    return this.cubics.length;
  }
  at(i) {
    return i < this.cubics.length ? this.cubics[i] : null;
  }
  cutAndShift(cuttingPoint) {
    if (cuttingPoint < DIST_EPS) return this;
    const cubics = this.cubics;
    const targetIndex = cubics.findIndex((c) => cuttingPoint >= c.startOutlineProgress && cuttingPoint <= c.endOutlineProgress);
    const target = cubics[targetIndex];
    const [b1, b2] = target.cutAtProgress(cuttingPoint);
    const retCubics = [b2.cubic];
    for (let i = 1; i < cubics.length; i++) retCubics.push(cubics[(i + targetIndex) % cubics.length].cubic);
    retCubics.push(b1.cubic);
    const retOutlineProgress = [];
    for (let index = 0; index < cubics.length + 2; index++) {
      if (index === 0) retOutlineProgress.push(0);
      else if (index === cubics.length + 1) retOutlineProgress.push(1);
      else {
        const cubicIndex = (targetIndex + index - 1) % cubics.length;
        retOutlineProgress.push(positiveModulo(cubics[cubicIndex].endOutlineProgress - cuttingPoint, 1));
      }
    }
    const newFeatures = this.features.map((f) => ({
      progress: positiveModulo(f.progress - cuttingPoint, 1),
      feature: f.feature,
    }));
    return new MeasuredPolygon(this.measurer, newFeatures, retCubics, retOutlineProgress);
  }
  static measurePolygon(measurer, polygon) {
    const cubics = [];
    const featureToCubic = [];
    for (const feature of polygon.features) {
      for (let ci = 0; ci < feature.cubics.length; ci++) {
        if (feature.type === 'corner' && ci === Math.floor(feature.cubics.length / 2)) {
          featureToCubic.push([feature, cubics.length]);
        }
        cubics.push(feature.cubics[ci]);
      }
    }
    const measures = [0];
    for (const c of cubics) measures.push(measures[measures.length - 1] + measurer.measureCubic(c));
    const total = measures[measures.length - 1];
    const outlineProgress = measures.map((m) => m / total);
    const features = featureToCubic.map(([feature, ix]) => ({
      progress: (outlineProgress[ix] + outlineProgress[ix + 1]) / 2,
      feature,
    }));
    return new MeasuredPolygon(measurer, features, cubics, outlineProgress);
  }
}

class MeasuredCubic {
  constructor(measurer, cubic, startOutlineProgress, endOutlineProgress) {
    this.measurer = measurer;
    this.cubic = cubic;
    this.startOutlineProgress = startOutlineProgress;
    this.endOutlineProgress = endOutlineProgress;
    this.measuredSize = measurer.measureCubic(cubic);
  }
  cutAtProgress(cutOutlineProgress) {
    const bounded = Math.min(Math.max(cutOutlineProgress, this.startOutlineProgress), this.endOutlineProgress);
    const size = this.endOutlineProgress - this.startOutlineProgress;
    const relative = (bounded - this.startOutlineProgress) / size;
    const t = this.measurer.findCubicCutPoint(this.cubic, relative * this.measuredSize);
    const [c1, c2] = cubicSplit(this.cubic, t);
    return [
      new MeasuredCubic(this.measurer, c1, this.startOutlineProgress, bounded),
      new MeasuredCubic(this.measurer, c2, bounded, this.endOutlineProgress),
    ];
  }
}

// DoubleMapper / linearMap
function progressInRange(p, from, to) {
  return to >= from ? p >= from && p <= to : p >= from || p <= to;
}
function linearMap(xv, yv, x) {
  const n = xv.length;
  let segStart = 0;
  for (let i = 0; i < n; i++) {
    if (progressInRange(x, xv[i], xv[(i + 1) % n])) {
      segStart = i;
      break;
    }
  }
  const segEnd = (segStart + 1) % n;
  const sizeX = positiveModulo(xv[segEnd] - xv[segStart], 1);
  const sizeY = positiveModulo(yv[segEnd] - yv[segStart], 1);
  const pos = sizeX < 0.001 ? 0.5 : positiveModulo(x - xv[segStart], 1) / sizeX;
  return positiveModulo(yv[segStart] + sizeY * pos, 1);
}
class DoubleMapper {
  constructor(pairs) {
    this.xv = pairs.map((p) => p[0]);
    this.yv = pairs.map((p) => p[1]);
  }
  map(x) {
    return linearMap(this.xv, this.yv, x);
  }
  mapBack(x) {
    return linearMap(this.yv, this.xv, x);
  }
}

function featureDistSquared(f1, f2) {
  if (f1.type === 'corner' && f2.type === 'corner' && f1.convex !== f2.convex) return Number.MAX_VALUE;
  const c1x = (f1.cubics[0][0] + f1.cubics[f1.cubics.length - 1][6]) / 2;
  const c1y = (f1.cubics[0][1] + f1.cubics[f1.cubics.length - 1][7]) / 2;
  const c2x = (f2.cubics[0][0] + f2.cubics[f2.cubics.length - 1][6]) / 2;
  const c2y = (f2.cubics[0][1] + f2.cubics[f2.cubics.length - 1][7]) / 2;
  const dx = c1x - c2x;
  const dy = c1y - c2y;
  return dx * dx + dy * dy;
}
const argMin = (count, f) => {
  let best = 0;
  let bestVal = f(0);
  for (let i = 1; i < count; i++) {
    const v = f(i);
    if (v < bestVal) {
      best = i;
      bestVal = v;
    }
  }
  return best;
};
function doMapping(f1, f2) {
  const m = f1.length;
  const n = f2.length;
  const ix = argMin(n, (i) => featureDistSquared(f1[0].feature, f2[i].feature));
  const ret = [f2[ix]];
  let lastPicked = ix;
  for (let i = 1; i < m; i++) {
    const rawLast = ix - (m - i);
    const last = rawLast > lastPicked ? rawLast : rawLast + n;
    const best = lastPicked + 1 + argMin(last - lastPicked, (k) => {
      const idx = (lastPicked + 1 + k) % n;
      return featureDistSquared(f1[i].feature, f2[idx].feature);
    });
    ret.push(f2[best % n]);
    lastPicked = best;
  }
  return ret;
}
function featureMapper(features1, features2) {
  const f1 = features1.filter((f) => f.feature.type === 'corner');
  const f2 = features2.filter((f) => f.feature.type === 'corner');
  let m1;
  let m2;
  if (f1.length > f2.length) {
    m1 = doMapping(f2, f1);
    m2 = f2;
  } else {
    m1 = f1;
    m2 = doMapping(f1, f2);
  }
  const pairs = [];
  for (let i = 0; i < m1.length && i < m2.length; i++) pairs.push([m1[i].progress, m2[i].progress]);
  return new DoubleMapper(pairs);
}

// Morph.match
function morphPairs(p1, p2) {
  const mp1 = MeasuredPolygon.measurePolygon(new AngleMeasurer(p1.centerX, p1.centerY), p1);
  const mp2 = MeasuredPolygon.measurePolygon(new AngleMeasurer(p2.centerX, p2.centerY), p2);
  const dm = featureMapper(mp1.features, mp2.features);
  const cut = dm.map(0);
  const bs1 = mp1;
  const bs2 = mp2.cutAndShift(cut);
  const ret = [];
  let i1 = 0;
  let i2 = 0;
  let b1 = bs1.at(i1++);
  let b2 = bs2.at(i2++);
  let guard = 0;
  while (b1 && b2) {
    if (++guard > 5000) throw new Error('Morph 匹配未收敛');
    const b1a = i1 === bs1.length ? 1 : b1.endOutlineProgress;
    const b2a = i2 === bs2.length ? 1 : dm.mapBack(positiveModulo(b2.endOutlineProgress + cut, 1));
    const minb = Math.min(b1a, b2a);
    let seg1;
    let newb1;
    if (b1a > minb + ANGLE_EPS) {
      const r = b1.cutAtProgress(minb);
      seg1 = r[0];
      newb1 = r[1];
    } else {
      seg1 = b1;
      newb1 = bs1.at(i1++);
    }
    let seg2;
    let newb2;
    if (b2a > minb + ANGLE_EPS) {
      const r = b2.cutAtProgress(positiveModulo(dm.map(minb) - cut, 1));
      seg2 = r[0];
      newb2 = r[1];
    } else {
      seg2 = b2;
      newb2 = bs2.at(i2++);
    }
    ret.push([seg1.cubic, seg2.cubic]);
    b1 = newb1;
    b2 = newb2;
  }
  if (b1 || b2) throw new Error('Morph 匹配未能完全配对');
  return ret.map(([a, b]) => [a.map((v) => Number(v.toFixed(6))), b.map((v) => Number(v.toFixed(6)))]);
}

const morphRound = (v) => Number(v.toFixed(6));
const INDETERMINATE_SHAPE_IDS = ['soft-burst', 'cookie-9-sided', 'pentagon', 'pill', 'sunny', 'cookie-4-sided', 'oval'];
const ACTIVE_SCALE = 38 / 48;
{
  const polyCache = {};
  const getPoly = (id) => (polyCache[id] ??= MATERIAL_SHAPES[id]());
  const rawPolys = INDETERMINATE_SHAPE_IDS.map(getPoly);
  const normalizedPolys = rawPolys.map((p) => p.normalized());
  const indMorphs = [];
  for (let i = 0; i < normalizedPolys.length; i++) {
    const from = INDETERMINATE_SHAPE_IDS[i];
    const to = INDETERMINATE_SHAPE_IDS[(i + 1) % normalizedPolys.length];
    indMorphs.push({
      from,
      to,
      pairs: morphPairs(normalizedPolys[i], normalizedPolys[(i + 1) % normalizedPolys.length]),
    });
  }
  // 确定进度：MaterialShapes.Circle.transformed(rotateZ(360 / 20)) → SoftBurst
  const circleRotated = MATERIAL_SHAPES.circle().transformed(rotateZ(360 / 20));
  const detPolys = [circleRotated, MATERIAL_SHAPES['soft-burst']()];
  const detNorm = detPolys.map((p) => p.normalized());
  const loadingMorphs = {
    meta: {
      generatedAt: new Date().toISOString().slice(0, 10),
      source: 'androidx.compose.material3.LoadingIndicator.kt (material3 1.5.0) + androidx.graphics:graphics-shapes:1.0.1 Morph 算法移植',
      activeScale: ACTIVE_SCALE,
      indeterminateShapes: INDETERMINATE_SHAPE_IDS,
      indeterminate: {
        containerSize: 48,
        activeSize: 38,
        scaleFactor: morphRound(calculateScaleFactor(rawPolys) * ACTIVE_SCALE),
        morphIntervalMs: 650,
        globalRotationDurationMs: 4666,
        spring: { dampingRatio: 0.6, stiffness: 200, visibilityThreshold: 0.1 },
      },
      determinate: {
        scaleFactor: morphRound(calculateScaleFactor(detPolys) * ACTIVE_SCALE),
        rotationDegrees: 180,
      },
    },
    indeterminate: {
      scaleFactor: morphRound(calculateScaleFactor(rawPolys) * ACTIVE_SCALE),
      morphs: indMorphs,
    },
    determinate: {
      scaleFactor: morphRound(calculateScaleFactor(detPolys) * ACTIVE_SCALE),
      morphs: [
        {
          from: 'circle@18deg',
          to: 'soft-burst',
          pairs: morphPairs(detNorm[0], detNorm[1]),
        },
      ],
    },
  };
  fs.writeFileSync(path.join(specDir, 'loading-morphs.json'), JSON.stringify(loadingMorphs, null, 1) + '\n');
  console.log(`[generate-shapes] ✓ LoadingIndicator Morphs → spec/loading-morphs.json（不定 ${indMorphs.length} 段 / 确定 1 段）`);
}

// ============================================================================
// 圆形波浪进度指示器（CircularWavyProgressIndicator）多边形：9 顶点圆 ↔ 9 顶点波浪星
// 来源：CircularWavyProgressModifiers.kt CircularShapes.update（r = 48/2 - 4/2 = 22,
// 2πr / wavelength 15 = 9.2 → 9 顶点；innerRadius 0.75；rounding 0.35/smoothing 0.4；innerRounding 0.5）
// ============================================================================
{
  const circle9 = circlePolygon(9).normalized();
  const star9 = starPolygon({
    numVerticesPerRadius: 9,
    radius: 1,
    innerRadius: 0.75,
    rounding: round(0.35, 0.4),
    innerRounding: round(0.5, 0),
  }).normalized();
  const progressShapes = {
    meta: {
      generatedAt: new Date().toISOString().slice(0, 10),
      source: 'androidx.compose.material3.internal.CircularWavyProgressModifiers.kt (material3 1.5.0) CircularShapes',
      vertexCount: 9,
      containerSize: 48,
      strokeWidth: 4,
      wavelength: 15,
    },
    circle9: { cubics: circle9.cubics.map((c) => c.map(morphRound)) },
    star9: { cubics: star9.cubics.map((c) => c.map(morphRound)) },
  };
  fs.writeFileSync(path.join(specDir, 'progress-shapes.json'), JSON.stringify(progressShapes, null, 1) + '\n');
  console.log('[generate-shapes] ✓ 圆形波浪进度多边形 → spec/progress-shapes.json（9 顶点圆/星）');
}

const spec = {
  meta: {
    generatedAt: new Date().toISOString().slice(0, 10),
    source: 'androidx.compose.material3.MaterialShapes (material3 1.5.0) + RoundedPolygon 算法移植自 androidx.graphics:graphics-shapes-android:1.0.1',
    normalization: 'RoundedPolygon.normalized()：包围盒等比缩放并居中到 [0,1]×[0,1]',
    sampleCount: 72,
    count: Object.keys(shapes).length,
  },
  shapes,
};

fs.mkdirSync(specDir, { recursive: true });
fs.writeFileSync(path.join(specDir, 'shapes.json'), JSON.stringify(spec, null, 1) + '\n');

// ---- shapes.css ----
const cssLines = [];
cssLines.push('/* 由 library/scripts/generate-shapes.mjs 生成，禁止手改。来源：ShapeTokens.kt / MaterialShapes.kt */');
cssLines.push('@layer m3e.shapes {');
cssLines.push('  .m3e-shape-xs { border-radius: 4px; }');
cssLines.push('  .m3e-shape-sm { border-radius: 8px; }');
cssLines.push('  .m3e-shape-md { border-radius: 12px; }');
cssLines.push('  .m3e-shape-lg { border-radius: 16px; }');
cssLines.push('  .m3e-shape-lg-increased { border-radius: 20px; }');
cssLines.push('  .m3e-shape-xl { border-radius: 28px; }');
cssLines.push('  .m3e-shape-xl-increased { border-radius: 32px; }');
cssLines.push('  .m3e-shape-xxl { border-radius: 48px; }');
cssLines.push('  .m3e-shape-full { border-radius: var(--m3e-shape-full); }');
cssLines.push('  .m3e-shape-none { border-radius: 0; }');
cssLines.push('');
cssLines.push('  /* MaterialShapes：clip-path: shape() 可直接裁剪任意内容并随元素尺寸缩放（最新 Chromium） */');
for (const s of Object.values(shapes)) {
  cssLines.push(`  .${s.className} { clip-path: ${s.cssShape}; border-radius: 0; }`);
}
cssLines.push('}');
fs.mkdirSync(path.join(stylesDir), { recursive: true });
fs.writeFileSync(path.join(stylesDir, 'shapes.css'), cssLines.join('\n') + '\n');

console.log(`[generate-shapes] ✓ ${Object.keys(shapes).length} 个 MaterialShapes → spec/shapes.json 与 src/styles/shapes.css`);
