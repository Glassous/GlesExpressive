/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, unknown>;
  export default component;
}

declare module '@gles/m3e' {
  export interface BehaviorContext {
    el: HTMLElement;
    signal: AbortSignal;
    emit: (name: string, detail?: unknown) => void;
  }
  export type BehaviorFactory = (ctx: BehaviorContext) => void;
  export function initM3E(root?: Element | null): void;
  export function destroyM3E(root?: Element | null): void;
  export function refreshM3E(root?: Element | null): void;
  export function registerBehavior(name: string, factory: BehaviorFactory): void;
  export function hasBehavior(name: string): boolean;
  export function emit(target: Element, name: string, detail?: unknown): boolean;
  export function onCustom<T = unknown>(target: EventTarget, name: string, handler: (detail: T, ev: Event) => void, signal?: AbortSignal): void;
  export interface ShapePoint {
    x: number;
    y: number;
  }
  export function morphShape(from: string, to: string, progress: number, size?: number): string;
  export function morphShapeCss(from: string, to: string, progress: number): string;
  export function morphShapeData(from: string, to: string, progress: number, size?: number): ShapePoint[];
  export function getShapeIds(): string[];
  export function getShape(id: string): unknown;
  export function animateSpring(target: Element, property: string, from: number, to: number, options?: unknown): () => void;
  export function readSpringConfig(el: Element): unknown;
  export function trapFocus(container: HTMLElement, options?: unknown): () => void;
  export function openLayer(el: HTMLElement, options?: unknown): { id: string; el: HTMLElement; close: () => void };
  export interface SnackbarOptions {
    message: string;
    icon?: string;
    actionLabel?: string;
    onAction?: () => void;
    closeButton?: boolean;
    duration?: number;
    host?: Element | null;
  }
  export interface SnackbarHandle {
    close: () => void;
    update: (options: Partial<SnackbarOptions>) => void;
  }
  export function showSnackbar(options: SnackbarOptions): SnackbarHandle;
}
