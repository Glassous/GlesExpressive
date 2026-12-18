/** Carousel 行为：翻页按钮、键盘、分页点、视差与当前项同步 */
import { registerBehavior } from './core/init';
import { $$, clamp } from './core/dom';
import { observeResize } from './core/measure';
import { prefersReducedMotion } from './core/motion';

registerBehavior('carousel', ({ el, signal, emit }) => {
  const track = el.querySelector<HTMLElement>('.m3e-carousel__track');
  if (!track) return;
  const items = () => $$<HTMLElement>('.m3e-carousel__item', track);
  const prev = el.querySelector<HTMLButtonElement>('[data-m3e-carousel-prev], .m3e-carousel__prev');
  const next = el.querySelector<HTMLButtonElement>('[data-m3e-carousel-next], .m3e-carousel__next');
  const dots = $$<HTMLElement>('.m3e-carousel__dot', el);

  if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
  if (!track.hasAttribute('role')) track.setAttribute('role', 'group');
  if (!track.hasAttribute('aria-roledescription')) track.setAttribute('aria-roledescription', 'carousel');
  prev?.setAttribute('aria-label', prev.getAttribute('aria-label') ?? 'Previous');
  next?.setAttribute('aria-label', next.getAttribute('aria-label') ?? 'Next');
  if (prev && !prev.hasAttribute('aria-controls')) prev.setAttribute('aria-controls', track.id || '');
  if (next && !next.hasAttribute('aria-controls')) next.setAttribute('aria-controls', track.id || '');

  const isRtl = () => getComputedStyle(track).direction === 'rtl';
  const behavior = (): ScrollBehavior => (prefersReducedMotion() ? 'auto' : 'smooth');

  const stepSize = (): number => {
    const list = items();
    if (!list.length) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '8') || 8;
    return list[0].getBoundingClientRect().width + gap;
  };

  let currentIndex = 0;
  let raf = 0;

  const update = () => {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const pos = Math.abs(track.scrollLeft);
    if (prev) prev.disabled = pos <= 1;
    if (next) next.disabled = pos >= max - 1;

    // 当前项索引
    const list = items();
    const trackRect = track.getBoundingClientRect();
    const rtl = isRtl();
    let nearest = 0;
    let best = Infinity;
    list.forEach((item, i) => {
      const rect = item.getBoundingClientRect();
      const dist = rtl ? Math.abs(rect.right - trackRect.right) : Math.abs(rect.left - trackRect.left);
      // 视差：相对轨道中心偏移
      const centerDelta = rect.left + rect.width / 2 - (trackRect.left + trackRect.width / 2);
      const norm = centerDelta / Math.max(1, trackRect.width);
      const content = item.querySelector<HTMLElement>('.m3e-carousel__item-content');
      content?.style.setProperty('--m3e-carousel-parallax', `${clamp(-norm * 28, -28, 28).toFixed(2)}px`);
      if (dist < best) {
        best = dist;
        nearest = i;
      }
    });
    dots.forEach((dot, i) => {
      if (i === nearest) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (nearest !== currentIndex) {
      currentIndex = nearest;
      emit('carousel-change', { index: nearest, item: list[nearest] ?? null });
    }
  };

  const scheduleUpdate = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  };

  const scrollStep = (dir: 1 | -1) => {
    const s = stepSize();
    const left = dir * s * (isRtl() ? -1 : 1);
    track.scrollBy({ left, behavior: behavior() });
  };

  prev?.addEventListener('click', () => scrollStep(-1), { signal });
  next?.addEventListener('click', () => scrollStep(1), { signal });

  dots.forEach((dot, i) => {
    dot.addEventListener(
      'click',
      () => {
        const item = items()[i];
        if (!item) return;
        const delta = item.getBoundingClientRect().left - track.getBoundingClientRect().left;
        track.scrollTo({ left: track.scrollLeft + delta, behavior: behavior() });
      },
      { signal },
    );
  });

  track.addEventListener(
    'keydown',
    (ev) => {
      const rtl = isRtl();
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        scrollStep(rtl ? -1 : 1);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        scrollStep(rtl ? 1 : -1);
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        track.scrollTo({ left: rtl ? 0 : 0, behavior: behavior() });
      } else if (ev.key === 'End') {
        ev.preventDefault();
        const max = track.scrollWidth - track.clientWidth;
        track.scrollTo({ left: rtl ? -max : max, behavior: behavior() });
      }
    },
    { signal },
  );

  track.addEventListener('scroll', scheduleUpdate, { passive: true, signal });
  observeResize(track, scheduleUpdate, signal);
  requestAnimationFrame(update);
  document.fonts?.ready.then(scheduleUpdate);
  signal.addEventListener('abort', () => cancelAnimationFrame(raf), { once: true });
});
