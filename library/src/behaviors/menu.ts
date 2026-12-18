/** 菜单行为：触发器 + 菜单弹出、键盘导航、可勾选项、事件 */
import { registerBehavior } from './core/init';
import { $, $$ } from './core/dom';
import { openPopover, type PopoverHandle } from './core/popover';
import { createRoving } from './core/roving';
import type { Placement } from './core/anchor';
import { emit } from './core/events';

const MENU_ITEM_SELECTOR = '.m3e-menu__item, [role^="menuitem"]';

function menuItems(menu: HTMLElement): HTMLElement[] {
  return $$<HTMLElement>(MENU_ITEM_SELECTOR, menu).filter(
    (it) => it.getAttribute('aria-disabled') !== 'true' && !it.hasAttribute('disabled') && !it.hidden,
  );
}

function itemValue(item: HTMLElement): string {
  return item.dataset.m3eValue ?? (item.querySelector('.m3e-menu__label')?.textContent ?? item.textContent ?? '').trim();
}

function toggleCheckable(item: HTMLElement): boolean {
  const role = item.getAttribute('role');
  if (role === 'menuitemcheckbox' || role === 'menuitemradio') {
    const next = role === 'menuitemradio' ? 'true' : item.getAttribute('aria-checked') === 'true' ? 'false' : 'true';
    if (next === 'true') {
      const root = item.closest('.m3e-menu');
      if (role === 'menuitemradio' && root) {
        $$<HTMLElement>('[role="menuitemradio"]', root).forEach((other) => {
          if (other !== item) other.setAttribute('aria-checked', 'false');
        });
      }
    }
    item.setAttribute('aria-checked', next);
    return next === 'true';
  }
  if (item.classList.contains('m3e-menu__item--check')) {
    const next = item.getAttribute('aria-checked') !== 'true';
    item.setAttribute('aria-checked', String(next));
    return next;
  }
  return false;
}

registerBehavior('menu', ({ el, signal, emit: emitLocal }) => {
  const trigger = el.querySelector<HTMLElement>('[data-m3e-menu-trigger], [aria-haspopup="menu"]');
  const controls = trigger?.getAttribute('aria-controls');
  const menu =
    (controls ? document.getElementById(controls) : null) ??
    el.querySelector<HTMLElement>('.m3e-menu, [role="menu"]');
  if (!trigger || !menu) return;

  menu.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  if (!menu.id) menu.id = `m3e-menu-${Math.random().toString(36).slice(2, 8)}`;
  if (!trigger.hasAttribute('aria-controls')) trigger.setAttribute('aria-controls', menu.id);
  if (!menu.hasAttribute('role')) menu.setAttribute('role', 'menu');

  let popover: PopoverHandle | null = null;
  let session: AbortController | null = null;
  let openedAt = 0;

  const isOpen = () => popover !== null && !menu.hidden;

  const close = (reason = 'close') => {
    if (!popover) return;
    popover.close();
    popover = null;
    session?.abort();
    session = null;
    trigger.setAttribute('aria-expanded', 'false');
    el.removeAttribute('data-m3e-open');
    emitLocal('menu-close', { reason, menu });
  };

  const open = (focus: 'first' | 'last' | 'selected' | 'none' = 'first') => {
    if (isOpen()) return;
    session = new AbortController();
    openedAt = Date.now();
    el.dataset.m3eOpen = 'true';
    trigger.setAttribute('aria-expanded', 'true');
    const placement = (el.dataset.m3ePlacement as Placement | undefined) ?? 'bottom-start';
    popover = openPopover({
      anchor: trigger,
      content: menu,
      placement,
      offset: Number(el.dataset.m3eOffset ?? 4),
      onClose: () => {
        popover = null;
        session?.abort();
        session = null;
        trigger.setAttribute('aria-expanded', 'false');
        el.removeAttribute('data-m3e-open');
        emitLocal('menu-close', { reason: 'dismiss', menu });
      },
    });
    const list = menuItems(menu);
    if (list.length) {
      let index = 0;
      if (focus === 'last') index = list.length - 1;
      else if (focus === 'selected') {
        const found = list.findIndex(
          (it) => it.getAttribute('aria-checked') === 'true' || it.getAttribute('aria-current') === 'true' || it.classList.contains('m3e-menu__item--selected'),
        );
        index = found >= 0 ? found : 0;
      }
      createRoving(menu, {
        items: () => menuItems(menu),
        orientation: 'vertical',
        loop: true,
        activeIndex: index,
        signal: session.signal,
        onMove: (i, item, focusIt) => {
          if (focusIt) item.focus({ preventScroll: true });
        },
      }).setActive(index, focus !== 'none');
      // 首次聚焦：
      // 在 setActive 中已通过 focus 参数处理
      if (focus === 'none') {
        // 不移动焦点
      }
    }
    emitLocal('menu-open', { menu });
  };

  // 点击触发项切换
  trigger.addEventListener(
    'click',
    (ev) => {
      ev.preventDefault();
      // 防止同一 tick 内打开又被外部点击逻辑关闭
      if (Date.now() - openedAt < 60) return;
      if (isOpen()) close('trigger');
      else open('selected');
    },
    { signal },
  );

  // 键盘：触发器上 ArrowDown / ArrowUp 打开菜单
  trigger.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        if (!isOpen()) open('first');
        else menuItems(menu)[0]?.focus({ preventScroll: true });
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!isOpen()) open('last');
        else {
          const list = menuItems(menu);
          list[list.length - 1]?.focus({ preventScroll: true });
        }
      }
    },
    { signal },
  );

  // 菜单项点击
  menu.addEventListener(
    'click',
    (ev) => {
      const item = (ev.target as HTMLElement).closest<HTMLElement>(MENU_ITEM_SELECTOR);
      if (!item || !menu.contains(item)) return;
      if (item.getAttribute('aria-disabled') === 'true' || item.hasAttribute('disabled')) {
        ev.preventDefault();
        return;
      }
      const checkable = item.getAttribute('role') === 'menuitemcheckbox' || item.getAttribute('role') === 'menuitemradio' || item.classList.contains('m3e-menu__item--check');
      let checked: boolean | null = null;
      if (checkable) {
        checked = toggleCheckable(item);
        emit(item, 'menu-toggle', { value: itemValue(item), checked, item });
      }
      const keepOpen = checkable && item.dataset.m3eKeepOpen === 'true';
      const allowed = emit(item, 'menu-select', { value: itemValue(item), item, menu, checked });
      if (!allowed) {
        ev.preventDefault();
        return;
      }
      if (!keepOpen) close('select');
    },
    { signal },
  );

  // 悬停打开（可选）
  if (el.dataset.m3eTrigger === 'hover') {
    let timer = 0;
    const hoverOpen = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => open('none'), 120);
    };
    const hoverClose = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!menu.matches(':hover') && !trigger.matches(':hover')) close('hover');
      }, 160);
    };
    trigger.addEventListener('pointerenter', hoverOpen, { signal });
    trigger.addEventListener('pointerleave', hoverClose, { signal });
    menu.addEventListener('pointerenter', () => window.clearTimeout(timer), { signal });
    menu.addEventListener('pointerleave', hoverClose, { signal });
    signal.addEventListener('abort', () => window.clearTimeout(timer), { once: true });
  }

  // 外部关闭或销毁时清理
  signal.addEventListener(
    'abort',
    () => {
      if (popover) {
        popover.close();
        popover = null;
      }
      session?.abort();
      session = null;
      trigger.setAttribute('aria-expanded', 'false');
    },
    { once: true },
  );

  // 提供编程式 API
  (el as HTMLElement & { m3eMenu?: { open: () => void; close: () => void; menu: HTMLElement; trigger: HTMLElement } }).m3eMenu = {
    open: () => open('first'),
    close: () => close('api'),
    menu,
    trigger,
  };
});
