/** FAB Menu：展开/收起、遮罩、焦点与键盘导航、交错动画由 CSS 完成 */
import { registerBehavior } from './core/init';

registerBehavior('fab-menu', ({ el, signal, emit }) => {
  const trigger = el.querySelector<HTMLElement>('.m3e-fab-menu__trigger');
  const scrim = el.querySelector<HTMLElement>('.m3e-fab-menu__scrim');
  const getItems = () => Array.from(el.querySelectorAll<HTMLElement>('.m3e-fab-menu__item'));
  let isOpen = false;

  if (!trigger) return;
  trigger.setAttribute('aria-expanded', 'false');
  if (!trigger.hasAttribute('aria-haspopup')) trigger.setAttribute('aria-haspopup', 'menu');

  const setOpen = (value: boolean, focusTarget: 'none' | 'first' | 'last' | 'trigger' = 'none') => {
    isOpen = value;
    el.toggleAttribute('data-m3e-open', value);
    trigger.setAttribute('aria-expanded', String(value));
    emit(value ? 'fab-menu-open' : 'fab-menu-close');
    if (value && focusTarget === 'none') {
      // 鼠标打开时焦点仍在 trigger；键盘打开时聚焦条目
    }
    if (focusTarget !== 'none') {
      requestAnimationFrame(() => {
        if (focusTarget === 'trigger') trigger.focus({ preventScroll: true });
        else {
          const list = getItems();
          const target = focusTarget === 'first' ? list[0] : list[list.length - 1];
          target?.focus({ preventScroll: true });
        }
      });
    }
  };

  trigger.addEventListener(
    'click',
    () => {
      if (isOpen) setOpen(false);
      else setOpen(true, trigger.matches(':focus-visible') ? 'last' : 'none');
    },
    { signal },
  );

  scrim?.addEventListener(
    'click',
    () => {
      setOpen(false, 'trigger');
    },
    { signal },
  );

  getItems().forEach((item, index) => {
    item.addEventListener(
      'click',
      () => {
        emit('fab-menu-select', { index, label: (item.querySelector('.m3e-fab-menu__label')?.textContent ?? item.textContent ?? '').trim(), item });
        setOpen(false, 'trigger');
      },
      { signal },
    );
  });

  const focusables = () => [...getItems()].reverse().concat(trigger); // 视觉上自下而上导航

  el.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'Escape' && isOpen) {
        ev.preventDefault();
        ev.stopPropagation();
        setOpen(false, 'trigger');
        return;
      }
      if (!isOpen) {
        if ((ev.key === 'ArrowUp' || ev.key === 'ArrowDown') && ev.target === trigger) {
          ev.preventDefault();
          setOpen(true, ev.key === 'ArrowUp' ? 'last' : 'first');
        }
        return;
      }
      const list = focusables();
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
        // 允许焦点移动但关闭菜单
        setOpen(false);
      }
    },
    { signal },
  );

  // 点击菜单外部关闭（排除遮罩区域，遮罩自身处理）
  document.addEventListener(
    'pointerdown',
    (ev) => {
      if (!isOpen) return;
      const target = ev.target as Node;
      if (!el.contains(target) && !(scrim && scrim.contains(target))) setOpen(false);
    },
    { capture: true, signal },
  );

  signal.addEventListener('abort', () => {
    isOpen = false;
    el.removeAttribute('data-m3e-open');
  });
});
