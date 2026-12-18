/** 自定义事件：统一 m3e:* 命名空间，冒泡且可取消 */

export function emit(target: Element, name: string, detail: unknown = null): boolean {
  const ev = new CustomEvent(`m3e:${name}`, {
    bubbles: true,
    composed: true,
    cancelable: true,
    detail,
  });
  return target.dispatchEvent(ev);
}

export function onCustom<T = unknown>(
  target: EventTarget,
  name: string,
  handler: (detail: T, ev: Event) => void,
  signal?: AbortSignal,
): void {
  target.addEventListener(
    `m3e:${name}`,
    (ev) => handler((ev as CustomEvent<T>).detail, ev),
    signal ? { signal } : undefined,
  );
}
