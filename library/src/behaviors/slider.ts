/** Slider：实时进度填充、值气泡、区间双滑块防交叉、轨道点击、m3e:input / m3e:change 事件 */
import { clamp } from './core/dom';
import { registerBehavior } from './core/init';

const num = (input: HTMLInputElement) => {
  const min = input.min === '' ? 0 : parseFloat(input.min);
  const max = input.max === '' ? 100 : parseFloat(input.max);
  const step = input.step === '' || input.step === 'any' ? 1 : parseFloat(input.step);
  return { min, max, step, value: parseFloat(input.value || '0') };
};

const percentOf = (input: HTMLInputElement) => {
  const { min, max, value } = num(input);
  return max === min ? 0 : ((value - min) / (max - min)) * 100;
};

registerBehavior('slider', ({ el, signal, emit }) => {
  const inputs = Array.from(el.querySelectorAll<HTMLInputElement>('.m3e-slider__input'));
  if (inputs.length === 0) return;

  const indicator = el.querySelector<HTMLElement>('.m3e-slider__value-indicator');
  const isRange = inputs.length > 1;
  let activeInput: HTMLInputElement | null = null;

  const apply = () => {
    if (!isRange) {
      const p = percentOf(inputs[0]);
      el.style.setProperty('--m3e-slider-start', '0%');
      el.style.setProperty('--m3e-slider-end', `${p}%`);
      el.style.setProperty('--m3e-slider-pos', `${p}%`);
      if (indicator) indicator.textContent = inputs[0].value;
      return;
    }
    const [startInput, endInput] = inputs;
    // 防交叉
    const s = num(startInput);
    const e = num(endInput);
    if (s.value > e.value) {
      if (activeInput === startInput) endInput.value = startInput.value;
      else startInput.value = endInput.value;
    }
    startInput.max = endInput.value;
    // 注意：动态设置 max 后若原 max 更小需要保留上限信息，这里仅限制交叉范围
    endInput.min = startInput.value;
    const pStart = percentOf(startInput);
    const pEnd = percentOf(endInput);
    el.style.setProperty('--m3e-slider-start', `${Math.min(pStart, pEnd)}%`);
    el.style.setProperty('--m3e-slider-end', `${Math.max(pStart, pEnd)}%`);
    const active = activeInput ?? endInput;
    el.style.setProperty('--m3e-slider-pos', `${percentOf(active)}%`);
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
        const dStart = Math.abs(ratio - percentOf(startInput) / 100);
        const dEnd = Math.abs(ratio - percentOf(endInput) / 100);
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
