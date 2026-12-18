/** Time Picker：时钟表盘（小时 12/24 制、分钟）、拖拽/点击/键盘、周期切换、m3e:change 事件 */
import { clamp } from './core/dom';
import { registerBehavior } from './core/init';

const pad = (n: number) => String(n).padStart(2, '0');

registerBehavior('time-picker', ({ el, signal, emit }) => {
  const dial = el.querySelector<HTMLElement>('.m3e-time-picker__dial');
  if (!dial) return;

  const is24 = el.classList.contains('m3e-time-picker--24h') || el.dataset.m3e24h === 'true';
  let hour = clamp(parseInt(el.dataset.m3eHour ?? '0', 10) || 0, 0, 23);
  let minute = clamp(parseInt(el.dataset.m3eMinute ?? '0', 10) || 0, 0, 59);
  let period: 'AM' | 'PM' = hour >= 12 ? 'PM' : 'AM';
  let mode: 'hour' | 'minute' = 'hour';

  const hourBtn = el.querySelector<HTMLElement>('.m3e-time-picker__field--hour');
  const minuteBtn = el.querySelector<HTMLElement>('.m3e-time-picker__field--minute');
  const periodBtns = Array.from(el.querySelectorAll<HTMLElement>('.m3e-time-picker__period-btn'));

  // 表盘结构
  dial.innerHTML = '';
  const track = document.createElement('div');
  track.className = 'm3e-time-picker__track';
  const center = document.createElement('div');
  center.className = 'm3e-time-picker__center';
  const handle = document.createElement('div');
  handle.className = 'm3e-time-picker__handle';
  const numberLayer = document.createElement('div');
  numberLayer.className = 'm3e-time-picker__numbers';
  numberLayer.style.cssText = 'position:absolute;inset:0;';
  dial.append(track, numberLayer, center, handle);

  const dialSize = () => dial.clientWidth || 256;
  const outerRadius = () => dialSize() / 2 - 32; // 96
  const innerRadius = () => dialSize() / 2 - 68; // 60

  const polar = (radius: number, degrees: number) => {
    const rad = (degrees * Math.PI) / 180;
    return { x: Math.sin(rad) * radius, y: -Math.cos(rad) * radius };
  };

  const displayHour = () => (is24 ? hour : hour % 12 === 0 ? 12 : hour % 12);
  const angleForHour = () => (displayHour() % 12) * 30;
  const hourRadius = () => (is24 && (hour === 0 || hour > 12) ? innerRadius() : outerRadius());
  const angleForMinute = () => minute * 6;

  const emitChange = () => {
    el.dataset.m3eHour = String(hour);
    el.dataset.m3eMinute = String(minute);
    emit('change', { hour, minute, time: `${pad(hour)}:${pad(minute)}`, period });
  };

  const renderNumbers = () => {
    numberLayer.innerHTML = '';
    const size = dialSize();
    const cx = size / 2;
    const cy = size / 2;
    const addNumber = (label: string, radius: number, angle: number, selected: boolean, inner = false) => {
      const p = polar(radius, angle);
      const span = document.createElement('span');
      span.className = 'm3e-time-picker__number' + (selected ? ' m3e-time-picker__number--selected' : '') + (inner ? ' m3e-time-picker__number--inner' : '');
      span.textContent = label;
      span.style.left = `${cx + p.x}px`;
      span.style.top = `${cy + p.y}px`;
      numberLayer.appendChild(span);
    };

    if (mode === 'hour') {
      for (let i = 1; i <= 12; i++) {
        const isSel = is24 ? hour === i : displayHour() === i;
        addNumber(String(i), outerRadius(), i * 30, isSel);
      }
      if (is24) {
        const innerValues = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0];
        for (const v of innerValues) {
          const sector = v % 12; // 0 → 12 点方向
          addNumber(v === 0 ? '00' : String(v), innerRadius(), sector * 30, hour === v, true);
        }
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const v = i * 5;
        const isSel = Math.round(minute / 5) % 12 === i;
        addNumber(pad(v), outerRadius(), i * 30, isSel);
      }
    }
  };

  const render = () => {
    if (hourBtn) hourBtn.textContent = pad(displayHour());
    if (minuteBtn) minuteBtn.textContent = pad(minute);
    hourBtn?.classList.toggle('m3e-time-picker__field--active', mode === 'hour');
    minuteBtn?.classList.toggle('m3e-time-picker__field--active', mode === 'minute');
    hourBtn?.setAttribute('aria-pressed', String(mode === 'hour'));
    minuteBtn?.setAttribute('aria-pressed', String(mode === 'minute'));
    for (const btn of periodBtns) {
      const p = (btn.dataset.period || btn.textContent?.trim()) as 'AM' | 'PM';
      btn.setAttribute('aria-pressed', String(p === period && !is24));
    }

    renderNumbers();

    const size = dialSize();
    const cx = size / 2;
    const cy = size / 2;
    const radius = mode === 'hour' ? hourRadius() : outerRadius();
    const angle = mode === 'hour' ? angleForHour() : angleForMinute();
    const p = polar(radius, angle);
    track.style.width = `${radius}px`;
    track.style.transform = `rotate(${angle}deg)`;
    handle.style.transform = `translate(${p.x}px, ${p.y}px)`;
    dial.setAttribute(
      'aria-label',
      mode === 'hour' ? `选择小时，当前 ${displayHour()}${is24 ? ' 时' : period}` : `选择分钟，当前 ${pad(minute)} 分`,
    );
  };

  const setHourFromValue = (value: number) => {
    if (is24) {
      hour = value === 0 ? 0 : value;
    } else {
      const h12 = value % 12; // 12 → 0
      hour = period === 'PM' ? (h12 === 0 ? 12 : h12 + 12) : h12;
    }
  };

  const pickFromPointer = (clientX: number, clientY: number) => {
    const rect = dial.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    let angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    const dist = Math.hypot(dx, dy);
    if (mode === 'hour') {
      const sector = Math.round(angle / 30) % 12; // 0 为 12 点方向
      if (is24 && dist < outerRadius() * 0.72) {
        const inner = sector === 0 ? 0 : sector + 12;
        hour = inner;
      } else {
        setHourFromValue(sector === 0 ? 12 : sector);
      }
    } else {
      minute = Math.round(angle / 6) % 60;
    }
    render();
  };

  let dragging = false;
  dial.addEventListener(
    'pointerdown',
    (ev) => {
      dragging = true;
      try {
        dial.setPointerCapture(ev.pointerId);
      } catch {
        // 合成事件或不支持指针捕获时忽略
      }
      pickFromPointer(ev.clientX, ev.clientY);
      dial.focus({ preventScroll: true });
    },
    { signal },
  );
  dial.addEventListener(
    'pointermove',
    (ev) => {
      if (!dragging) return;
      pickFromPointer(ev.clientX, ev.clientY);
    },
    { signal },
  );
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    emitChange();
    if (mode === 'hour') {
      mode = 'minute';
      render();
    }
  };
  dial.addEventListener('pointerup', endDrag, { signal });
  dial.addEventListener('pointercancel', endDrag, { signal });

  if (!dial.hasAttribute('tabindex')) dial.tabIndex = 0;
  dial.setAttribute('role', 'slider');
  dial.addEventListener(
    'keydown',
    (ev) => {
      let handled = true;
      if (mode === 'hour') {
        if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') setHourFromValue((displayHour() % 12) + 1 || 1);
        else if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') setHourFromValue(((displayHour() + 10) % 12) + 0 || 12);
        else handled = false;
      } else {
        if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') minute = (minute + 1) % 60;
        else if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') minute = (minute + 59) % 60;
        else handled = false;
      }
      if (!handled) return;
      ev.preventDefault();
      render();
      emitChange();
    },
    { signal },
  );

  hourBtn?.addEventListener(
    'click',
    () => {
      mode = 'hour';
      render();
    },
    { signal },
  );
  minuteBtn?.addEventListener(
    'click',
    () => {
      mode = 'minute';
      render();
    },
    { signal },
  );

  const onFieldKey = (field: 'hour' | 'minute') => (ev: KeyboardEvent) => {
    if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return;
    ev.preventDefault();
    if (field === 'hour') {
      if (is24) hour = (hour + (ev.key === 'ArrowUp' ? 1 : 23)) % 24;
      else {
        const h12 = ((displayHour() - 1 + (ev.key === 'ArrowUp' ? 1 : 11)) % 12) + 1;
        setHourFromValue(h12);
      }
    } else {
      minute = (minute + (ev.key === 'ArrowUp' ? 1 : 59)) % 60;
    }
    render();
    emitChange();
  };
  hourBtn?.addEventListener('keydown', onFieldKey('hour'), { signal });
  minuteBtn?.addEventListener('keydown', onFieldKey('minute'), { signal });

  for (const btn of periodBtns) {
    btn.addEventListener(
      'click',
      () => {
        const next = (btn.dataset.period || btn.textContent?.trim()) as 'AM' | 'PM';
        if (next === period) return;
        period = next;
        hour = next === 'PM' ? (hour < 12 ? hour + 12 : hour) : hour >= 12 ? hour - 12 : hour;
        render();
        emitChange();
      },
      { signal },
    );
  }

  el.querySelector<HTMLElement>('.m3e-time-picker__cancel')?.addEventListener('click', () => emit('cancel'), { signal });
  el.querySelector<HTMLElement>('.m3e-time-picker__confirm')?.addEventListener(
    'click',
    () => emit('confirm', { hour, minute, time: `${pad(hour)}:${pad(minute)}`, period }),
    { signal },
  );

  render();
});
