import { reactive, watch } from 'vue';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ContrastMode = 'standard' | 'medium' | 'high';
export type MotionScheme = 'expressive' | 'standard';

export interface ThemeState {
  theme: ThemeMode;
  contrast: ContrastMode;
  motion: MotionScheme;
  direction: 'ltr' | 'rtl';
  reducedMotion: boolean;
  compactNav: boolean;
}

const STORAGE_KEY = 'gles-m3e-theme';

const defaults: ThemeState = {
  theme: 'system',
  contrast: 'standard',
  motion: 'expressive',
  direction: 'ltr',
  reducedMotion: false,
  compactNav: false,
};

function load(): ThemeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    return { ...defaults, ...(JSON.parse(raw) as Partial<ThemeState>) };
  } catch {
    return { ...defaults };
  }
}

export const themeState = reactive<ThemeState>(load());

function apply(): void {
  const root = document.documentElement;
  if (themeState.theme === 'system') root.removeAttribute('data-m3e-theme');
  else root.setAttribute('data-m3e-theme', themeState.theme);
  if (themeState.contrast === 'standard') root.removeAttribute('data-m3e-contrast');
  else root.setAttribute('data-m3e-contrast', themeState.contrast);
  if (themeState.motion === 'expressive') root.removeAttribute('data-m3e-motion');
  else root.setAttribute('data-m3e-motion', themeState.motion);
  if (themeState.reducedMotion) root.setAttribute('data-m3e-reduced-motion', 'true');
  else root.removeAttribute('data-m3e-reduced-motion');
  root.setAttribute('dir', themeState.direction);
  root.lang = 'zh-CN';
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...themeState, compactNav: false }));
  } catch {
    /* 忽略隐私模式下的存储失败 */
  }
}

let initialized = false;
export function initTheme(): void {
  if (initialized) return;
  initialized = true;
  apply();
  // 系统深浅色变化时无需手动处理（CSS prefers-color-scheme 负责），但重新应用属性以保持一致
  watch(() => [themeState.theme, themeState.contrast, themeState.motion, themeState.direction, themeState.reducedMotion], apply, { deep: true });
}

export function resetTheme(): void {
  Object.assign(themeState, defaults, { compactNav: themeState.compactNav });
}
