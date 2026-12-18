/** 焦点陷阱与焦点归还 */
import { getFocusable } from './dom';

export interface FocusTrapOptions {
  signal?: AbortSignal;
  initialFocus?: HTMLElement | null;
  returnFocus?: HTMLElement | null;
  /** 是否在初始化时自动聚焦（默认 true） */
  autoFocus?: boolean;
}

/**
 * 在 container 内维持焦点循环（Tab / Shift+Tab），Esc 不在此处理。
 * 返回释放函数；若提供 signal，则中止时自动释放并归还焦点。
 */
export function trapFocus(container: HTMLElement, options: FocusTrapOptions = {}): () => void {
  const { signal, initialFocus = null, autoFocus = true } = options;
  const previouslyFocused = options.returnFocus ?? (document.activeElement as HTMLElement | null);
  let released = false;

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key !== 'Tab') return;
    const items = getFocusable(container);
    if (items.length === 0) {
      ev.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (ev.shiftKey) {
      if (active === first || !container.contains(active)) {
        ev.preventDefault();
        last.focus();
      }
    } else if (active === last || !container.contains(active)) {
      ev.preventDefault();
      first.focus();
    }
  };

  container.addEventListener('keydown', onKeydown);
  // 焦点落在容器外时拉回
  const onFocusIn = (ev: FocusEvent) => {
    if (released) return;
    if (!container.contains(ev.target as Node)) {
      const items = getFocusable(container);
      (items[0] ?? container).focus();
    }
  };
  document.addEventListener('focusin', onFocusIn);

  if (autoFocus) {
    const target = initialFocus ?? getFocusable(container)[0] ?? container;
    if (!target.hasAttribute('tabindex') && target === container) target.setAttribute('tabindex', '-1');
    // 等下一帧，确保对话框已打开且可聚焦
    requestAnimationFrame(() => {
      if (!released) target.focus({ preventScroll: true });
    });
  }

  const release = () => {
    if (released) return;
    released = true;
    container.removeEventListener('keydown', onKeydown);
    document.removeEventListener('focusin', onFocusIn);
    if (previouslyFocused && document.contains(previouslyFocused)) {
      requestAnimationFrame(() => previouslyFocused.focus({ preventScroll: true }));
    }
  };

  signal?.addEventListener('abort', release, { once: true });
  return release;
}
