import { createApp } from 'vue';
import '@gles/m3e/style.css';
import '@gles/m3e/legacy.css';
import './styles/demo.css';
import App from './App.vue';
import { router } from './router';
import { m3eDirective } from './directives/m3e';
import { initTheme } from './composables/useTheme';

initTheme();
initM3EAfterNavigation();
createApp(App).use(router).directive('m3e', m3eDirective).mount('#app');

function initM3EAfterNavigation() {
  import('@gles/m3e').then(({ initM3E }) => {
    router.isReady().then(() => initM3E(document.body));
    router.afterEach(() => {
      requestAnimationFrame(() => initM3E(document.body));
    });
  });
}
