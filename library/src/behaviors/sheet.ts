/** 底部面板 / 侧边面板 / 模态导航轨行为：<dialog> 顶层、滑入滑出、遮罩、拖拽手柄关闭 */
import { registerBehavior } from './core/init';
import { clamp } from './core/dom';

function matchTrigger(trigger: HTMLElement, id: string): boolean {
  const raw = trigger.dataset.m3eOpenSheet ?? trigger.dataset.m3eSheetOpen ?? '';
  const target = raw.replace(/^#/, '');
  return target === id || raw === id;
}

registerBehavior('sheet', ({ el, signal, emit }) => {
  if (!(el instanceof HTMLDialogElement)) return;
  const id = el.id;
  if (!id) return;

  const isSide = el.classList.contains('m3e-sheet--side');
  const isBottom = el.classList.contains('m3e-sheet--bottom');
  let closing = false;
  let lastFocus: HTMLElement | null = null;

  const duration = (): number => {
    const raw = getComputedStyle(el).transitionDuration;
    const first = parseFloat(raw) || 0.4;
    return raw.includes('ms') ? first : first * 1000;
  };

  const close = (reason = 'dismiss') => {
    if (!el.open || closing) return;
    closing = true;
    el.dataset.m3eClosing = 'true';
    el.style.removeProperty('transition');
    el.style.removeProperty('transform');
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      el.removeEventListener('transitionend', onEnd);
      closing = false;
      delete el.dataset.m3eClosing;
      delete el.dataset.m3eOpen;
      if (el.open) el.close();
      emit('sheet-close', { reason, sheet: el });
      lastFocus?.focus?.({ preventScroll: true });
      lastFocus = null;
    };
    const onEnd = (ev: TransitionEvent) => {
      if (ev.target === el) finish();
    };
    el.addEventListener('transitionend', onEnd);
    const timer = window.setTimeout(finish, Math.max(120, duration() + 80));
  };

  const open = () => {
    if (el.open || closing) return;
    lastFocus = (document.activeElement as HTMLElement | null) ?? null;
    el.dataset.m3eOpen = 'true';
    el.showModal();
    emit('sheet-open', { sheet: el });
  };

  document.addEventListener(
    'click',
    (ev) => {
      const trigger = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-m3e-open-sheet], [data-m3e-sheet-open]');
      if (!trigger || !matchTrigger(trigger, id)) return;
      ev.preventDefault();
      open();
    },
    { signal },
  );

  el.addEventListener(
    'click',
    (ev) => {
      const target = ev.target as HTMLElement;
      const closer = target.closest<HTMLElement>('[data-m3e-sheet-close], [data-m3e-dialog-close]');
      if (closer && el.contains(closer)) {
        ev.preventDefault();
        close(closer.getAttribute('data-m3e-sheet-close') || 'dismiss');
        return;
      }
      if (target === el && el.dataset.m3eDismissOnScrim !== 'false') close('backdrop');
    },
    { signal },
  );

  el.addEventListener(
    'cancel',
    (ev) => {
      ev.preventDefault();
      if (el.dataset.m3eDismissible !== 'false' && el.dataset.m3eLayerDismissible !== 'false') close('escape');
    },
    { signal },
  );

  el.addEventListener(
    'close',
    () => {
      delete el.dataset.m3eOpen;
      delete el.dataset.m3eClosing;
    },
    { signal },
  );

  // 底部面板：拖拽手柄下滑关闭
  const handle = el.querySelector<HTMLElement>('.m3e-sheet__handle-area');
  if (isBottom && handle) {
    let startY = 0;
    let startTime = 0;
    let delta = 0;
    let dragging = false;

    const onMove = (ev: PointerEvent) => {
      if (!dragging) return;
      delta = Math.max(0, ev.clientY - startY);
      el.style.transform = `translateY(${delta}px)`;
      el.style.transition = 'none';
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = delta / elapsed;
      el.style.removeProperty('transition');
      if (delta > 96 || velocity > 0.6) {
        el.style.removeProperty('transform');
        el.style.transition = 'none';
        el.offsetHeight; // 强制回流，让关闭过渡从当前位移开始
        el.style.removeProperty('transition');
        close('drag');
      } else {
        el.style.removeProperty('transform');
      }
      delta = 0;
    };

    handle.addEventListener(
      'pointerdown',
      (ev) => {
        if (ev.button !== 0 && ev.pointerType === 'mouse') return;
        dragging = true;
        startY = ev.clientY;
        startTime = Date.now();
        delta = 0;
        try {
          handle.setPointerCapture?.(ev.pointerId);
        } catch {
          // 合成事件或不支持指针捕获时忽略
        }
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      },
      { signal },
    );
  }

  signal.addEventListener(
    'abort',
    () => {
      if (el.open) el.close();
      delete el.dataset.m3eOpen;
      delete el.dataset.m3eClosing;
    },
    { once: true },
  );

  (el as HTMLDialogElement & { m3eSheet?: { open: () => void; close: (reason?: string) => void } }).m3eSheet = {
    open,
    close: (reason = 'api') => close(reason),
  };

  if (el.hasAttribute('open')) {
    el.close();
    requestAnimationFrame(open);
  }

  // 防止未使用告警
  void clamp;
  void isSide;
});
