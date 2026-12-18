/** Split Button：尾部菜单展开/收起、键盘导航、m3e:split-menu-select 事件 */
import { registerBehavior } from './core/init';
import { openPopover, type PopoverHandle } from './core/popover';

registerBehavior('split-button', ({ el, signal, emit }) => {
  const trailing = el.querySelector<HTMLElement>('.m3e-split-btn__trailing');
  const menu = el.querySelector<HTMLElement>('.m3e-menu');
  if (!trailing || !menu) return;

  trailing.setAttribute('aria-haspopup', 'menu');
  trailing.setAttribute('aria-expanded', 'false');
  menu.setAttribute('role', 'menu');

  let pop: PopoverHandle | null = null;

  const getItems = () => Array.from(menu.querySelectorAll<HTMLElement>('.m3e-menu__item:not(:disabled)'));

  const close = (focusTrailing = false) => {
    if (!pop) return;
    pop.close();
    pop = null;
    trailing.setAttribute('aria-expanded', 'false');
    if (focusTrailing) trailing.focus({ preventScroll: true });
  };

  const open = (focusFirst = false) => {
    if (pop) return;
    pop = openPopover({
      anchor: trailing,
      content: menu,
      placement: 'bottom-end',
      offset: 4,
      onClose: () => {
        pop = null;
        trailing.setAttribute('aria-expanded', 'false');
      },
    });
    trailing.setAttribute('aria-expanded', 'true');
    emit('split-menu-open');
    if (focusFirst) requestAnimationFrame(() => getItems()[0]?.focus());
  };

  trailing.addEventListener(
    'click',
    () => {
      if (pop) close(true);
      else open(false);
    },
    { signal },
  );

  trailing.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        open(true);
      }
    },
    { signal },
  );

  menu.addEventListener(
    'keydown',
    (ev) => {
      const list = getItems();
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
        close();
      }
    },
    { signal },
  );

  menu.addEventListener(
    'click',
    (ev) => {
      const item = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-menu__item');
      if (!item || item.hasAttribute('disabled')) return;
      emit('split-menu-select', { label: (item.querySelector('.m3e-menu__label')?.textContent ?? item.textContent ?? '').trim(), item });
      close(true);
    },
    { signal },
  );

  signal.addEventListener('abort', () => close());
});
