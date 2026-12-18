/** Toolbar 行为：浮动/停靠工具栏溢出菜单（放不下的图标按钮收入 more 菜单） */
import { registerBehavior } from './core/init';
import { $$ } from './core/dom';
import { createOverflow } from './core/measure';
import { openPopover, type PopoverHandle } from './core/popover';
import type { Placement } from './core/anchor';

registerBehavior('toolbar', ({ el, signal }) => {
  const overflowBtn = el.querySelector<HTMLElement>('.m3e-toolbar__overflow, [data-m3e-toolbar-overflow]');
  if (!overflowBtn) return;
  if (el.classList.contains('m3e-toolbar--vertical')) return;

  overflowBtn.setAttribute('aria-haspopup', 'menu');
  overflowBtn.setAttribute('aria-expanded', 'false');

  const items = () =>
    $$<HTMLElement>(':scope > .m3e-icon-btn, :scope > .m3e-btn, :scope > [data-m3e-toolbar-item]', el).filter(
      (item) => item !== overflowBtn,
    );

  let hiddenItems: HTMLElement[] = [];
  let popover: PopoverHandle | null = null;
  let menu: HTMLElement | null = null;
  let session: AbortController | null = null;

  const closeMenu = () => {
    popover?.close();
  };

  createOverflow(el, {
    items,
    moreButton: overflowBtn,
    gap: 4,
    signal,
    onChange: (hidden) => {
      hiddenItems = hidden;
    },
  });

  const buildMenu = (sources: HTMLElement[]): HTMLElement => {
    const m = document.createElement('div');
    m.className = 'm3e-menu';
    m.setAttribute('role', 'menu');
    sources.forEach((src) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm3e-menu__item';
      btn.setAttribute('role', 'menuitem');
      const iconNode = src.querySelector<HTMLElement>('.m3e-icon');
      const icon = document.createElement('span');
      icon.className = 'm3e-icon m3e-menu__icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = iconNode?.textContent?.trim() || 'more_horiz';
      const label = document.createElement('span');
      label.className = 'm3e-menu__label';
      label.textContent = src.dataset.m3eLabel ?? src.getAttribute('aria-label') ?? src.textContent?.trim() ?? '';
      btn.append(icon, label);
      btn.addEventListener('click', () => {
        src.click();
        closeMenu();
      });
      m.appendChild(btn);
    });
    return m;
  };

  const openMenu = () => {
    if (popover) return;
    if (hiddenItems.length === 0) return;
    menu = buildMenu(hiddenItems);
    session = new AbortController();
    const placement = (el.dataset.m3eOverflowPlacement as Placement | undefined) ?? 'top-end';
    overflowBtn.setAttribute('aria-expanded', 'true');
    popover = openPopover({
      anchor: overflowBtn,
      content: menu,
      placement,
      offset: 4,
      onClose: () => {
        popover = null;
        session?.abort();
        session = null;
        overflowBtn.setAttribute('aria-expanded', 'false');
        const m = menu;
        menu = null;
        m?.remove();
      },
    });
    requestAnimationFrame(() => {
      const first = menu?.querySelector<HTMLElement>('.m3e-menu__item');
      first?.focus({ preventScroll: true });
    });
  };

  overflowBtn.addEventListener(
    'click',
    (ev) => {
      ev.preventDefault();
      if (popover) closeMenu();
      else openMenu();
    },
    { signal },
  );

  overflowBtn.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        if (!popover) openMenu();
      }
    },
    { signal },
  );

  signal.addEventListener(
    'abort',
    () => {
      popover?.close();
      session?.abort();
      menu?.remove();
    },
    { once: true },
  );
});
