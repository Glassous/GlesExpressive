<script setup lang="ts">
import { computed, ref } from 'vue';
import { morphShape } from '@gles/m3e';
import shapesJson from '../../../../library/spec/shapes.json';
import lock from '../../../../library/spec/token-lock.json';

interface ShapeEntry {
  id: string;
  name: string;
  className: string;
}
interface ShapesFile {
  meta: { source?: string; count?: number };
  shapes: Record<string, ShapeEntry>;
}
interface ScaleLock {
  shape: {
    scale: Record<string, { kind: string; radius: number }>;
    cornerVariants: Record<string, { corners: { topStart: number; topEnd: number; bottomEnd: number; bottomStart: number } }>;
  };
}

const shapesFile = shapesJson as unknown as ShapesFile;
const shapeList = Object.values(shapesFile.shapes);
const shapeIds = shapeList.map((s) => s.id);

const scaleLock = (lock as unknown as ScaleLock).shape;
const scaleItems = [
  { name: 'None', varName: 'none', value: '0px', css: 'var(--m3e-shape-none)' },
  { name: 'Extra Small', varName: 'xs', value: `${scaleLock.scale.extraSmall.radius}px`, css: 'var(--m3e-shape-xs)' },
  { name: 'Small', varName: 'sm', value: `${scaleLock.scale.small.radius}px`, css: 'var(--m3e-shape-sm)' },
  { name: 'Medium', varName: 'md', value: `${scaleLock.scale.medium.radius}px`, css: 'var(--m3e-shape-md)' },
  { name: 'Large', varName: 'lg', value: `${scaleLock.scale.large.radius}px`, css: 'var(--m3e-shape-lg)' },
  { name: 'Large Increased', varName: 'lg-increased', value: `${scaleLock.scale.largeIncreased.radius}px`, css: 'var(--m3e-shape-lg-increased)' },
  { name: 'Extra Large', varName: 'xl', value: `${scaleLock.scale.extraLarge.radius}px`, css: 'var(--m3e-shape-xl)' },
  { name: 'Extra Large Increased', varName: 'xl-increased', value: `${scaleLock.scale.extraLargeIncreased.radius}px`, css: 'var(--m3e-shape-xl-increased)' },
  { name: 'Extra Extra Large', varName: 'xxl', value: `${scaleLock.scale.extraExtraLarge.radius}px`, css: 'var(--m3e-shape-xxl)' },
  { name: 'Full', varName: 'full', value: '9999px', css: 'var(--m3e-shape-full)' },
];

const cornerItems = [
  { label: 'extra-small-top', css: 'var(--m3e-shape-extra-small-top)' },
  { label: 'large-top', css: 'var(--m3e-shape-large-top)' },
  { label: 'extra-large-top', css: 'var(--m3e-shape-extra-large-top)' },
];

const fromShape = ref('circle');
const toShape = ref('heart');
const progress = ref(50);
const morphPath = computed(() => morphShape(fromShape.value, toShape.value, progress.value / 100, 100));
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>形状</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">形状</h1>
        <span class="doc-title__en">Shapes</span>
        <span class="doc-badge">8 档圆角 + 35 个 MaterialShapes</span>
      </div>
      <p class="doc-lead">
        形状是 M3E 表达力与状态反馈的核心：组件既使用 8 档圆角尺度（含方向性角变体），也使用 35 个由
        <code>androidx.graphics:graphics-shapes:1.0.1</code> 算法生成的 MaterialShapes（<code>RoundedPolygon</code> 保真移植）。
        形状类通过 CSS <code>clip-path: shape(...)</code> 应用，形变时由 JS 以 72 个等弧长采样点插值。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/styles/shapes/overview" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方形状规范</span></a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">rounded_corner</span><span>圆角尺度（Shape scale）</span></h2>
      <div class="foundation-grid">
        <div v-for="item in scaleItems" :key="item.varName" class="shape-tile">
          <div class="shape-tile__preview" :style="{ borderRadius: item.css, background: 'var(--m3e-color-primary-container)' }"></div>
          <strong style="color: var(--m3e-color-on-surface)">{{ item.name }}</strong>
          <span>{{ item.value }} · --m3e-shape-{{ item.varName }}</span>
        </div>
      </div>
      <h3 style="margin: 8px 0 0; font-size: 0.95rem">方向性角变体（Corner variants）</h3>
      <div class="foundation-grid">
        <div v-for="item in cornerItems" :key="item.label" class="shape-tile">
          <div class="shape-tile__preview" :style="{ borderRadius: item.css, background: 'var(--m3e-color-secondary-container)' }"></div>
          <strong style="color: var(--m3e-color-on-surface)">Corner{{ item.label }}</strong>
          <span>--m3e-shape-{{ item.label }}</span>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">interactive</span><span>形状形变演示（morphShape）</span></h2>
      <div class="doc-card" style="display:flex; flex-direction:column; gap:16px">
        <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center">
          <label class="demo-control">
            <span>起始形状</span>
            <select v-model="fromShape">
              <option v-for="id in shapeIds" :key="id" :value="id">{{ id }}</option>
            </select>
          </label>
          <label class="demo-control">
            <span>目标形状</span>
            <select v-model="toShape">
              <option v-for="id in shapeIds" :key="id" :value="id">{{ id }}</option>
            </select>
          </label>
        </div>
        <div style="display:flex; gap:24px; align-items:center; flex-wrap:wrap">
          <svg viewBox="0 0 100 100" width="160" height="160" aria-label="形状形变预览" style="background: var(--m3e-color-surface); border-radius: 16px; flex: none">
            <path :d="morphPath" fill="var(--m3e-color-primary)" />
          </svg>
          <div style="flex:1; min-width:220px">
            <div class="m3e-slider" data-m3e="slider">
              <div class="m3e-slider__track"></div>
              <div class="m3e-slider__stop" aria-hidden="true"></div>
              <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
              <input v-model.number="progress" class="m3e-slider__input" type="range" min="0" max="100" value="50" aria-label="形变进度" />
            </div>
            <p class="or-note" style="margin-top: 8px">进度 {{ progress }}% · <code>morphShape('{{ fromShape }}', '{{ toShape }}', {{ (progress / 100).toFixed(2) }})</code></p>
          </div>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">shapes</span><span>35 个 MaterialShapes</span></h2>
      <p class="or-note">类名来自 <code>library/spec/shapes.json</code>，生成脚本为 <code>library/scripts/generate-shapes.mjs</code>（含 100×100 SVG 路径、CSS clip-path shape 与 72 点采样）。</p>
      <div class="foundation-grid">
        <div v-for="s in shapeList" :key="s.id" class="shape-tile">
          <div class="shape-tile__preview" :class="s.className"></div>
          <strong style="color: var(--m3e-color-on-surface)">{{ s.name }}</strong>
          <span>{{ s.id }}</span>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">code</span><span>用法</span></h2>
      <div class="code-block">
        <div class="code-block__bar"><span>HTML + TS</span></div>
        <pre>&lt;div class="m3e-shape-heart"&gt;心形 clip-path&lt;/div&gt;
&lt;div style="border-radius: var(--m3e-shape-xl)"&gt;28px 圆角&lt;/div&gt;

import { morphShape, morphShapeCss } from '@gles/m3e';
const d = morphShape('circle', 'heart', 0.6, 100); // SVG path（100×100）
element.style.clipPath = morphShapeCss('circle', 'heart', 0.6);</pre>
      </div>
      <ul class="doc-list">
        <li>组件交互形状（如按钮按压、列表悬停、选中项）以 CSS 过渡驱动，无需 JS 介入。</li>
        <li>需要连续形变（进度/拖拽驱动）时使用 <code>morphShape</code> 生成插值路径，避免直接过渡两个不同的 shape() 字符串。</li>
        <li>方向性角变体仅作用于对应逻辑角，RTL 下会自动镜像。</li>
      </ul>
    </section>
  </div>
</template>
