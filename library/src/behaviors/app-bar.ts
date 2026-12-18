/** App Bar 行为：滚动后填充容器与 Level2 阴影；flexible 变体滚动折叠 */
import { registerBehavior } from './core/init';

registerBehavior('app-bar', ({ el, signal }) => {
  const container = el.closest<HTMLElement>('[data-m3e-scroll-container], .m3e-scroll-area');
  const flexible = el.classList.contains('m3e-app-bar--medium-flexible') || el.classList.contains('m3e-app-bar--large-flexible');
  const collapseThreshold = Number(el.dataset.m3eCollapseThreshold ?? 32);
  const alwaysScrolled = el.dataset.m3eScrollBehavior === 'always';

  const update = () => {
    const y = alwaysScrolled ? 1 : container ? container.scrollTop : window.scrollY || document.documentElement.scrollTop || 0;
    const scrolled = y > 0;
    if (scrolled) el.setAttribute('data-m3e-scrolled', 'true');
    else el.removeAttribute('data-m3e-scrolled');
    if (flexible) {
      const collapsed = y > collapseThreshold;
      if (collapsed) el.setAttribute('data-m3e-collapsed', 'true');
      else el.removeAttribute('data-m3e-collapsed');
    }
  };

  if (alwaysScrolled) {
    update();
    return;
  }

  if (container) {
    container.addEventListener('scroll', update, { passive: true, signal });
  } else {
    window.addEventListener('scroll', update, { passive: true, signal });
  }
  update();
});
