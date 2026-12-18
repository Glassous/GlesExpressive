/** Snackbar 行为：自动消失、动作与关闭事件、全局单例宿主管理 */
import { registerBehavior } from './core/init';
import { emit } from './core/events';
import { uid } from './core/dom';

export interface SnackbarOptions {
  message: string;
  actionLabel?: string;
  closeButton?: boolean;
  icon?: string;
  twoLine?: boolean;
  duration?: number;
  host?: HTMLElement | null;
  onAction?: () => void;
  onClose?: () => void;
}

export interface SnackbarHandle {
  el: HTMLElement;
  dismiss: (reason?: string) => void;
}

interface ActiveSnackbar extends SnackbarHandle {
  timer: number;
}

const activeByHost = new WeakMap<HTMLElement, ActiveSnackbar>();

function ensureHost(host?: HTMLElement | null): HTMLElement {
  if (host) return host;
  let global = document.getElementById('m3e-snackbar-host');
  if (!global) {
    global = document.createElement('div');
    global.id = 'm3e-snackbar-host';
    global.className = 'm3e-snackbar-host';
    global.setAttribute('role', 'status');
    global.setAttribute('aria-live', 'polite');
    global.setAttribute('aria-atomic', 'false');
    document.body.appendChild(global);
  }
  return global;
}

export function showSnackbar(options: SnackbarOptions): SnackbarHandle {
  const host = ensureHost(options.host);
  const prev = activeByHost.get(host);
  if (prev) prev.dismiss('replace');

  const duration = options.duration ?? 4000;
  const el = document.createElement('div');
  el.className = 'm3e-snackbar';
  if (options.twoLine) el.classList.add('m3e-snackbar--two-line');
  el.setAttribute('role', 'status');
  el.id = uid('m3e-snackbar');

  if (options.icon) {
    const icon = document.createElement('span');
    icon.className = 'm3e-icon m3e-snackbar__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = options.icon;
    el.appendChild(icon);
  }

  const message = document.createElement('span');
  message.className = 'm3e-snackbar__message';
  message.textContent = options.message;
  el.appendChild(message);

  let timer = 0;
  let dismissed = false;

  const handle: ActiveSnackbar = {
    el,
    timer: 0,
    dismiss: (reason = 'timeout') => {
      if (dismissed) return;
      dismissed = true;
      window.clearTimeout(timer);
      el.removeAttribute('data-m3e-visible');
      const remove = () => {
        el.remove();
        if (activeByHost.get(host) === handle) activeByHost.delete(host);
        emit(host, 'snackbar-hide', { reason, snackbar: el });
        options.onClose?.();
      };
      window.setTimeout(remove, 220);
    },
  };

  if (options.actionLabel) {
    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'm3e-btn m3e-btn--text m3e-btn--sm m3e-snackbar__action';
    const label = document.createElement('span');
    label.className = 'm3e-btn__label';
    label.textContent = options.actionLabel;
    action.appendChild(label);
    action.addEventListener('click', () => {
      emit(el, 'snackbar-action', { action: options.actionLabel, snackbar: el });
      options.onAction?.();
      handle.dismiss('action');
    });
    el.appendChild(action);
  }

  if (options.closeButton) {
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'm3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-snackbar__close';
    close.setAttribute('aria-label', 'Dismiss');
    const icon = document.createElement('span');
    icon.className = 'm3e-icon m3e-icon--sm';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = 'close';
    close.appendChild(icon);
    close.addEventListener('click', () => {
      emit(el, 'snackbar-close', { snackbar: el });
      handle.dismiss('close');
    });
    el.appendChild(close);
  }

  host.appendChild(el);
  activeByHost.set(host, handle);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!dismissed) el.setAttribute('data-m3e-visible', 'true');
    });
  });
  emit(host, 'snackbar-show', { snackbar: el });

  if (duration > 0) {
    timer = window.setTimeout(() => handle.dismiss('timeout'), duration);
  }
  handle.timer = timer;
  return handle;
}

/** 从触发器读取配置并展示 */
function showFromTrigger(trigger: HTMLElement, host: HTMLElement): SnackbarHandle {
  const message = trigger.dataset.m3eMessage ?? trigger.getAttribute('data-m3e-show-snackbar') ?? '';
  const durationRaw = trigger.dataset.m3eDuration;
  return showSnackbar({
    message,
    actionLabel: trigger.dataset.m3eAction || undefined,
    closeButton: trigger.hasAttribute('data-m3e-close') || durationRaw === '0',
    icon: trigger.dataset.m3eIcon || undefined,
    twoLine: trigger.hasAttribute('data-m3e-two-line'),
    duration: durationRaw !== undefined ? Number(durationRaw) : 4000,
    host,
  });
}

let globalBound = false;

function bindGlobalTriggers(): void {
  if (globalBound || typeof document === 'undefined') return;
  globalBound = true;
  document.addEventListener('click', (ev) => {
    const trigger = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-m3e-show-snackbar]');
    if (!trigger) return;
    ev.preventDefault();
    const direct = trigger.closest<HTMLElement>('.m3e-snackbar-host');
    const scope = trigger.closest<HTMLElement>('[data-m3e="snackbar"]');
    const scopedHost = direct ?? scope?.querySelector<HTMLElement>('.m3e-snackbar-host') ?? null;
    showFromTrigger(trigger, ensureHost(scopedHost));
  });
}

bindGlobalTriggers();

registerBehavior('snackbar', ({ el, signal }) => {
  const host = el.classList.contains('m3e-snackbar-host') ? el : el.querySelector<HTMLElement>('.m3e-snackbar-host');
  if (host) {
    if (!host.hasAttribute('role')) host.setAttribute('role', 'status');
    if (!host.hasAttribute('aria-live')) host.setAttribute('aria-live', 'polite');
  }
  // 销毁时清理该作用域内生成的临时宿主
  signal.addEventListener(
    'abort',
    () => {
      const own = el.querySelectorAll<HTMLElement>('.m3e-snackbar-host[data-m3e-created]');
      own.forEach((n) => n.remove());
    },
    { once: true },
  );
});
