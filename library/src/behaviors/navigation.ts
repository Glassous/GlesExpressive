/** 导航行为：底部导航栏 / 宽导航轨的选中切换、重复点击事件、导航轨展开切换 */
import { registerBehavior } from './core/init';
import { $$ } from './core/dom';
import { emit } from './core/events';

const ITEM_SELECTOR = '.m3e-nav-bar__item, .m3e-nav-rail__item, .m3e-nav-dock__item, [data-m3e-nav-item]';

registerBehavior('navigation', ({ el, signal, emit: emitLocal }) => {
  const isDisabled = (item: HTMLElement) => item.hasAttribute('disabled') || item.getAttribute('aria-disabled') === 'true';

  const items = () =>
    $$<HTMLElement>(ITEM_SELECTOR, el).filter((item) => {
      // 只处理直属当前导航组件（避免嵌套导航互相干扰）
      const nav = item.closest('.m3e-nav-bar, .m3e-nav-rail, .m3e-nav-dock');
      if (nav && nav !== el && el.contains(nav)) return false;
      return !isDisabled(item);
    });

  const select = (item: HTMLElement, viaClick: boolean) => {
    const list = items();
    const wasCurrent = item.getAttribute('aria-current') === 'page' || item.getAttribute('aria-selected') === 'true';
    const value = item.dataset.m3eValue ?? item.getAttribute('data-value') ?? item.textContent?.trim() ?? '';
    if (wasCurrent && viaClick) {
      const re = emit(item, 'navigate-reselect', { item, value });
      emitLocal('navigate-reselect', { item, value, allowed: re });
      return;
    }
    const allowed = emit(item, 'navigate', { item, value, index: list.indexOf(item) });
    if (!allowed) return;
    list.forEach((other) => {
      if (other === item) {
        other.setAttribute('aria-current', 'page');
      } else {
        other.removeAttribute('aria-current');
        other.removeAttribute('aria-selected');
      }
    });
    emitLocal('navigate', { item, value, index: list.indexOf(item) });
  };

  el.addEventListener(
    'click',
    (ev) => {
      const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>(ITEM_SELECTOR);
      if (!target || !el.contains(target)) return;
      if (isDisabled(target)) {
        ev.preventDefault();
        return;
      }
      const nav = target.closest('.m3e-nav-bar, .m3e-nav-rail, .m3e-nav-dock');
      if (nav && nav !== el) return;
      // 链接默认跳转保留；按钮/无 href 仅切换状态
      select(target, true);
    },
    { signal },
  );

  // 导航轨展开/收合切换
  const rail = el.matches('.m3e-nav-rail') ? el : el.querySelector<HTMLElement>('.m3e-nav-rail');
  const toggles = $$<HTMLElement>('[data-m3e-rail-toggle]', el);
  toggles.forEach((toggle) => {
    const targetRail = toggle.closest('.m3e-nav-rail') ?? rail;
    if (!targetRail) return;
    toggle.setAttribute('aria-expanded', String(targetRail.hasAttribute('data-m3e-expanded')));
    toggle.addEventListener(
      'click',
      (ev) => {
        ev.preventDefault();
        const expanded = !targetRail.hasAttribute('data-m3e-expanded');
        if (expanded) targetRail.setAttribute('data-m3e-expanded', 'true');
        else targetRail.removeAttribute('data-m3e-expanded');
        toggles.forEach((t) => t.setAttribute('aria-expanded', String(expanded)));
        const icon = toggle.querySelector<HTMLElement>('.m3e-icon');
        if (icon) icon.textContent = expanded ? 'menu_open' : 'menu';
        if (!expanded) {
          // 收合前若焦点在项上，保持可见
          const activeEl = document.activeElement as HTMLElement | null;
          if (activeEl && targetRail.contains(activeEl)) activeEl.focus({ preventScroll: true });
        }
        emit(toggle, 'rail-toggle', { expanded, rail: targetRail });
      },
      { signal },
    );
  });
});
