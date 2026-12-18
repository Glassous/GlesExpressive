/** Search：SearchBar 展开/收起搜索视图、清除、建议项选择、Esc 关闭 */
import { registerBehavior } from './core/init';

registerBehavior('search', ({ el, signal, emit }) => {
  const input = el.querySelector<HTMLInputElement>('.m3e-search-bar__input');
  const view = el.querySelector<HTMLElement>('.m3e-search-bar__view');
  if (!input) return;

  const leading = el.querySelector<HTMLElement>('.m3e-search-bar__leading');
  const trailing = el.querySelector<HTMLElement>('.m3e-search-bar__trailing');
  const scrim = el.querySelector<HTMLElement>('.m3e-search-bar__scrim');

  const isExpanded = () => el.hasAttribute('data-m3e-expanded');

  const expand = (focusInput = true) => {
    if (isExpanded()) return;
    el.setAttribute('data-m3e-expanded', '');
    view?.removeAttribute('inert');
    if (focusInput) input.focus({ preventScroll: true });
    emit('open');
  };

  const collapse = (returnFocus = true) => {
    if (!isExpanded()) return;
    el.removeAttribute('data-m3e-expanded');
    if (view) view.setAttribute('inert', '');
    if (returnFocus) leading?.focus({ preventScroll: true });
    emit('close');
  };

  if (view) view.setAttribute('inert', '');

  input.addEventListener(
    'focus',
    () => {
      if (view && !view.hidden) expand(false);
    },
    { signal },
  );

  input.addEventListener(
    'input',
    () => {
      if (view && !view.hidden) expand(false);
      emit('input', { value: input.value });
    },
    { signal },
  );

  trailing?.addEventListener(
    'click',
    (ev) => {
      ev.stopPropagation();
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      emit('clear');
    },
    { signal },
  );

  leading?.addEventListener(
    'click',
    () => {
      if (isExpanded()) collapse();
      else expand();
    },
    { signal },
  );

  scrim?.addEventListener('click', () => collapse(), { signal });

  view?.addEventListener(
    'click',
    (ev) => {
      const item = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-search-view__item');
      if (!item) return;
      const query = item.dataset.m3eQuery ?? (item.textContent ?? '').trim();
      input.value = query;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      emit('select', { query, item });
      collapse();
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'Escape' && isExpanded()) {
        ev.preventDefault();
        ev.stopPropagation();
        collapse();
      }
    },
    { signal, capture: true },
  );

  // 视图内上下键移动建议项
  view?.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      const items = Array.from(view.querySelectorAll<HTMLElement>('.m3e-search-view__item'));
      if (items.length === 0) return;
      ev.preventDefault();
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next = ev.key === 'ArrowDown' ? (current + 1) % items.length : (current - 1 + items.length) % items.length;
      items[Math.max(0, next)]?.focus();
    },
    { signal },
  );

  signal.addEventListener('abort', () => {
    el.removeAttribute('data-m3e-expanded');
  });
});
