/** Tabs 行为：选中/面板联动、roving 键盘导航、滑动指示条、事件 */
import { registerBehavior } from './core/init';
import { $$ } from './core/dom';
import { createRoving } from './core/roving';
import { observeResize } from './core/measure';
import { prefersReducedMotion } from './core/motion';

const TAB_SELECTOR = '.m3e-tabs__tab, [role="tab"]';

registerBehavior('tabs', ({ el, signal, emit }) => {
  const tabs = () => $$<HTMLElement>(TAB_SELECTOR, el);
  if (tabs().length === 0) return;

  if (!el.hasAttribute('role')) el.setAttribute('role', 'tablist');
  const primary = !el.classList.contains('m3e-tabs--secondary');
  const orientation = el.classList.contains('m3e-tabs--vertical') ? 'vertical' : 'horizontal';

  tabs().forEach((tab) => {
    if (!tab.hasAttribute('role')) tab.setAttribute('role', 'tab');
  });

  let indicator: HTMLElement | null = null;
  if (primary) {
    indicator = document.createElement('div');
    indicator.className = 'm3e-tabs__indicator';
    indicator.setAttribute('aria-hidden', 'true');
    el.appendChild(indicator);
  }

  const isDisabled = (tab: HTMLElement) => tab.hasAttribute('disabled') || tab.getAttribute('aria-disabled') === 'true';
  const enabledTabs = () => tabs().filter((t) => !isDisabled(t));
  const panelOf = (tab: HTMLElement | undefined) => {
    if (!tab) return null;
    const id = tab.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  };
  const selectedIndex = () => {
    const found = tabs().findIndex((t) => t.getAttribute('aria-selected') === 'true');
    return found >= 0 ? found : 0;
  };
  let active = selectedIndex();

  const updateIndicator = () => {
    if (!indicator) return;
    const tab = tabs()[active];
    if (!tab) return;
    const inset = 12;
    const width = Math.max(0, tab.offsetWidth - inset * 2);
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translateX(${tab.offsetLeft + inset}px)`;
  };

  const select = (index: number, opts: { focus?: boolean; emitEvent?: boolean; scroll?: boolean } = {}) => {
    const list = tabs();
    if (index < 0 || index >= list.length) return;
    if (isDisabled(list[index])) return;
    active = index;
    list.forEach((tab, i) => {
      const sel = i === index;
      tab.setAttribute('aria-selected', sel ? 'true' : 'false');
      tab.tabIndex = sel ? 0 : -1;
      const panel = panelOf(tab);
      if (panel) panel.hidden = !sel;
    });
    // 没写 aria-controls 时回退：切换同级面板
    if (!list.some((t) => t.getAttribute('aria-controls'))) {
      const panels = $$<HTMLElement>('.m3e-tabs__panel', el.parentElement ?? document);
      panels.forEach((p, i) => {
        p.hidden = i !== index;
      });
    }
    updateIndicator();
    if (opts.scroll) {
      list[index].scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
    if (opts.focus) list[index].focus({ preventScroll: true });
    if (opts.emitEvent !== false) {
      emit('tab-change', { index, tab: list[index], panel: panelOf(list[index]) });
    }
  };

  select(active, { emitEvent: false });

  const scrollable = el.classList.contains('m3e-tabs--scrollable');
  const roving = createRoving(el, {
    items: enabledTabs,
    orientation,
    loop: el.dataset.m3eLoop !== 'false',
    activeIndex: Math.max(0, enabledTabs().indexOf(tabs()[active])),
    signal,
    onMove: (i, item, focus) => {
      const real = tabs().indexOf(item);
      select(real, { emitEvent: true, scroll: scrollable });
      if (focus) item.focus({ preventScroll: true });
    },
    onActivate: (i, item) => {
      select(tabs().indexOf(item), { emitEvent: true });
    },
  });

  el.addEventListener(
    'click',
    (ev) => {
      const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>(TAB_SELECTOR);
      if (!target || !el.contains(target)) return;
      const index = tabs().indexOf(target);
      if (index < 0 || isDisabled(target)) return;
      // 当前已选中项重复点击仍允许（emit tab-change 便于“回到顶部/刷新”场景）
      select(index, { emitEvent: true, scroll: scrollable });
      const enabledIndex = enabledTabs().indexOf(target);
      if (enabledIndex >= 0) roving.setActive(enabledIndex, false);
    },
    { signal },
  );

  observeResize(el, () => updateIndicator(), signal);
  // 标签尺寸/字体加载后更新
  document.fonts?.ready.then(() => requestAnimationFrame(updateIndicator));
  const firstPanel = panelOf(tabs()[active]);
  if (firstPanel && !firstPanel.hasAttribute('tabindex')) firstPanel.tabIndex = 0;
  tabs().forEach((tab) => {
    const panel = panelOf(tab);
    if (panel && !panel.hasAttribute('tabindex')) panel.tabIndex = 0;
  });
});
