/** 弹簧物理求解（与 Compose SpringSpec 等价的欠阻尼/临界阻尼系统） */
import { readMs } from './motion';

export interface SpringConfig {
  stiffness: number;
  damping: number; // 阻尼比 dampingRatio
  mass?: number;
}

export interface SpringAnimationOptions {
  from: number;
  to: number;
  velocity?: number;
  stiffness: number;
  damping: number;
  mass?: number;
  onUpdate: (value: number, done: boolean) => void;
  onComplete?: () => void;
  signal?: AbortSignal;
}

/**
 * 运行单自由度弹簧动画：m x'' + c x' + k x = 0（x 为相对目标的位移）。
 * damping 为阻尼比 ζ（0 无阻尼，1 临界阻尼，>1 过阻尼）。
 * 返回 { cancel }；signal 中止时自动取消。
 */
export function animateSpring(options: SpringAnimationOptions): () => void {
  const { from, to, stiffness, damping, mass = 1, onUpdate, onComplete, signal } = options;
  let x = from - to; // 相对位移
  let v = options.velocity ?? 0;
  let raf = 0;
  let cancelled = false;
  let last = performance.now();

  // 临界阻尼系数 c = 2 * ζ * sqrt(k * m)
  const c = 2 * damping * Math.sqrt(stiffness * mass);

  const step = (now: number) => {
    if (cancelled) return;
    // 固定子步长积分，保证高刚度稳定
    const elapsed = Math.min(now - last, 32);
    last = now;
    const h = 1 / 480;
    let remaining = elapsed / 1000;
    while (remaining > 0) {
      const dt = Math.min(h, remaining);
      // 半隐式欧拉
      const a = (-stiffness * x - c * v) / mass;
      v += a * dt;
      x += v * dt;
      remaining -= dt;
    }
    const value = to + x;
    const settled = Math.abs(x) < 0.001 && Math.abs(v) < 0.01;
    if (settled) {
      onUpdate(to, true);
      onComplete?.();
      return;
    }
    onUpdate(value, false);
    raf = requestAnimationFrame(step);
  };

  raf = requestAnimationFrame(step);

  const cancel = () => {
    cancelled = true;
    cancelAnimationFrame(raf);
  };
  signal?.addEventListener('abort', cancel, { once: true });
  return cancel;
}

/** 读取元素上当前动效方案的弹簧参数（来自生成的 CSS 令牌） */
export function readSpringConfig(
  el: Element,
  speed: 'fast' | 'default' | 'slow' = 'default',
  kind: 'spatial' | 'effects' = 'spatial',
): SpringConfig {
  const style = getComputedStyle(el);
  const get = (name: string, fallback: number) => {
    const raw = style.getPropertyValue(name).trim();
    const n = parseFloat(raw);
    return Number.isFinite(n) ? n : fallback;
  };
  // 依据当前 data-m3e-motion 选择 expressive / standard 原始令牌
  const scheme = (() => {
    let node: Element | null = el;
    while (node) {
      if (node instanceof HTMLElement && node.dataset.m3eMotion) return node.dataset.m3eMotion;
      node = node.parentElement;
    }
    return 'expressive';
  })();
  const prefix = `--m3e-spring-${scheme}-${speed}-${kind}`;
  const defaults: Record<string, Record<string, number>> = {
    expressive: { fast: 800, default: 380, slow: 200 },
    standard: { fast: 1400, default: 700, slow: 300 },
  };
  return {
    stiffness: get(`${prefix}-stiffness`, defaults[scheme][speed]),
    damping: get(`${prefix}-damping`, kind === 'spatial' ? 0.8 : 1),
    mass: 1,
  };
}

/** 读取当前动效方案下的 CSS 过渡时长（ms），reduced-motion 时为 0 */
export function motionDuration(el: Element, speed: 'fast' | 'default' | 'slow', kind: 'spatial' | 'effects'): number {
  return readMs(el, `--m3e-motion-${speed}-${kind}-duration`, 0);
}
