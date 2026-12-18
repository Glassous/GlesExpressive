/** Text Field：密码可见性切换、清除按钮、字符计数器、输入事件 */
import { registerBehavior } from './core/init';

registerBehavior('text-field', ({ el, signal, emit }) => {
  const input = el.querySelector<HTMLInputElement | HTMLTextAreaElement>('.m3e-text-field__input');
  if (!input) return;

  // 密码可见性切换
  const toggle = el.querySelector<HTMLElement>('[data-m3e-password-toggle]');
  if (toggle && input instanceof HTMLInputElement) {
    const applyLabel = (visible: boolean) => {
      toggle.setAttribute('aria-pressed', String(visible));
      toggle.setAttribute('aria-label', visible ? toggle.dataset.m3eLabelHide || '隐藏密码' : toggle.dataset.m3eLabelShow || '显示密码');
      const icon = toggle.querySelector<HTMLElement>('.m3e-icon');
      if (icon) icon.textContent = visible ? 'visibility_off' : 'visibility';
    };
    applyLabel(input.type === 'text');
    toggle.addEventListener(
      'click',
      () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        applyLabel(show);
        emit('password-toggle', { visible: show });
      },
      { signal },
    );
  }

  // 清除按钮
  const clearBtn = el.querySelector<HTMLElement>('[data-m3e-clear]');
  clearBtn?.addEventListener(
    'click',
    () => {
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      emit('clear');
    },
    { signal },
  );

  // 字符计数器
  const counter = el.querySelector<HTMLElement>('.m3e-text-field__counter');
  const maxLength =
    input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement
      ? input.maxLength > 0
        ? input.maxLength
        : 0
      : 0;
  if (counter && maxLength > 0) {
    const update = () => {
      counter.textContent = `${input.value.length}/${maxLength}`;
    };
    input.addEventListener('input', update, { signal });
    update();
  }

  input.addEventListener('input', () => emit('input', { value: input.value }), { signal });
  input.addEventListener('change', () => emit('change', { value: input.value }), { signal });
});
