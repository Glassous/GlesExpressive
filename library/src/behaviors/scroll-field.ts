/** Scroll Field：滚轮式选择输入（滚动吸附、点击、键盘选择） */
import { clamp } from './core/dom';
import { registerBehavior } from './core/init';
import { prefersReducedMotion } from './core/motion';

registerBehavior('scroll-field', ({ el, signal, emit }) => {
  const list = el.querySelector<HTMLElement>('.m3e-scroll-field__list');
  if (!list) return;

  const getItems = () => Array.from(el.querySelectorAll<HTMLElement>('.m3e-scroll-field__item'));
  if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
  if (!el.hasAttribute('role')) el.setAttribute('role', 'listbox');
  list.setAttribute('role', 'presentation');

  const itemHeight = () => getItems()[0]?.getBoundingClientRect().height || 40;

  let selected = Math.max(
    0,
    getItems().findIndex((it) => it.getAttribute('aria-selected') === 'true'),
  );

  const select = (index: number, opts: { scroll?: boolean; notify?: boolean } = {}) => {
    const items = getItems();
    if (items.length === 0) return;
    const i = clamp(index, 0, items.length - 1);
    selected = i;
    items.forEach((it, j) => {
      it.setAttribute('aria-selected', String(j === i));
      it.id ||= `${el.id || 'm3e-sf'}-opt-${j}`;
    });
    const item = items[i];
    const value = item.dataset.value ?? (item.textContent ?? '').trim();
    el.dataset.m3eValue = value;
    el.setAttribute('aria-activedescendant', item.id);
    if (opts.scroll !== false) {
      list.scrollTo({ top: i * itemHeight(), behavior: prefersReducedMotion(el) ? 'auto' : 'smooth' });
    }
    if (opts.notify !== false) {
      emit('change', { value, index: i, text: (item.textContent ?? '').trim() });
    }
  };

  // 点击选择
  list.addEventListener(
    'click',
    (ev) => {
      const item = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-scroll-field__item');
      if (!item) return;
      const idx = getItems().indexOf(item);
      if (idx >= 0) select(idx);
    },
    { signal },
  );

  // 滚动结束吸附同步（scrollend + 兜底防抖）
  let timer = 0;
  let syncing = false;
  const syncFromScroll = () => {
    if (syncing) return;
    const h = itemHeight();
    const idx = Math.round(list.scrollTop / h);
    const items = getItems();
    const target = clamp(idx, 0, items.length - 1);
    if (target !== selected) {
      syncing = true;
      select(target, { scroll: false });
      requestAnimationFrame(() => {
        syncing = false;
      });
    } else {
      // 对齐吸附修正
      const exact = selected * h;
      if (Math.abs(list.scrollTop - exact) > 1) {
        list.scrollTo({ top: exact, behavior: prefersReducedMotion(el) ? 'auto' : 'smooth' });
      }
    }
  };
  list.addEventListener(
    'scrollend',
    () => {
      clearTimeout(timer);
      syncFromScroll();
    },
    { signal },
  );
  list.addEventListener(
    'scroll',
    () => {
      clearTimeout(timer);
      timer = window.setTimeout(syncFromScroll, 120);
    },
    { signal, passive: true },
  );

  // 键盘
  el.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        select(selected + 1);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        select(selected - 1);
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        select(0);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        select(getItems().length - 1);
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        emit('select', { value: el.dataset.m3eValue ?? '', index: selected });
      }
    },
    { signal },
  );

  // 初始定位
  requestAnimationFrame(() => {
    select(selected, { scroll: false, notify: false });
    list.scrollTop = selected * itemHeight();
  });
});
