/** Chip：可移除 trailing 按钮、m3e:remove 事件、按压状态跟踪 */
import { registerBehavior } from './core/init';
import { emit } from './core/events';

registerBehavior('chip', ({ el, signal }) => {
  const removeBtn = el.querySelector<HTMLElement>('[data-m3e-chip-remove], .m3e-chip__trailing[data-m3e-remove], button.m3e-chip__trailing');

  el.addEventListener(
    'pointerdown',
    () => {
      el.dataset.m3ePressed = 'true';
    },
    { signal, passive: true },
  );
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
    el.addEventListener(
      ev,
      () => {
        delete el.dataset.m3ePressed;
      },
      { signal, passive: true },
    );
  }

  if (removeBtn) {
    removeBtn.setAttribute('aria-label', removeBtn.getAttribute('aria-label') || 'Remove');
    removeBtn.addEventListener(
      'click',
      (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        // 若 m3e:remove 未被 preventDefault 且未标记保留，则默认移除 chip
        const notCanceled = emit(el, 'remove', { chip: el });
        if (notCanceled && !el.hasAttribute('data-m3e-keep')) el.remove();
      },
      { signal },
    );
  }

  // 供外部以命令方式触发的移除按钮（无 trailing 时跳过）
});
