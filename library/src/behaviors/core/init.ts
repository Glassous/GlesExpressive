/** 行为注册表与生命周期：initM3E / destroyM3E 幂等 */
import { emit } from './events';

export interface BehaviorContext {
  el: HTMLElement;
  signal: AbortSignal;
  emit: (name: string, detail?: unknown) => void;
}

export type BehaviorFactory = (ctx: BehaviorContext) => void;

interface Instance {
  behavior: string;
  destroy: () => void;
}

const registry = new Map<string, BehaviorFactory>();
const instances = new WeakMap<HTMLElement, Map<string, Instance>>();

export function registerBehavior(name: string, factory: BehaviorFactory): void {
  registry.set(name, factory);
}

export function hasBehavior(name: string): boolean {
  return registry.has(name);
}

function initElement(el: HTMLElement): void {
  const names = (el.dataset.m3e ?? '').split(/\s+/).filter(Boolean);
  for (const name of names) {
    const factory = registry.get(name);
    if (!factory) {
      console.warn(`[m3e] 未注册的行为：${name}`);
      continue;
    }
    let map = instances.get(el);
    if (!map) {
      map = new Map();
      instances.set(el, map);
    }
    if (map.has(name)) continue;
    const ac = new AbortController();
    map.set(name, { behavior: name, destroy: () => ac.abort() });
    try {
      factory({ el, signal: ac.signal, emit: (ev, detail) => emit(el, ev, detail) });
    } catch (err) {
      map.delete(name);
      console.error(`[m3e] 行为初始化失败：${name}`, err);
    }
  }
}

/** 初始化 root 自身及子树内全部 [data-m3e] 元素（幂等） */
export function initM3E(root: Element | null = document.body): void {
  if (!root) return;
  const targets: HTMLElement[] = [];
  if (root instanceof HTMLElement && root.matches('[data-m3e]')) targets.push(root);
  root.querySelectorAll<HTMLElement>('[data-m3e]').forEach((el) => targets.push(el));
  for (const el of targets) initElement(el);
}

/** 销毁 root 自身及子树内全部行为实例（幂等）；重复 init 会重新创建 */
export function destroyM3E(root: Element | null = document.body): void {
  if (!root) return;
  const targets: HTMLElement[] = [];
  if (root instanceof HTMLElement && root.matches('[data-m3e]')) targets.push(root);
  root.querySelectorAll<HTMLElement>('[data-m3e]').forEach((el) => targets.push(el));
  for (const el of targets) {
    const map = instances.get(el);
    if (!map) continue;
    for (const inst of map.values()) {
      try {
        inst.destroy();
      } catch (err) {
        console.error(`[m3e] 行为销毁失败：${inst.behavior}`, err);
      }
    }
    map.clear();
    instances.delete(el);
  }
}

/** 销毁并重新初始化（行为参数变化后使用） */
export function refreshM3E(root: Element | null = document.body): void {
  destroyM3E(root);
  initM3E(root);
}
