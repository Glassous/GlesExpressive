/** 动效工具：cubic-bezier 求解、补间、令牌时长读取、动效偏好检测 */

export function prefersReducedMotion(el?: Element): boolean {
  if (el) {
    let node: Element | null = el;
    while (node) {
      if (node instanceof HTMLElement && node.dataset.m3eReducedMotion === 'true') return true;
      if (node instanceof HTMLElement && node.dataset.m3eReducedMotion === 'false') return false;
      node = node.parentElement;
    }
  }
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 读取 CSS 自定义属性中的毫秒值（如 "350ms"） */
export function readMs(el: Element, varName: string, fallback = 0): number {
  const raw = getComputedStyle(el).getPropertyValue(varName).trim();
  if (!raw) return fallback;
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('s') && !raw.endsWith('ms') ? n * 1000 : n;
}

/** 读取 CSS 自定义属性中的 cubic-bezier(a,b,c,d) */
export function readCubicBezier(el: Element, varName: string, fallback: [number, number, number, number] = [0.2, 0, 0, 1]) {
  const raw = getComputedStyle(el).getPropertyValue(varName).trim();
  const m = raw.match(/cubic-bezier\(([^)]+)\)/);
  if (!m) return fallback;
  const parts = m[1].split(',').map((v) => parseFloat(v.trim()));
  if (parts.length !== 4 || parts.some((v) => !Number.isFinite(v))) return fallback;
  return parts as [number, number, number, number];
}

/** 求解三阶贝塞尔缓动在给定时间比例下的进度（与 CSS cubic-bezier 一致） */
export function cubicBezierEasing(x1: number, y1: number, x2: number, y2: number) {
  const A = (a: number, b: number) => 1 - 3 * b + 3 * a;
  const B = (a: number, b: number) => 3 * b - 6 * a;
  const C = (a: number) => 3 * a;
  const calc = (t: number, a: number, b: number) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const slope = (t: number, a: number, b: number) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
  const solveX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      const err = calc(t, x1, x2) - x;
      if (Math.abs(err) < 1e-6) return t;
      t -= err / s;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 24; i++) {
      const v = calc(t, x1, x2);
      if (Math.abs(v - x) < 1e-5) break;
      if (v > x) hi = t;
      else lo = t;
      t = (lo + hi) / 2;
    }
    return t;
  };
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return calc(solveX(x), y1, y2);
  };
}

export interface TweenOptions {
  duration: number;
  curve?: [number, number, number, number];
  onUpdate: (t: number) => void;
  onComplete?: () => void;
  signal?: AbortSignal;
}

/** 以 requestAnimationFrame 驱动 0→1 补间；返回取消函数 */
export function tween(options: TweenOptions): () => void {
  const { duration, curve = [0.2, 0, 0, 1], onUpdate, onComplete, signal } = options;
  if (duration <= 0) {
    onUpdate(1);
    onComplete?.();
    return () => {};
  }
  const ease = cubicBezierEasing(curve[0], curve[1], curve[2], curve[3]);
  const start = performance.now();
  let raf = 0;
  let cancelled = false;
  const tick = (now: number) => {
    if (cancelled) return;
    const t = Math.min(1, (now - start) / duration);
    onUpdate(ease(t));
    if (t < 1) raf = requestAnimationFrame(tick);
    else onComplete?.();
  };
  raf = requestAnimationFrame(tick);
  const cancel = () => {
    cancelled = true;
    cancelAnimationFrame(raf);
  };
  signal?.addEventListener('abort', cancel, { once: true });
  return cancel;
}

/** 等待 CSS 过渡结束（或超时） */
export function afterTransition(
  el: Element,
  property?: string,
  timeout = 1000,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.removeEventListener('transitionend', onEnd);
      el.removeEventListener('transitioncancel', finish);
      clearTimeout(timer);
      resolve();
    };
    const onEnd = (ev: Event) => {
      if (ev.target !== el) return;
      if (property && (ev as TransitionEvent).propertyName !== property) return;
      finish();
    };
    el.addEventListener('transitionend', onEnd);
    el.addEventListener('transitioncancel', finish);
    const timer = setTimeout(finish, timeout);
    signal?.addEventListener('abort', finish, { once: true });
  });
}
