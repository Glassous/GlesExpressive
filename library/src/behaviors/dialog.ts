/** 对话框行为：原生 <dialog> 顶层展示、淡入淡出、Esc/遮罩关闭、动作事件 */
import { registerBehavior } from './core/init';
import { $$ } from './core/dom';

function matchTrigger(trigger: HTMLElement, id: string): boolean {
  const raw = trigger.dataset.m3eDialogOpen ?? trigger.dataset.m3eOpenDialog ?? '';
  const target = raw.replace(/^#/, '');
  return target === id || raw === id;
}

registerBehavior('dialog', ({ el, signal, emit }) => {
  if (!(el instanceof HTMLDialogElement)) return;
  const id = el.id;
  if (!id) return;

  let closing = false;
  let lastFocus: HTMLElement | null = null;
  let lastAction: string | null = null;

  const finishClose = (action: string | null) => {
    closing = false;
    delete el.dataset.m3eClosing;
    if (el.open) el.close();
    el.dispatchEvent(new Event('m3e-closing-end'));
    if (action) {
      emit('dialog-action', { action, dialog: el });
      if (action === 'confirm') emit('dialog-confirm', { action, dialog: el });
      else if (action === 'dismiss' || action === 'cancel') emit('dialog-dismiss', { action, dialog: el });
    }
    emit('dialog-close', { action, dialog: el });
    lastFocus?.focus?.({ preventScroll: true });
    lastFocus = null;
  };

  const close = (action: string | null = 'dismiss') => {
    if (!el.open || closing) return;
    closing = true;
    lastAction = action;
    el.dataset.m3eClosing = 'true';
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      el.removeEventListener('transitionend', onEnd);
      if (el.open) finishClose(lastAction);
    };
    const onEnd = (ev: TransitionEvent) => {
      if (ev.target === el.querySelector('.m3e-dialog__content') || ev.target === el) finish();
    };
    el.addEventListener('transitionend', onEnd);
    const timer = window.setTimeout(finish, 260);
  };

  const open = () => {
    if (el.open || closing) return;
    lastFocus = (document.activeElement as HTMLElement | null) ?? null;
    el.dataset.m3eOpen = 'true';
    el.showModal();
    emit('dialog-open', { dialog: el });
  };

  // 打开触发器（文档级委托，按 id 匹配）
  document.addEventListener(
    'click',
    (ev) => {
      const trigger = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-m3e-dialog-open], [data-m3e-open-dialog]');
      if (!trigger) return;
      if (!matchTrigger(trigger, id)) return;
      ev.preventDefault();
      open();
    },
    { signal },
  );

  // 内部关闭按钮
  el.addEventListener(
    'click',
    (ev) => {
      const closer = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-m3e-dialog-close]');
      if (closer && el.contains(closer)) {
        ev.preventDefault();
        const action = closer.dataset.m3eDialogClose || 'dismiss';
        close(action);
        return;
      }
      // 点击遮罩（dialog 自身而非内容）
      const target = ev.target as HTMLElement;
      if (target === el && el.dataset.m3eDismissOnScrim !== 'false' && !el.classList.contains('m3e-dialog--no-scrim-dismiss')) {
        close('backdrop');
      }
    },
    { signal },
  );

  // Esc / cancel
  el.addEventListener(
    'cancel',
    (ev) => {
      ev.preventDefault();
      if (el.dataset.m3eDismissible !== 'false' && el.dataset.m3eLayerDismissible !== 'false') close('escape');
    },
    { signal },
  );

  // 原生 close 同步事件
  el.addEventListener(
    'close',
    () => {
      if (closing) return;
      delete el.dataset.m3eOpen;
      const action = lastAction;
      lastAction = null;
      emit('dialog-close', { action, dialog: el });
      lastFocus?.focus?.({ preventScroll: true });
      lastFocus = null;
    },
    { signal },
  );

  signal.addEventListener(
    'abort',
    () => {
      if (el.open) el.close();
      delete el.dataset.m3eOpen;
      delete el.dataset.m3eClosing;
    },
    { once: true },
  );

  (el as HTMLDialogElement & { m3eDialog?: { open: () => void; close: (action?: string) => void } }).m3eDialog = {
    open,
    close: (action = 'dismiss') => close(action),
  };

  // 若初始带 open 属性，转为受控状态
  if (el.hasAttribute('open')) {
    el.close();
    requestAnimationFrame(open);
  }

  // 记录初始关闭按钮，便于外部查询
  void $$('[data-m3e-dialog-close]', el);
});
