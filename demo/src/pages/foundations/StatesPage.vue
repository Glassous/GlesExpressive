<script setup lang="ts">
import lock from '../../../../library/spec/token-lock.json';

interface StateLock {
  state: { hover: number; focus: number; pressed: number; dragged: number; disabled: number; specUrl?: string };
}
const state = (lock as unknown as StateLock).state;
const rows = [
  { key: 'hover', label: '悬停 Hover', value: state.hover, when: '指针悬停在可交互元素上（pointerenter）', note: '不用于触摸设备' },
  { key: 'focus', label: '聚焦 Focus', value: state.focus, when: ':focus-visible（键盘聚焦或程序化焦点）', note: '配合 3px secondary 焦点环' },
  { key: 'pressed', label: '按压 Pressed', value: state.pressed, when: 'pointerdown / Space 按下 / 激活中', note: '释放后回到悬停或默认态' },
  { key: 'dragged', label: '拖拽 Dragged', value: state.dragged, when: '拖动中（如拖拽列表项、手柄）', note: '最高不透明度，强调被拖对象' },
  { key: 'disabled', label: '禁用 Disabled', value: state.disabled, when: 'disabled / aria-disabled="true"', note: '作用于内容与容器，不响应交互' },
];
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>交互状态</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">交互状态</h1>
        <span class="doc-title__en">States</span>
        <span class="doc-badge">5 种状态层</span>
      </div>
      <p class="doc-lead">
        M3E 通过叠加在容器上的“状态层（state layer）”统一表达交互反馈，不改变组件本身颜色。数值取自 Compose 1.5.0 的
        <code>StateTokens.kt</code>：悬停 0.08、聚焦 0.10、按压 0.10、拖拽 0.16、禁用 0.38。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/styles/interaction-states/overview" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方交互状态规范</span></a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">touch_app</span><span>状态层不透明度</span></h2>
      <div class="foundation-grid">
        <div v-for="r in rows" :key="r.key" class="doc-card" style="display:flex; flex-direction:column; gap:10px">
          <div class="state-tile" :class="`state-tile--${r.key}`" style="height: 80px">{{ r.label }}</div>
          <div style="display:flex; flex-direction:column; gap:4px">
            <code>--m3e-state-{{ r.key }}-opacity: {{ r.value }}</code>
            <span class="or-note">{{ r.when }}</span>
            <span class="or-note">{{ r.note }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">components</span><span>组件中的真实状态</span></h2>
      <div class="doc-card" style="display:flex; flex-direction:column; gap:16px">
        <div class="state-demo-row">
          <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm">悬停 / 按住观察状态层</button>
          <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm">Outlined</button>
          <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Favorite"><span class="m3e-icon">favorite</span></button>
          <button type="button" class="m3e-chip m3e-chip--assist">Chip</button>
          <label class="m3e-checkbox">
            <input class="m3e-checkbox__input" type="checkbox" checked />
            <span class="m3e-checkbox__box"><span class="m3e-icon m3e-checkbox__icon" aria-hidden="true">check</span></span>
            <span class="m3e-checkbox__label">Checkbox</span>
          </label>
        </div>
        <div class="state-demo-row">
          <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" disabled>禁用按钮（38%）</button>
          <button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm" disabled aria-label="Disabled"><span class="m3e-icon">edit</span></button>
          <label class="m3e-switch">
            <input class="m3e-switch__input" type="checkbox" checked disabled />
            <span class="m3e-switch__track"><span class="m3e-switch__handle"></span></span>
            <span class="m3e-switch__label">禁用开关</span>
          </label>
        </div>
      </div>
      <ul class="doc-list">
        <li>组件的状态层由 <code>::after</code> 伪元素实现（内容色叠加，pointer-events: none），形状通过 <code>border-radius: inherit</code> 自动贴合容器。</li>
        <li>每个组件独立使用自身的内容色作为状态层颜色（例如 filled 按钮使用 on-primary）。</li>
        <li>键盘焦点使用 <code>:focus-visible</code> 触发，并额外绘制 3px secondary 焦点环；鼠标点击不会显示焦点环。</li>
        <li>禁用态不只降低透明度：同时移除阴影、指针事件与语义交互（原生 disabled 属性）。</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.state-tile {
  position: relative;
  display: grid;
  place-items: center;
  border-radius: var(--m3e-shape-md);
  background: var(--m3e-color-surface-container-high);
  color: var(--m3e-color-primary);
  font-size: 0.875rem;
  font-weight: 600;
  overflow: hidden;
  isolation: isolate;
}

.state-tile::after {
  content: '';
  position: absolute;
  inset: 0;
  background: currentColor;
  opacity: 0;
}

.state-tile--hover::after { opacity: var(--m3e-state-hover-opacity); }
.state-tile--focus::after { opacity: var(--m3e-state-focus-opacity); }
.state-tile--pressed::after { opacity: var(--m3e-state-pressed-opacity); }
.state-tile--dragged::after { opacity: var(--m3e-state-dragged-opacity); }

.state-tile--disabled {
  opacity: var(--m3e-state-disabled-opacity);
}
</style>
