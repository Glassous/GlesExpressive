/** Tooltip 行为：普通（悬浮/聚焦延迟显示）与富文本（可交互、指向已有元素） */
import { registerBehavior } from './core/init';
import { positionFloating, autoReposition, type Placement } from './core/anchor';
import { uid } from './core/dom';

registerBehavior('tooltip', ({ el, signal, emit }) => {
  const placement = (el.dataset.m3ePlacement ?? el.dataset.m3eTooltipPlacement ?? 'top') as Placement;
  const offset = Number(el.dataset.m3eTooltipOffset ?? 8);
  const triggerMode = (el.dataset.m3eTooltipTrigger ?? 'hover focus').split(/\s+/);
  const targetSel = el.dataset.m3eTooltipTarget;
  const text = el.dataset.m3eTooltip;

  let tip: HTMLElement | null = null;
  let isRich = false;

  if (targetSel) {
    tip = document.querySelector<HTMLElement>(targetSel);
    if (!tip) return;
    isRich = tip.classList.contains('m3e-tooltip--rich');
  } else if (text) {
    tip = document.createElement('div');
    tip.className = 'm3e-tooltip';
    tip.setAttribute('role', 'tooltip');
    tip.textContent = text;
    tip.hidden = true;
    document.body.appendChild(tip);
  } else {
    const inner = el.querySelector<HTMLElement>('.m3e-tooltip');
    if (!inner) return;
    tip = inner;
    isRich = tip.classList.contains('m3e-tooltip--rich');
  }

  const tipEl = tip;
  if (!tipEl.id) tipEl.id = uid('m3e-tooltip');
  const originalParent = tipEl.parentElement;
  const originalNext = tipEl.nextSibling;
  if (!targetSel) tipEl.hidden = true;

  let visible = false;
  let showTimer = 0;
  let hideTimer = 0;
  let stopAuto: (() => void) | null = null;

  const place = () => {
    positionFloating(el, tipEl, { placement, offset });
  };

  const show = () => {
    if (visible) return;
    visible = true;
    window.clearTimeout(hideTimer);
    if (!targetSel && tipEl.parentElement !== document.body) document.body.appendChild(tipEl);
    tipEl.hidden = false;
    place();
    stopAuto = autoReposition(el, tipEl, { placement, offset });
    requestAnimationFrame(() => {
      if (visible) tipEl.setAttribute('data-m3e-visible', 'true');
    });
    el.setAttribute('aria-describedby', tipEl.id);
    emit('tooltip-show', { tooltip: tipEl });
  };

  const hide = (reason = 'leave') => {
    if (!visible) return;
    visible = false;
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    stopAuto?.();
    stopAuto = null;
    tipEl.removeAttribute('data-m3e-visible');
    el.removeAttribute('aria-describedby');
    if (targetSel && originalParent) {
      // 富文本元素保持原位，仅隐藏
      window.setTimeout(() => {
        if (!visible) tipEl.hidden = true;
      }, 150);
    } else {
      window.setTimeout(() => {
        if (!visible) {
          tipEl.hidden = true;
          if (originalParent && tipEl.parentElement === document.body && !targetSel) {
            originalParent.insertBefore(tipEl, originalNext && originalNext.parentElement === originalParent ? originalNext : null);
          }
        }
      }, 150);
    }
    emit('tooltip-hide', { reason, tooltip: tipEl });
  };

  const scheduleShow = (delay: number) => {
    window.clearTimeout(hideTimer);
    window.clearTimeout(showTimer);
    showTimer = window.setTimeout(show, delay);
  };

  const scheduleHide = (delay: number) => {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => hide('leave'), delay);
  };

  const isHover = triggerMode.includes('hover');
  const isFocus = triggerMode.includes('focus');
  const isClick = triggerMode.includes('click');

  if (isHover) {
    el.addEventListener('pointerenter', () => scheduleShow(isRich ? 150 : 300), { signal });
    el.addEventListener('pointerleave', () => scheduleHide(isRich ? 300 : 100), { signal });
    // 富文本 tooltip 可交互：指针移入保持显示
    if (isRich) {
      tipEl.addEventListener('pointerenter', () => window.clearTimeout(hideTimer), { signal });
      tipEl.addEventListener('pointerleave', () => scheduleHide(200), { signal });
    }
  }

  if (isFocus) {
    el.addEventListener('focus', () => scheduleShow(0), { signal });
    el.addEventListener('blur', () => scheduleHide(100), { signal });
  }

  if (isClick) {
    el.addEventListener(
      'click',
      (ev) => {
        ev.preventDefault();
        if (visible) hide('click');
        else show();
      },
      { signal },
    );
  }

  // 富文本：点击外部 / Esc 关闭
  if (isRich) {
    document.addEventListener(
      'pointerdown',
      (ev) => {
        const t = ev.target as Node;
        if (!visible) return;
        if (el.contains(t) || tipEl.contains(t)) return;
        hide('outside');
      },
      { signal },
    );
  }

  document.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'Escape' && visible) hide('escape');
    },
    { signal },
  );

  signal.addEventListener(
    'abort',
    () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      stopAuto?.();
      tipEl.removeAttribute('data-m3e-visible');
      el.removeAttribute('aria-describedby');
      if (!targetSel) {
        tipEl.hidden = true;
        tipEl.remove();
      } else {
        tipEl.hidden = true;
      }
    },
    { once: true },
  );

  (el as HTMLElement & { m3eTooltip?: { show: () => void; hide: () => void; tooltip: HTMLElement } }).m3eTooltip = {
    show,
    hide: () => hide('api'),
    tooltip: tipEl,
  };
  if (!isHover && !isFocus && !isClick) {
    el.dataset.m3eTooltipReady = 'true';
  }
});
