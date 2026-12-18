import type { Directive } from 'vue';
import { initM3E, destroyM3E } from '@gles/m3e';

/** v-m3e：挂载时初始化库行为，更新前销毁旧实例，卸载时清理 */
export const m3eDirective: Directive<HTMLElement> = {
  mounted(el) {
    initM3E(el);
  },
  updated(el) {
    destroyM3E(el);
    initM3E(el);
  },
  unmounted(el) {
    destroyM3E(el);
  },
};
