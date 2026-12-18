/** Checkbox：三态图标同步 + 父级全选/半选联动 */
import { registerBehavior } from './core/init';

function syncIcon(input: HTMLInputElement): void {
  const label = input.closest('.m3e-checkbox');
  const icon = label?.querySelector<HTMLElement>('.m3e-checkbox__icon');
  if (!icon) return;
  const want = input.indeterminate ? 'remove' : 'check';
  if ((icon.textContent ?? '').trim() !== want) icon.textContent = want;
}

registerBehavior('checkbox', ({ el, signal, emit }) => {
  const input = el as HTMLInputElement;
  if (input.dataset.m3eIndeterminate === 'true') {
    input.indeterminate = true;
  }
  syncIcon(input);
  input.addEventListener(
    'change',
    () => {
      syncIcon(input);
      emit('change', { checked: input.checked, indeterminate: input.indeterminate });
    },
    { signal },
  );
});

registerBehavior('checkbox-parent', ({ el, signal, emit }) => {
  const parent = el as HTMLInputElement;
  if (parent.dataset.m3eIndeterminate === 'true') parent.indeterminate = true;

  const getGroup = () => parent.closest('[data-m3e-checkbox-group]') ?? parent.parentElement;
  const getChildren = (): HTMLInputElement[] => {
    const selector = parent.dataset.m3eChildren;
    const scope: ParentNode = selector ? document : getGroup() ?? document;
    return Array.from(scope.querySelectorAll<HTMLInputElement>(selector || 'input[type="checkbox"]')).filter(
      (c) => c !== parent,
    );
  };

  const updateParent = () => {
    const children = getChildren();
    if (children.length === 0) return;
    const checkedCount = children.filter((c) => c.checked).length;
    parent.checked = checkedCount === children.length;
    parent.indeterminate = checkedCount > 0 && checkedCount < children.length;
    syncIcon(parent);
  };

  updateParent();

  parent.addEventListener(
    'change',
    () => {
      const value = parent.checked;
      parent.indeterminate = false;
      for (const child of getChildren()) {
        child.checked = value;
        syncIcon(child);
        child.dispatchEvent(new Event('change', { bubbles: true }));
      }
      updateParent();
      emit('change', { checked: value });
    },
    { signal },
  );

  const group = getGroup();
  group?.addEventListener(
    'change',
    (ev) => {
      if (ev.target !== parent) updateParent();
    },
    { signal },
  );
});
