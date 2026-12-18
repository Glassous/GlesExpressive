/** 通用浮动层：挂载 / 定位 / 外部点击 / Esc / 焦点归还 / 清理 */
import { autoReposition, positionFloating, type Placement } from './anchor';

export interface PopoverOptions {
  anchor: HTMLElement;
  content: HTMLElement;
  placement?: Placement;
  offset?: number;
  /** 是否把 content 挂到 body（默认 true；若 content 已在 body 下保持原位） */
  appendToBody?: boolean;
  /** 关闭时把焦点还给 anchor（默认 true） */
  returnFocus?: boolean;
  onClose?: () => void;
}

export interface PopoverHandle {
  close: () => void;
  reposition: () => void;
  content: HTMLElement;
}

/** 同一时刻只保留一个“轻量弹出层”（菜单 / tooltip / 溢出菜单互斥） */
let activeLightPopover: { close: () => void } | null = null;

export function openPopover(options: PopoverOptions): PopoverHandle {
  const { anchor, content, placement = 'bottom-start', offset = 4, appendToBody = true, returnFocus = true, onClose } = options;
  activeLightPopover?.close();

  const originalParent = content.parentElement;
  const originalNext = content.nextSibling;
  if (appendToBody && content.parentElement !== document.body) document.body.appendChild(content);
  content.hidden = false;
  content.dataset.m3ePopover = 'true';
  positionFloating(anchor, content, { placement, offset });
  const stopAuto = autoReposition(anchor, content, { placement, offset });
  let closed = false;

  const onPointerDown = (ev: PointerEvent) => {
    const target = ev.target as Node;
    if (content.contains(target) || anchor.contains(target)) return;
    handle.close();
  };
  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      handle.close();
    }
  };
  // 延后注册，避免触发打开的这次点击立刻关闭
  requestAnimationFrame(() => {
    if (closed) return;
    document.addEventListener('pointerdown', onPointerDown, true);
  });
  document.addEventListener('keydown', onKeyDown, true);

  const handle: PopoverHandle = {
    content,
    reposition: () => positionFloating(anchor, content, { placement, offset }),
    close: () => {
      if (closed) return;
      closed = true;
      stopAuto();
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      content.hidden = true;
      delete content.dataset.m3ePopover;
      if (appendToBody && originalParent && content.parentElement === document.body) {
        originalParent.insertBefore(content, originalNext && originalNext.parentElement === originalParent ? originalNext : null);
      }
      if (activeLightPopover === handle) activeLightPopover = null;
      onClose?.();
      if (returnFocus && content.contains(document.activeElement)) {
        anchor.focus({ preventScroll: true });
      }
    },
  };
  activeLightPopover = handle;
  return handle;
}
