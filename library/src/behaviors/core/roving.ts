/** Roving tabindex（ARIA 工具栏 / 标签栏 / 菜单 / 导航通用键盘导航） */

export interface RovingOptions {
  /** 返回当前可导航的元素列表（过滤禁用/隐藏项） */
  items: () => HTMLElement[];
  /** 方向，默认 horizontal */
  orientation?: 'horizontal' | 'vertical' | 'both';
  /** 是否循环，默认 true */
  loop?: boolean;
  /** 当前激活项索引，默认 0（或首个 tabindex=0 的元素） */
  activeIndex?: number;
  /** 键盘移动时回调（不提供则自动管理 tabindex 与 focus） */
  onMove?: (index: number, item: HTMLElement, focus: boolean) => void;
  /** 激活（Enter / Space）回调 */
  onActivate?: (index: number, item: HTMLElement) => void;
  signal: AbortSignal;
}

export interface RovingHandle {
  setActive: (index: number, focus?: boolean) => void;
  getActive: () => number;
  refresh: () => void;
}

export function createRoving(container: HTMLElement, options: RovingOptions): RovingHandle {
  const { items, orientation = 'horizontal', loop = true, onMove, onActivate, signal } = options;
  let active = options.activeIndex ?? 0;

  const applyTabindex = (list: HTMLElement[], index: number) => {
    list.forEach((it, i) => {
      if (!it.hasAttribute('tabindex') || it.dataset.m3eRoving === 'true') {
        it.dataset.m3eRoving = 'true';
        it.tabIndex = i === index ? 0 : -1;
      } else {
        it.tabIndex = i === index ? 0 : -1;
      }
    });
  };

  const setActive = (index: number, focus = false) => {
    const list = items();
    if (list.length === 0) return;
    active = ((index % list.length) + list.length) % list.length;
    applyTabindex(list, active);
    if (onMove) onMove(active, list[active], focus);
    else if (focus) list[active].focus({ preventScroll: true });
  };

  const refresh = () => {
    const list = items();
    if (list.length === 0) return;
    if (active >= list.length) active = list.length - 1;
    applyTabindex(list, active);
  };

  refresh();

  container.addEventListener(
    'keydown',
    (ev) => {
      const list = items();
      if (list.length === 0) return;
      const target = (ev.target as HTMLElement).closest<HTMLElement>('[role="tab"], [role="menuitem"], [role="option"], [role="radio"], .m3e-tab, .m3e-nav-item, .m3e-segment');
      const current = target ? list.indexOf(target) : active;
      if (target && current >= 0 && current !== active) {
        active = current;
        applyTabindex(list, active);
      }
      const prevKeys = orientation === 'vertical' ? ['ArrowUp'] : orientation === 'both' ? ['ArrowLeft', 'ArrowUp'] : ['ArrowLeft'];
      const nextKeys = orientation === 'vertical' ? ['ArrowDown'] : orientation === 'both' ? ['ArrowRight', 'ArrowDown'] : ['ArrowRight'];
      let next: number | null = null;
      if (prevKeys.includes(ev.key)) next = active - 1;
      else if (nextKeys.includes(ev.key)) next = active + 1;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = list.length - 1;
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (onActivate && current >= 0) {
          ev.preventDefault();
          onActivate(current, list[current]);
        }
        return;
      }
      if (next === null) return;
      ev.preventDefault();
      if (next < 0) next = loop ? list.length - 1 : 0;
      if (next >= list.length) next = loop ? 0 : list.length - 1;
      setActive(next, true);
    },
    { signal },
  );

  // 点击 / 聚焦时同步 active
  container.addEventListener(
    'focusin',
    (ev) => {
      const list = items();
      const t = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-tab, .m3e-nav-item, [role="tab"], [role="menuitem"], [role="option"], .m3e-segment');
      const idx = t ? list.indexOf(t) : -1;
      if (idx >= 0 && idx !== active) {
        active = idx;
        applyTabindex(list, active);
      }
    },
    { signal },
  );

  return { setActive, getActive: () => active, refresh };
}
