/** Date Picker：日历网格渲染、月份翻页、单日/范围选择、键盘网格导航、m3e:change 等事件 */
import { registerBehavior } from './core/init';

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameMonth = (a: Date, y: number, m: number) => a.getFullYear() === y && a.getMonth() === m;

registerBehavior('date-picker', ({ el, signal, emit }) => {
  const grid = el.querySelector<HTMLElement>('.m3e-date-picker__grid');
  if (!grid) return;

  const isRange = el.classList.contains('m3e-date-picker--range') || el.dataset.m3eMode === 'range';
  const weekStart = Number(el.dataset.m3eWeekStart ?? '0') % 7;
  const locale = el.dataset.m3eLocale || document.documentElement.lang || 'zh-CN';
  const minIso = el.dataset.m3eMin || '';
  const maxIso = el.dataset.m3eMax || '';

  const today = new Date();
  const todayIso = toIso(today);

  let selected: string | null = el.dataset.m3eValue || null;
  let rangeStart: string | null = el.dataset.m3eStart || null;
  let rangeEnd: string | null = el.dataset.m3eEnd || null;

  const initialDate = selected ? fromIso(selected) : rangeStart ? fromIso(rangeStart) : today;
  let viewYear = initialDate.getFullYear();
  let viewMonth = initialDate.getMonth();
  let focusedIso: string = selected || rangeStart || (sameMonth(today, viewYear, viewMonth) ? todayIso : toIso(new Date(viewYear, viewMonth, 1)));

  const supportingEl = el.querySelector<HTMLElement>('.m3e-date-picker__supporting');
  const headlineEl = el.querySelector<HTMLElement>('.m3e-date-picker__headline');
  const monthLabelEl = el.querySelector<HTMLElement>('.m3e-date-picker__month-label');
  const weekdaysEl = el.querySelector<HTMLElement>('.m3e-date-picker__weekdays');

  const fmtFull = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });
  const fmtHeadline = new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' });
  const fmtMonth = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' });
  const fmtWeekdayShort = (d: Date) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d);

  const renderWeekdays = () => {
    if (!weekdaysEl) return;
    const base = new Date(2024, 0, 7); // 2024-01-07 是星期日
    weekdaysEl.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const span = document.createElement('span');
      span.textContent = fmtWeekdayShort(addDays(base, (weekStart + i) % 7));
      weekdaysEl.appendChild(span);
    }
  };

  const updateHeader = () => {
    if (monthLabelEl) monthLabelEl.textContent = fmtMonth.format(new Date(viewYear, viewMonth, 1));
    if (!headlineEl) return;
    if (isRange) {
      if (rangeStart && rangeEnd && rangeStart !== rangeEnd) {
        headlineEl.textContent = `${fmtHeadline.format(fromIso(rangeStart))} – ${fmtHeadline.format(fromIso(rangeEnd))}`;
      } else if (rangeStart) {
        headlineEl.textContent = `${fmtHeadline.format(fromIso(rangeStart))} –`;
      } else {
        headlineEl.textContent = el.dataset.m3eHeadline || '–';
      }
    } else if (selected) {
      headlineEl.textContent = fmtHeadline.format(fromIso(selected));
    } else {
      headlineEl.textContent = el.dataset.m3eHeadline || '–';
    }
  };

  const isDisabledDate = (iso: string) => {
    if (minIso && iso < minIso) return true;
    if (maxIso && iso > maxIso) return true;
    return false;
  };

  const render = () => {
    const first = new Date(viewYear, viewMonth, 1);
    const offset = (first.getDay() - weekStart + 7) % 7;
    const gridStart = addDays(first, -offset);

    grid.innerHTML = '';
    for (let row = 0; row < 6; row++) {
      const weekRow = document.createElement('div');
      weekRow.className = 'm3e-date-picker__weekrow';
      weekRow.setAttribute('role', 'row');
      for (let col = 0; col < 7; col++) {
        const date = addDays(gridStart, row * 7 + col);
        const iso = toIso(date);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'm3e-date-picker__day';
        btn.dataset.date = iso;
        btn.setAttribute('role', 'gridcell');
        btn.setAttribute('aria-label', fmtFull.format(date));
        btn.textContent = String(date.getDate());
        if (!sameMonth(date, viewYear, viewMonth)) btn.classList.add('m3e-date-picker__day--outside');
        if (iso === todayIso) {
          btn.classList.add('m3e-date-picker__day--today');
          btn.setAttribute('aria-current', 'date');
        }
        if (isDisabledDate(iso)) btn.disabled = true;

        if (isRange) {
          let mark = '';
          if (rangeStart && rangeEnd && rangeStart === rangeEnd && iso === rangeStart) mark = 'single';
          else if (rangeStart && iso === rangeStart) mark = rangeEnd ? 'start' : 'single';
          else if (rangeEnd && iso === rangeEnd) mark = 'end';
          else if (rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd) mark = 'middle';
          if (mark) btn.dataset.m3eInRange = mark;
          if (iso === rangeStart || iso === rangeEnd) btn.setAttribute('aria-selected', 'true');
        } else if (selected === iso) {
          btn.setAttribute('aria-selected', 'true');
        }

        btn.tabIndex = iso === focusedIso ? 0 : -1;
        weekRow.appendChild(btn);
      }
      grid.appendChild(weekRow);
    }
    updateHeader();
  };

  const emitChange = () => {
    if (isRange) {
      el.dataset.m3eStart = rangeStart ?? '';
      el.dataset.m3eEnd = rangeEnd ?? '';
      emit('change', { start: rangeStart, end: rangeEnd, mode: 'range' });
    } else {
      el.dataset.m3eValue = selected ?? '';
      emit('change', { value: selected, mode: 'single' });
    }
  };

  const pick = (iso: string) => {
    if (isDisabledDate(iso)) return;
    if (isRange) {
      if (!rangeStart || (rangeStart && rangeEnd)) {
        rangeStart = iso;
        rangeEnd = null;
      } else if (iso < rangeStart) {
        rangeEnd = rangeStart;
        rangeStart = iso;
      } else {
        rangeEnd = iso;
      }
    } else {
      selected = iso;
    }
    focusedIso = iso;
    render();
    emitChange();
  };

  const goMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();
    // 保持聚焦日期在当前视图内（若聚焦不在该月则取该月 1 日）
    const f = fromIso(focusedIso);
    if (!sameMonth(f, viewYear, viewMonth)) focusedIso = toIso(new Date(viewYear, viewMonth, 1));
    render();
    emit('month-change', { year: viewYear, month: viewMonth + 1 });
  };

  el.querySelector<HTMLElement>('.m3e-date-picker__prev')?.addEventListener('click', () => goMonth(-1), { signal });
  el.querySelector<HTMLElement>('.m3e-date-picker__next')?.addEventListener('click', () => goMonth(1), { signal });

  grid.addEventListener(
    'click',
    (ev) => {
      const day = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-date-picker__day');
      if (!day || day.hasAttribute('disabled')) return;
      pick(day.dataset.date!);
    },
    { signal },
  );

  grid.addEventListener(
    'keydown',
    (ev) => {
      const day = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-date-picker__day');
      if (!day) return;
      const current = fromIso(day.dataset.date!);
      let next: Date | null = null;
      if (ev.key === 'ArrowLeft') next = addDays(current, -1);
      else if (ev.key === 'ArrowRight') next = addDays(current, 1);
      else if (ev.key === 'ArrowUp') next = addDays(current, -7);
      else if (ev.key === 'ArrowDown') next = addDays(current, 7);
      else if (ev.key === 'Home') next = addDays(current, -((current.getDay() - weekStart + 7) % 7));
      else if (ev.key === 'End') next = addDays(current, 6 - ((current.getDay() - weekStart + 7) % 7));
      else if (ev.key === 'PageUp') next = new Date(current.getFullYear(), current.getMonth() - 1, current.getDate());
      else if (ev.key === 'PageDown') next = new Date(current.getFullYear(), current.getMonth() + 1, current.getDate());
      if (!next) return;
      ev.preventDefault();
      focusedIso = toIso(next);
      if (!sameMonth(next, viewYear, viewMonth)) {
        viewYear = next.getFullYear();
        viewMonth = next.getMonth();
        render();
        emit('month-change', { year: viewYear, month: viewMonth + 1 });
      }
      grid.querySelectorAll<HTMLElement>('.m3e-date-picker__day').forEach((b) => {
        b.tabIndex = b.dataset.date === focusedIso ? 0 : -1;
      });
      grid.querySelector<HTMLElement>(`[data-date="${focusedIso}"]`)?.focus({ preventScroll: true });
    },
    { signal },
  );

  grid.addEventListener(
    'focusin',
    (ev) => {
      const day = (ev.target as HTMLElement).closest<HTMLElement>('.m3e-date-picker__day');
      if (!day) return;
      focusedIso = day.dataset.date!;
      grid.querySelectorAll<HTMLElement>('.m3e-date-picker__day').forEach((b) => {
        b.tabIndex = b.dataset.date === focusedIso ? 0 : -1;
      });
    },
    { signal },
  );

  el.querySelector<HTMLElement>('.m3e-date-picker__cancel')?.addEventListener(
    'click',
    () => {
      emit('cancel');
    },
    { signal },
  );
  el.querySelector<HTMLElement>('.m3e-date-picker__confirm')?.addEventListener(
    'click',
    () => {
      emit('confirm', isRange ? { start: rangeStart, end: rangeEnd } : { value: selected });
    },
    { signal },
  );

  renderWeekdays();
  render();
});
