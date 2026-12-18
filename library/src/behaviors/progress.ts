/** 进度指示器行为：为线性 / 圆形进度生成 SVG（平直或波浪），支持确定/不确定与属性驱动更新 */
import { registerBehavior } from './core/init';
import { clamp } from './core/dom';
import { observeResize } from './core/measure';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

/** 生成线性波形路径 */
function linearWavePath(width: number, amplitude: number, wavelength: number): string {
  const w = Math.max(width, 2);
  const step = 2;
  let d = '';
  for (let x = 0; x <= w; x += step) {
    const y = 5 + amplitude * Math.sin((2 * Math.PI * x) / wavelength);
    d += `${x === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(2)} `;
  }
  d += `L${w.toFixed(1)} 5`;
  return d.trim();
}

/** 生成圆形波形路径 */
function circularWavePath(size: number, radius: number, amplitude: number, wavelength: number): string {
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const waves = Math.max(1, Math.round(circumference / wavelength));
  const steps = 180;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = radius + amplitude * Math.sin(waves * t);
    const x = cx + r * Math.cos(t - Math.PI / 2);
    const y = cy + r * Math.sin(t - Math.PI / 2);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return `${d.trim()} Z`;
}

function isIndeterminate(el: HTMLElement): boolean {
  if (el.classList.contains('m3e-linear-progress--indeterminate') || el.classList.contains('m3e-circular-progress--indeterminate')) return true;
  const attr = el.getAttribute('data-m3e-indeterminate');
  return attr !== null && attr !== 'false';
}

registerBehavior('progress', ({ el, signal }) => {
  const circular = el.classList.contains('m3e-circular-progress') || el.dataset.m3eKind === 'circular';
  const wavy = el.classList.contains('m3e-linear-progress--wavy') || el.classList.contains('m3e-circular-progress--wavy') || el.dataset.m3eVariant === 'wavy';
  let indeterminate = isIndeterminate(el);

  if (!el.hasAttribute('role')) el.setAttribute('role', 'progressbar');
  if (!el.hasAttribute('aria-valuemin')) el.setAttribute('aria-valuemin', '0');
  if (!el.hasAttribute('aria-valuemax')) el.setAttribute('aria-valuemax', '100');

  const readValue = (): number => {
    const raw = el.dataset.m3eValue ?? el.getAttribute('aria-valuenow') ?? '0';
    return clamp(Number(raw) || 0, 0, 100);
  };

  let svg: SVGSVGElement | null = null;
  let active: SVGGeometryElement | null = null;

  const applyValue = () => {
    if (!active) return;
    if (indeterminate) {
      if (!circular) active.setAttribute('stroke-dasharray', '30 100');
      else active.setAttribute('stroke-dasharray', '18 82');
      if (el.hasAttribute('aria-valuenow')) el.removeAttribute('aria-valuenow');
      return;
    }
    const value = readValue();
    active.setAttribute('stroke-dasharray', `${value} 100`);
    if (el.getAttribute('aria-valuenow') !== String(value)) el.setAttribute('aria-valuenow', String(value));
  };

  const syncClasses = () => {
    if (circular) {
      el.classList.toggle('m3e-circular-progress--indeterminate', indeterminate);
    } else {
      el.classList.toggle('m3e-linear-progress--indeterminate', indeterminate);
    }
  };

  const build = () => {
    const rect = el.getBoundingClientRect();
    const old = el.querySelector<SVGSVGElement>('.m3e-linear-progress__svg, .m3e-circular-progress__svg');
    old?.remove();
    svg = null;
    active = null;

    if (circular) {
      const size = Math.max(8, Math.round(rect.width || 48));
      const s = svgEl('svg', {
        class: 'm3e-circular-progress__svg',
        viewBox: `0 0 ${size} ${size}`,
        'aria-hidden': 'true',
        focusable: 'false',
      });
      const radius = size / 2 - 4;
      const strokeWidth = 4;
      let track: SVGGeometryElement;
      let act: SVGGeometryElement;
      if (wavy) {
        const d = circularWavePath(size, radius, 1.6, 15);
        track = svgEl('path', { class: 'm3e-circular-progress__track', d, 'stroke-width': strokeWidth, 'stroke-linejoin': 'round' });
        act = svgEl('path', { class: 'm3e-circular-progress__active', d, 'stroke-width': strokeWidth, 'stroke-linejoin': 'round' });
      } else {
        track = svgEl('circle', { class: 'm3e-circular-progress__track', cx: size / 2, cy: size / 2, r: radius, 'stroke-width': strokeWidth });
        act = svgEl('circle', { class: 'm3e-circular-progress__active', cx: size / 2, cy: size / 2, r: radius, 'stroke-width': strokeWidth });
      }
      act.setAttribute('pathLength', '100');
      s.append(track, act);
      el.prepend(s);
      svg = s;
      active = act;
    } else {
      const width = Math.max(8, Math.round(rect.width || 240));
      const height = 10;
      const svg = svgEl('svg', {
        class: 'm3e-linear-progress__svg',
        viewBox: `0 0 ${width} ${height}`,
        preserveAspectRatio: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      });
      const strokeWidth = 4;
      let track: SVGGeometryElement;
      let act: SVGGeometryElement;
      if (wavy) {
        const wavelength = indeterminate || true ? (indeterminate ? 20 : 40) : 40;
        const d = linearWavePath(width - 2, 3, wavelength);
        track = svgEl('path', {
          class: 'm3e-linear-progress__track',
          d,
          transform: 'translate(1 0)',
          'stroke-width': strokeWidth,
          'stroke-linejoin': 'round',
        });
        act = svgEl('path', {
          class: 'm3e-linear-progress__active',
          d,
          transform: 'translate(1 0)',
          'stroke-width': strokeWidth,
          'stroke-linejoin': 'round',
        });
      } else {
        const d = `M2 5 L${width - 2} 5`;
        track = svgEl('path', { class: 'm3e-linear-progress__track', d, 'stroke-width': strokeWidth });
        act = svgEl('path', { class: 'm3e-linear-progress__active', d, 'stroke-width': strokeWidth });
      }
      act.setAttribute('pathLength', '100');
      svg.append(track, act);
      el.prepend(svg);
      active = act;
    }
    syncClasses();
    applyValue();
  };

  // 初始布局（等一帧确保尺寸）
  requestAnimationFrame(build);

  // 尺寸变化时重建（线性宽度、圆形尺寸）
  observeResize(el, () => build(), signal);

  // 属性驱动更新
  const mo = new MutationObserver((records) => {
    let needBuild = false;
    let needValue = false;
    for (const r of records) {
      const name = r.attributeName ?? '';
      if (name === 'data-m3e-indeterminate') {
        indeterminate = isIndeterminate(el);
        needBuild = true;
      } else if (name === 'data-m3e-value' || name === 'aria-valuenow') {
        needValue = true;
      } else if (name === 'class') {
        const nextIndet = isIndeterminate(el);
        if (nextIndet !== indeterminate) {
          indeterminate = nextIndet;
          needBuild = true;
        }
      }
    }
    if (needBuild) build();
    else if (needValue) applyValue();
  });
  mo.observe(el, { attributes: true, attributeFilter: ['data-m3e-value', 'aria-valuenow', 'data-m3e-indeterminate', 'class'] });
  signal.addEventListener('abort', () => mo.disconnect(), { once: true });

  (el as HTMLElement & { m3eProgress?: { setValue: (v: number) => void; setIndeterminate: (v: boolean) => void } }).m3eProgress = {
    setValue: (v: number) => {
      el.dataset.m3eValue = String(clamp(v, 0, 100));
      applyValue();
    },
    setIndeterminate: (v: boolean) => {
      if (v) el.setAttribute('data-m3e-indeterminate', 'true');
      else el.removeAttribute('data-m3e-indeterminate');
    },
  };
});
