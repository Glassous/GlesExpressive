/** DOM 与基础工具 */

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(sel);

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll<T>(sel));

export const clamp = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), max);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

let uidCounter = 0;
export function uid(prefix = 'm3e'): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

/** 为元素分配 id（若没有）并返回 */
export function ensureId(el: Element, prefix = 'm3e'): string {
  if (!el.id) el.id = uid(prefix);
  return el.id;
}

/** 下一帧执行；signal 中止时取消 */
export function nextFrame(fn: () => void, signal?: AbortSignal): void {
  const id = requestAnimationFrame(() => {
    if (!signal?.aborted) fn();
  });
  signal?.addEventListener('abort', () => cancelAnimationFrame(id), { once: true });
}

/** 设置 CSS 自定义属性 */
export function setVar(el: HTMLElement, name: string, value: string): void {
  el.style.setProperty(name, value);
}

/** 读取数值型 CSS 自定义属性（从元素计算样式） */
export function getVarNumber(el: Element, name: string, fallback = 0): number {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

/** 元素是否处于禁用语义 */
export function isDisabled(el: Element): boolean {
  if ((el as HTMLButtonElement).disabled) return true;
  return el.getAttribute('aria-disabled') === 'true' || el.hasAttribute('data-m3e-disabled');
}

/** 常见可聚焦元素选择器 */
export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'summary',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function getFocusable(container: ParentNode): HTMLElement[] {
  return $$<HTMLElement>(FOCUSABLE_SELECTOR, container).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true' && el.offsetParent !== null,
  );
}
