/** 尺寸测量与溢出检测工具 */

export interface ResizeHandle {
  disconnect: () => void;
}

export function observeResize(
  el: Element,
  callback: (rect: DOMRectReadOnly) => void,
  signal?: AbortSignal,
): ResizeHandle {
  let raf = 0;
  const observer = new ResizeObserver((entries) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const entry = entries[entries.length - 1];
      if (entry) callback(entry.contentRect);
    });
  });
  observer.observe(el);
  const disconnect = () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
  };
  signal?.addEventListener('abort', disconnect, { once: true });
  return { disconnect };
}

export interface OverflowOptions<T extends HTMLElement = HTMLElement> {
  /** 候选元素（按视觉顺序） */
  items: () => T[];
  /** 溢出指示按钮（放在末尾） */
  moreButton?: HTMLElement | null;
  /** 溢出时被隐藏元素加入的类名 */
  hiddenClass?: string;
  /** 发生变化时回调（返回被隐藏的项） */
  onChange?: (hidden: T[]) => void;
  /** 最小间距（px） */
  gap?: number;
  signal?: AbortSignal;
}

/**
 * 通用溢出测量：按顺序放置项，放不下的隐藏；调用 layout() 重新计算。
 * 容器需是 flex 布局。
 */
export function createOverflow<T extends HTMLElement = HTMLElement>(container: HTMLElement, options: OverflowOptions<T>) {
  const { items, moreButton = null, hiddenClass = 'm3e-overflow-hidden', onChange, gap = 8, signal } = options;

  const layout = () => {
    const list = items();
    const hidden: T[] = [];
    list.forEach((it) => it.classList.remove(hiddenClass));
    const containerRect = container.getBoundingClientRect();
    const style = getComputedStyle(container);
    const paddingStart = parseFloat(style.paddingInlineStart || style.paddingLeft || '0') || 0;
    const paddingEnd = parseFloat(style.paddingInlineEnd || style.paddingRight || '0') || 0;
    const available = containerRect.width - paddingStart - paddingEnd;
    const moreWidth = moreButton ? moreButton.getBoundingClientRect().width + gap : 0;
    const widths = list.map((it) => it.getBoundingClientRect().width);
    const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, list.length - 1);
    if (total <= available) {
      if (moreButton) moreButton.hidden = true;
      onChange?.([]);
      return;
    }
    // 需要溢出：预留 more 按钮宽度，从头保留
    let used = 0;
    let overflowIndex = list.length;
    for (let i = 0; i < list.length; i++) {
      const next = used + widths[i] + (i > 0 ? gap : 0);
      if (next + gap + moreWidth > available + 0.5) {
        overflowIndex = i;
        break;
      }
      used = next;
    }
    for (let i = overflowIndex; i < list.length; i++) {
      list[i].classList.add(hiddenClass);
      hidden.push(list[i]);
    }
    if (moreButton) moreButton.hidden = hidden.length === 0;
    onChange?.(hidden);
  };

  const ro = observeResize(container, layout, signal);
  // 初始与字体加载后重新布局
  requestAnimationFrame(layout);
  document.fonts?.ready.then(() => requestAnimationFrame(layout));
  return { layout, disconnect: ro.disconnect };
}
