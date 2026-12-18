/** Slider：实时进度填充、值气泡、区间双滑块防交叉、轨道点击、m3e:input / m3e:change 事件 */
import { clamp } from './core/dom';
import { registerBehavior } from './core/init';
import { observeResize } from './core/measure';

const num = (input: HTMLInputElement) => {
  const min = input.min === '' ? 0 : parseFloat(input.min);
  const max = input.max === '' ? 100 : parseFloat(input.max);
  const step = input.step === '' || input.step === 'any' ? 1 : parseFloat(input.step);
  return { min, max, step, value: parseFloat(input.value || '0') };
};

registerBehavior('slider', ({ el, signal, emit }) => {
  const inputs = Array.from(el.querySelectorAll<HTMLInputElement>('.m3e-slider__input'));
  if (inputs.length === 0) return;

  const indicator = el.querySelector<HTMLElement>('.m3e-slider__value-indicator');
  const isRange = inputs.length > 1;
  let activeInput: HTMLInputElement | null = null;

  // 垂直滑块：原生输入旋转后宽度需等于容器高度，按实际高度同步
  if (el.classList.contains('m3e-slider--vertical')) {
    const syncLength = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) el.style.setProperty('--m3e-slider-length', `${h}px`);
    };
    syncLength();
    observeResize(el, syncLength, signal);
  }
  // 记录原始范围（不能在防交叉时改写 min/max 属性，否则百分比计算会失真）
  const bounds = inputs.map((input) => {
    const n = num(input);
    return { min: n.min, max: n.max };
  });

  const fractionOf = (index: number) => {
    const input = inputs[index];
    const { min, max } = bounds[index];
    const { value } = num(input);
    return max === min ? 0 : clamp((value - min) / (max - min), 0, 1);
  };

  const apply = () => {
    if (!isRange) {
      const f = fractionOf(0);
      const p = f * 100;
      el.style.setProperty('--m3e-slider-start', '0%');
      el.style.setProperty('--m3e-slider-start-gap', '0px');
      el.style.setProperty('--m3e-slider-end', `${p}%`);
      el.style.setProperty('--m3e-slider-pos', `${p}%`);
      if (indicator) indicator.textContent = inputs[0].value;
      return;
    }
    const [startInput, endInput] = inputs;
    // 防交叉：以值域比较（而非百分比），避免不同 min/max 失真
    if (num(startInput).value > num(endInput).value) {
      if (activeInput === startInput) endInput.value = startInput.value;
      else startInput.value = endInput.value;
    }
    const pStart = fractionOf(0) * 100;
    const pEnd = fractionOf(1) * 100;
    el.style.setProperty('--m3e-slider-start', `${Math.min(pStart, pEnd)}%`);
    el.style.setProperty('--m3e-slider-start-gap', '8px');
    el.style.setProperty('--m3e-slider-end', `${Math.max(pStart, pEnd)}%`);
    const activeIndex = activeInput === startInput ? 0 : 1;
    el.style.setProperty('--m3e-slider-pos', `${fractionOf(activeIndex) * 100}%`);
    if (indicator) indicator.textContent = `${startInput.value} – ${endInput.value}`;
  };

  const payload = () => {
    if (!isRange) return { value: num(inputs[0]).value };
    return { start: num(inputs[0]).value, end: num(inputs[1]).value };
  };

  for (const input of inputs) {
    input.addEventListener(
      'input',
      () => {
        activeInput = input;
        apply();
        emit('input', payload());
      },
      { signal },
    );
    input.addEventListener(
      'change',
      () => {
        activeInput = input;
        apply();
        emit('change', payload());
      },
      { signal },
    );
    input.addEventListener(
      'focus',
      () => {
        activeInput = input;
        apply();
      },
      { signal },
    );
    input.addEventListener(
      'pointerdown',
      () => {
        activeInput = input;
        el.dataset.m3eDragging = 'true';
      },
      { signal, passive: true },
    );
  }

  // 拖动结束标记
  const endDrag = () => {
    delete el.dataset.m3eDragging;
  };
  window.addEventListener('pointerup', endDrag, { signal });
  window.addEventListener('pointercancel', endDrag, { signal });
  for (const input of inputs) {
    input.addEventListener('pointerup', endDrag, { signal });
    input.addEventListener('blur', endDrag, { signal });
  }

  // 区间滑块：点击轨道移动最近的手柄（输入本身不接受指针事件，仅 thumb 可点）
  if (isRange) {
    el.addEventListener(
      'pointerdown',
      (ev) => {
        const target = ev.target as HTMLElement;
        if (target.classList.contains('m3e-slider__input')) return; // 命中 thumb
        const rect = el.getBoundingClientRect();
        const rtl = getComputedStyle(el).direction === 'rtl';
        let ratio = (ev.clientX - rect.left) / rect.width;
        if (rtl) ratio = 1 - ratio;
        ratio = clamp(ratio, 0, 1);
        const [startInput, endInput] = inputs;
        const dStart = Math.abs(ratio - fractionOf(0));
        const dEnd = Math.abs(ratio - fractionOf(1));
        const chosen = dStart <= dEnd ? startInput : endInput;
        const { min, max, step } = num(chosen);
        const raw = min + ratio * (max - min);
        const snapped = Math.round((raw - min) / step) * step + min;
        chosen.value = String(clamp(Number(snapped.toFixed(6)), min, max));
        activeInput = chosen;
        apply();
        emit('input', payload());
        emit('change', payload());
        chosen.focus({ preventScroll: true });
      },
      { signal },
    );
  }

  apply();
});
