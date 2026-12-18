/** Button Group：standard 溢出测量 + 溢出菜单；connected 由 toggle 行为配合 data-m3e-toggle-group="single" 处理选中 */
import { registerBehavior } from './core/init';
import { createOverflow } from './core/measure';
import { openPopover, type PopoverHandle } from './core/popover';

registerBehavior('button-group', ({ el, signal }) => {
  const isStandard = el.classList.contains('m3e-btn-group--standard');

  // Standard 按钮组：官方 ExpandedRatio = 0.15，按压时交互项向外扩展并等量压缩相邻项（受相邻按钮内边距限制）
  if (isStandard) {
    let pressedBtn: HTMLElement | null = null;
    let lastWidths: number[] = [];
    const clearWidths = (items: HTMLElement[]) => {
      for (const it of items) {
        it.style.width = '';
        it.style.minWidth = '';
      }
      lastWidths = [];
    };
    const expand = (btn: HTMLElement) => {
      const items = Array.from(el.children).filter(
        (c): c is HTMLElement => c instanceof HTMLElement && c.matches('.m3e-btn'),
      );
      if (items.length < 2) return;
      const idx = items.indexOf(btn);
      if (idx < 0) return;
      const widths = items.map((i) => i.getBoundingClientRect().width);
      const next = widths.slice();
      const endPad = (i: number) => parseFloat(getComputedStyle(items[i]).paddingInlineEnd) || 0;
      const ratio = 0.15;
      if (idx > 0 && idx < items.length - 1) {
        const grow = Math.min((ratio * widths[idx]) / 2, endPad(idx - 1), endPad(idx + 1));
        const gl = Math.min(grow, widths[idx - 1]);
        const gr = Math.min(grow, widths[idx + 1]);
        next[idx - 1] -= gl;
        next[idx + 1] -= gr;
        next[idx] += gl + gr;
      } else if (idx === 0) {
        const grow = Math.min(ratio * widths[0], endPad(1), widths[1]);
        next[0] += grow;
        next[1] -= grow;
      } else {
        const grow = Math.min(ratio * widths[idx], endPad(idx - 1), widths[idx - 1]);
        next[idx] += grow;
        next[idx - 1] -= grow;
      }
      pressedBtn = btn;
      lastWidths = next;
      items.forEach((it, i) => {
        it.style.minWidth = `${Math.max(0, next[i])}px`;
        it.style.width = `${Math.max(0, next[i])}px`;
      });
    };
    const collapse = () => {
      if (!pressedBtn) return;
      const items = Array.from(el.children).filter(
        (c): c is HTMLElement => c instanceof HTMLElement && c.matches('.m3e-btn'),
      );
      clearWidths(items);
      pressedBtn = null;
      lastWidths = [];
    };
    el.addEventListener(
      'pointerdown',
      (ev) => {
        const btn = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-btn');
        if (!btn || !el.contains(btn) || (btn as HTMLButtonElement).disabled) return;
        expand(btn);
      },
      { signal },
    );
    const release = () => collapse();
    el.addEventListener('pointerup', release, { signal });
    el.addEventListener('pointercancel', release, { signal });
    el.addEventListener('pointerleave', release, { signal });
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
  }

  const overflowBtn = el.querySelector<HTMLElement>('.m3e-btn-group__overflow');
  if (!overflowBtn) return;

  const getItems = () =>
    Array.from(el.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement && c.matches('.m3e-btn') && c !== overflowBtn,
    );

  createOverflow(el, {
    items: getItems,
    moreButton: overflowBtn,
    hiddenClass: 'm3e-overflow-hidden',
    signal,
  });

  overflowBtn.setAttribute('aria-haspopup', 'menu');
  overflowBtn.setAttribute('aria-expanded', 'false');

  let pop: PopoverHandle | null = null;

  const closeMenu = (focusTrigger = false) => {
    if (!pop) return;
    pop.close();
    pop = null;
    overflowBtn.setAttribute('aria-expanded', 'false');
    if (focusTrigger) overflowBtn.focus({ preventScroll: true });
  };

  const openMenu = () => {
    const hiddenItems = getItems().filter((it) => it.classList.contains('m3e-overflow-hidden'));
    if (hiddenItems.length === 0) return;

    const menu = document.createElement('div');
    menu.className = 'm3e-menu m3e-menu--popover';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    menu.tabIndex = -1;

    for (const source of hiddenItems) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'm3e-menu__item';
      item.setAttribute('role', 'menuitem');
      const label = document.createElement('span');
      label.className = 'm3e-menu__label';
      label.textContent = (source.getAttribute('aria-label') || source.textContent || '').trim();
      item.appendChild(label);
      if (source.hasAttribute('aria-pressed')) item.setAttribute('aria-pressed', source.getAttribute('aria-pressed') ?? 'false');
      if (source.hasAttribute('disabled') || source.getAttribute('aria-disabled') === 'true') {
        item.disabled = true;
      }
      item.addEventListener('click', () => {
        source.click();
        closeMenu(true);
      });
      menu.appendChild(item);
    }

    menu.addEventListener('keydown', (ev) => {
      const list = Array.from(menu.querySelectorAll<HTMLElement>('.m3e-menu__item:not(:disabled)'));
      const current = list.indexOf(document.activeElement as HTMLElement);
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        list[(current + 1 + list.length) % list.length]?.focus();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        list[(current - 1 + list.length) % list.length]?.focus();
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        list[0]?.focus();
      } else if (ev.key === 'End') {
        ev.preventDefault();
        list[list.length - 1]?.focus();
      } else if (ev.key === 'Tab') {
        closeMenu();
      }
    });

    pop = openPopover({
      anchor: overflowBtn,
      content: menu,
      placement: 'bottom-end',
      onClose: () => {
        pop = null;
        overflowBtn.setAttribute('aria-expanded', 'false');
      },
    });
    overflowBtn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => menu.querySelector<HTMLElement>('.m3e-menu__item:not(:disabled)')?.focus());
  };

  overflowBtn.addEventListener(
    'click',
    () => {
      if (pop) closeMenu(true);
      else openMenu();
    },
    { signal },
  );

  overflowBtn.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'ArrowDown' && !pop) {
        ev.preventDefault();
        openMenu();
      }
    },
    { signal },
  );

  signal.addEventListener('abort', () => closeMenu());
});
