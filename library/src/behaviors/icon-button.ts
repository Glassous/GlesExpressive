/** 通用 Toggle 行为：维护 aria-pressed / aria-checked、互斥组与 m3e:toggle 事件 */
import { isDisabled } from './core/dom';
import { registerBehavior } from './core/init';

registerBehavior('toggle', ({ el, signal, emit }) => {
  const useChecked = el.getAttribute('role') === 'switch' || el.getAttribute('role') === 'checkbox';
  const attr = useChecked ? 'aria-checked' : 'aria-pressed';

  const getState = () => el.getAttribute(attr) === 'true';
  const setState = (value: boolean, silent = false) => {
    el.setAttribute(attr, String(value));
    // 同步原生 checkbox / radio 的 checked（当其作为开关承载元素时）
    const native = el.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (native) native.checked = value;
    if (!silent) emit('toggle', { value, element: el });
  };

  if (!el.hasAttribute(attr)) {
    el.setAttribute(attr, el.dataset.m3eChecked === 'true' ? 'true' : 'false');
  }

  el.addEventListener(
    'click',
    (ev) => {
      if (isDisabled(el)) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        return;
      }
      const next = !getState();
      if (next) {
        // 互斥组：祖先 [data-m3e-toggle-group="single"] 内同 name 的 toggle 全部取消
        const group = el.closest('[data-m3e-toggle-group="single"]');
        if (group) {
          const groupName = el.dataset.m3eToggleName ?? '';
          group.querySelectorAll<HTMLElement>('[data-m3e~="toggle"]').forEach((sibling) => {
            if (sibling !== el && (sibling.dataset.m3eToggleName ?? '') === groupName) {
              sibling.setAttribute(attr, 'false');
            }
          });
        }
        // 单选按钮组语义：[role="radio"][data-m3e="toggle"] 或 input[name]
        const radioName = el.dataset.m3eRadioName;
        if (radioName) {
          document.querySelectorAll<HTMLElement>(`[data-m3e-radio-name="${CSS.escape(radioName)}"]`).forEach((sibling) => {
            if (sibling !== el) sibling.setAttribute(attr, 'false');
          });
        }
      }
      setState(next);
    },
    { signal },
  );

  // 键盘：非 button 元素支持 Enter / Space
  if (el.tagName !== 'BUTTON' && !el.hasAttribute('href')) {
    if (!el.hasAttribute('tabindex') && !el.hasAttribute('role')) el.tabIndex = 0;
    el.addEventListener(
      'keydown',
      (ev) => {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          el.click();
        }
      },
      { signal },
    );
  }
});
