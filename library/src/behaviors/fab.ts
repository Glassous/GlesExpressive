/** FAB 按压态跟踪：触屏/鼠标按下时设置 data-m3e-pressed 以驱动态形变 */
import { registerBehavior } from './core/init';

registerBehavior('fab', ({ el, signal }) => {
  const targets: HTMLElement[] = el.matches('.m3e-fab, .m3e-ext-fab')
    ? [el]
    : Array.from(el.querySelectorAll<HTMLElement>('.m3e-fab, .m3e-ext-fab'));

  const setPressed = (t: HTMLElement, value: boolean) => {
    if (value) t.dataset.m3ePressed = 'true';
    else delete t.dataset.m3ePressed;
  };

  for (const t of targets) {
    if ((t as HTMLButtonElement).disabled) continue;
    t.addEventListener('pointerdown', () => setPressed(t, true), { signal });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
      t.addEventListener(ev, () => setPressed(t, false), { signal });
    }
    t.addEventListener('keydown', (ev) => {
      if (ev.key === ' ' || ev.key === 'Enter') setPressed(t, true);
    }, { signal });
    t.addEventListener('keyup', () => setPressed(t, false), { signal });
    t.addEventListener('blur', () => setPressed(t, false), { signal });
  }
});
