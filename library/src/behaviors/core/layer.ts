/** 顶层图层协调：打开栈、Esc 关闭、滚动锁定与遮罩辅助 */
import { uid } from './dom';

export interface LayerOptions {
  /** 点击遮罩时触发 onDismiss（若提供 scrim 元素） */
  scrim?: HTMLElement | null;
  /** modal 图层打开时锁定 body 滚动 */
  modal?: boolean;
  /** Esc 回调；不提供则仅出栈 */
  onDismiss?: () => void;
  /** 遮罩点击关闭（默认 true） */
  dismissOnScrim?: boolean;
}

export interface LayerHandle {
  id: string;
  el: HTMLElement;
  close: () => void;
}

const stack: LayerHandle[] = [];
let lockCount = 0;

function lockScroll(): void {
  if (lockCount === 0) {
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--m3e-layer-scrollbar-compensation', `${scrollbar}px`);
    document.documentElement.dataset.m3eScrollLocked = 'true';
  }
  lockCount += 1;
}

function unlockScroll(): void {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) delete document.documentElement.dataset.m3eScrollLocked;
}

if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || stack.length === 0) return;
    const top = stack[stack.length - 1];
    if (top.el.dataset.m3eLayerDismissible === 'false') return;
    ev.stopPropagation();
    top.close();
  });
}

/**
 * 将一个元素登记为顶层图层（dialog / sheet / menu / popover）。
 * 返回句柄，close() 幂等并出栈。
 */
export function openLayer(el: HTMLElement, options: LayerOptions = {}): LayerHandle {
  const id = el.id || uid('m3e-layer');
  el.id = id;
  const { scrim = null, modal = false, onDismiss, dismissOnScrim = true } = options;
  let closed = false;

  const onScrimClick = () => {
    if (!dismissOnScrim) return;
    if (onDismiss) onDismiss();
    else handle.close();
  };
  scrim?.addEventListener('click', onScrimClick);
  if (modal) lockScroll();

  const handle: LayerHandle = {
    id,
    el,
    close: () => {
      if (closed) return;
      closed = true;
      scrim?.removeEventListener('click', onScrimClick);
      if (modal) unlockScroll();
      const idx = stack.indexOf(handle);
      if (idx >= 0) stack.splice(idx, 1);
    },
  };
  stack.push(handle);
  return handle;
}

export function topLayer(): LayerHandle | null {
  return stack.length ? stack[stack.length - 1] : null;
}

export function isTopLayer(el: Element): boolean {
  const top = topLayer();
  return !!top && top.el === el;
}
