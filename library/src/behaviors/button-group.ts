/** Button Group：standard 溢出测量 + 溢出菜单；connected 由 toggle 行为配合 data-m3e-toggle-group="single" 处理选中 */
import { registerBehavior } from './core/init';
import { createOverflow } from './core/measure';
import { openPopover, type PopoverHandle } from './core/popover';

registerBehavior('button-group', ({ el, signal }) => {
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
