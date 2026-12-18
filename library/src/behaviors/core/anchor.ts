/** 浮层锚点定位（fixed 定位 + 视口翻转/夹取） */

export type Placement =
  | 'bottom-start'
  | 'bottom'
  | 'bottom-end'
  | 'top-start'
  | 'top'
  | 'top-end'
  | 'right-start'
  | 'left-start'
  | 'center';

export interface PositionOptions {
  placement?: Placement;
  offset?: number;
  /** 视口边距，默认 8px */
  viewportMargin?: number;
}

/**
 * 将 fixed 定位的 floating 元素贴靠到 anchor 附近。
 * 自动在垂直方向翻转（bottom ↔ top），并水平夹取在视口内。
 */
export function positionFloating(anchor: Element, floating: HTMLElement, options: PositionOptions = {}): Placement {
  const { offset = 4, viewportMargin = 8 } = options;
  const a = anchor.getBoundingClientRect();
  const f = floating.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rtl = getComputedStyle(anchor).direction === 'rtl';
  let placement: Placement = options.placement ?? 'bottom-start';
  let top = 0;
  let left = 0;

  const alignX = (p: Placement) => {
    if (p.endsWith('-start')) return rtl ? a.right - f.width : a.left;
    if (p.endsWith('-end')) return rtl ? a.left : a.right - f.width;
    return a.left + (a.width - f.width) / 2;
  };

  if (placement === 'center') {
    top = a.top + (a.height - f.height) / 2;
    left = a.left + (a.width - f.width) / 2;
  } else if (placement === 'right-start' || placement === 'left-start') {
    const openRight = placement === 'right-start';
    left = openRight ? a.right + offset : a.left - offset - f.width;
    top = a.top;
  } else if (placement.startsWith('top')) {
    top = a.top - offset - f.height;
    left = alignX(placement);
    if (top < viewportMargin && a.bottom + offset + f.height <= vh - viewportMargin) {
      placement = placement.replace('top', 'bottom') as Placement;
      top = a.bottom + offset;
    }
  } else {
    top = a.bottom + offset;
    left = alignX(placement);
    if (top + f.height > vh - viewportMargin && a.top - offset - f.height >= viewportMargin) {
      placement = placement.replace('bottom', 'top') as Placement;
      top = a.top - offset - f.height;
    }
  }

  left = Math.min(Math.max(left, viewportMargin), Math.max(viewportMargin, vw - f.width - viewportMargin));
  top = Math.min(Math.max(top, viewportMargin), Math.max(viewportMargin, vh - f.height - viewportMargin));

  floating.style.position = 'fixed';
  floating.style.left = `${Math.round(left)}px`;
  floating.style.top = `${Math.round(top)}px`;
  floating.style.right = 'auto';
  floating.style.bottom = 'auto';
  floating.dataset.m3ePlacement = placement;
  return placement;
}

/** 在滚动 / 缩放时重新定位（返回清理函数） */
export function autoReposition(anchor: Element, floating: HTMLElement, options: PositionOptions = {}): () => void {
  const update = () => {
    if (floating.isConnected) positionFloating(anchor, floating, options);
  };
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('scroll', update, { passive: true, capture: true });
  const ro = new ResizeObserver(update);
  ro.observe(floating);
  return () => {
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update, true);
    ro.disconnect();
  };
}
