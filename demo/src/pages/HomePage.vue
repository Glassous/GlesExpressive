<script setup lang="ts">
import { categories, foundations, baseline } from '../data/catalog';

const info = baseline as unknown as {
  compose: { artifact: string; version: string; channel: string; releasedAt: string };
  design: { site: string; componentDirectoryCount: number };
  verifiedAt: string;
};

const quickStart = `# 安装依赖（工作区已包含 library / demo）
npm install

# 构建组件库（CSS + JS + 类型 + 字体）
npm run build:lib

# 启动文档与演示站
npm run dev

# 全量校验（令牌锁 / 对比度 / 类型 / 构建）
npm run verify`;

const usageCode = `// main.ts
import '@gles/m3e/style.css';
import { initM3E, onCustom, showSnackbar, morphShape } from '@gles/m3e';

initM3E(); // 初始化页面全部 data-m3e 行为（幂等，可重复调用）`;

const stats = [
  { num: '36', label: '官方组件目录', icon: 'widgets' },
  { num: '48×6', label: '颜色角色 × 配色方案', icon: 'palette' },
  { num: '35', label: 'MaterialShapes 形状', icon: 'shapes' },
  { num: '30', label: '字体样式（15+15）', icon: 'format_size' },
  { num: String(info.design.componentDirectoryCount), label: 'm3.material.io 组件', icon: 'fact_check' },
];
</script>

<template>
  <div class="doc-page">
    <section class="hero">
      <div class="hero__content">
        <span class="m3e-chip m3e-chip--assist hero__eyebrow">
          <span class="m3e-icon m3e-chip__leading" aria-hidden="true">verified</span>
          基线：{{ info.compose.artifact.replace('androidx.compose.material3:', '') }} · {{ info.compose.channel }} · {{ info.compose.releasedAt }}
        </span>
        <h1 class="hero__title">Material 3 <em>Expressive</em><br />Web 组件库</h1>
        <p class="hero__lead">
          纯 CSS 驱动、按需 JS 增强的 Material 3 Expressive 组件库。全部尺寸、颜色、形状与动效数值均从 Compose Material 3 1.5.0 稳定版源码与 m3.material.io 当前规范逐项提取并锁定，覆盖 36 个官方组件目录、9 项基础规范与淘汰组件迁移路径。
        </p>
        <div class="hero__actions">
          <router-link to="/components/buttons" class="m3e-btn m3e-btn--filled m3e-btn--md">
            <span class="m3e-icon" aria-hidden="true">widgets</span>浏览 36 个组件
          </router-link>
          <router-link to="/foundations/color" class="m3e-btn m3e-btn--tonal m3e-btn--md">
            <span class="m3e-icon" aria-hidden="true">palette</span>基础规范
          </router-link>
          <router-link to="/traceability" class="m3e-btn m3e-btn--outlined m3e-btn--md">
            <span class="m3e-icon" aria-hidden="true">fact_check</span>规范溯源
          </router-link>
        </div>
      </div>

      <div class="hero__showcase m3e-card m3e-card--elevated">
        <div class="hero__showcase-head">
          <span class="hero__showcase-title">由组件库自身搭建</span>
          <span class="m3e-chip m3e-chip--suggestion hero__showcase-tag">Live</span>
        </div>

        <div class="hero__showcase-row hero__showcase-row--center">
          <div class="m3e-loading-indicator" data-m3e="loading-indicator" role="progressbar" aria-label="Loading"><div class="m3e-loading-indicator__shape"></div></div>
          <div class="m3e-loading-indicator m3e-loading-indicator--contained" data-m3e="loading-indicator" role="progressbar" aria-label="Loading contained"><div class="m3e-loading-indicator__shape"></div></div>
          <div class="m3e-loading-indicator m3e-loading-indicator--determinate" data-m3e="loading-indicator" data-m3e-value="65" role="progressbar" aria-label="Loading progress 65%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="65"><div class="m3e-loading-indicator__shape"></div></div>
          <div class="hero__showcase-caption">
            <strong>Loading Indicator</strong>
            <span>7 形状官方 Morph + 弹簧旋转</span>
          </div>
        </div>

        <div class="m3e-divider"></div>

        <div class="hero__showcase-stack">
          <div class="hero__showcase-progress-row">
            <div class="m3e-circular-progress m3e-circular-progress--wavy" data-m3e="progress" data-m3e-value="65" role="progressbar" aria-label="Progress wavy 65%"></div>
            <div class="hero__showcase-progress-text">
              <strong>Circular wavy progress</strong>
              <span>9 顶点圆角波浪星 · 65%</span>
            </div>
          </div>
          <div class="m3e-linear-progress m3e-linear-progress--wavy" data-m3e="progress" data-m3e-value="68" role="progressbar" aria-label="Upload wavy 68%">
            <div class="m3e-linear-progress__stop"></div>
          </div>
          <div class="m3e-linear-progress m3e-linear-progress--indeterminate" data-m3e="progress" role="progressbar" aria-label="Loading linear indeterminate"></div>
        </div>

        <div class="m3e-divider"></div>

        <div class="hero__showcase-row">
          <button type="button" class="m3e-chip m3e-chip--filter" aria-pressed="true">
            <span class="m3e-icon m3e-chip__leading" aria-hidden="true">check</span>Expressive
          </button>
          <button type="button" class="m3e-chip m3e-chip--suggestion">自举演示</button>
          <button type="button" class="m3e-chip m3e-chip--assist">
            <span class="m3e-icon m3e-chip__leading" aria-hidden="true">bolt</span>Pure CSS
          </button>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <div class="home-stats">
        <div v-for="s in stats" :key="s.label" class="m3e-card m3e-card--filled stat">
          <span class="m3e-icon stat__icon" aria-hidden="true">{{ s.icon }}</span>
          <span class="stat__num">{{ s.num }}</span>
          <span class="stat__label">{{ s.label }}</span>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">layers</span><span>基础规范</span></h2>
      <div class="home-grid">
        <router-link v-for="f in foundations" :key="f.id" :to="`/foundations/${f.id}`" class="m3e-card m3e-card--outlined m3e-card--interactive home-card">
          <div class="home-card__top">
            <span class="m3e-icon home-card__icon" aria-hidden="true">{{ f.icon }}</span>
            <span class="home-card__en">{{ f.en }}</span>
          </div>
          <span class="home-card__name">{{ f.title }}</span>
          <span class="home-card__desc">查看规范说明、令牌与交互示例</span>
        </router-link>
      </div>
    </section>

    <section v-for="group in categories" :key="group.category" class="doc-section">
      <h2 class="doc-section__title">
        <span class="m3e-icon">category</span>
        <span>{{ group.category }}</span>
        <span class="doc-section__count">{{ group.items.length }}</span>
      </h2>
      <div class="home-grid">
        <router-link v-for="c in group.items" :key="c.id" :to="c.demoRoute" class="m3e-card m3e-card--outlined m3e-card--interactive home-card">
          <div class="home-card__top">
            <span class="home-card__name">{{ c.name_zh }}</span>
            <span class="m3e-chip m3e-chip--assist home-card__status" :class="{ 'home-card__status--legacy': c.status === 'Legacy', 'home-card__status--spec': c.status.includes('设计规范') }">{{ c.status }}</span>
          </div>
          <span class="home-card__en">{{ c.name_en }}</span>
          <span class="home-card__desc">{{ c.composeApis.length ? c.composeApis.slice(0, 3).join(' / ') : '按设计规范实现（1.5.0 无 API）' }}</span>
        </router-link>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">terminal</span><span>快速开始</span></h2>
      <div class="code-block">
        <div class="code-block__bar">
          <span>Shell</span>
          <span class="m3e-chip m3e-chip--suggestion code-block__lang">bash</span>
        </div>
        <pre>{{ quickStart }}</pre>
      </div>
      <div class="code-block">
        <div class="code-block__bar">
          <span>TypeScript</span>
          <span class="m3e-chip m3e-chip--suggestion code-block__lang">ts</span>
        </div>
        <pre>{{ usageCode }}</pre>
      </div>
      <p class="or-note">
        命名约定：包名 <code>@gles/m3e</code>；类名 <code>m3e-*</code>；CSS 变量 <code>--m3e-*</code>；行为通过 <code>data-m3e="&lt;behavior&gt;"</code> 绑定；事件 <code>m3e:*</code>；淘汰样式位于独立入口 <code>@gles/m3e/legacy.css</code>（类名前缀 <code>m3e-legacy-*</code>）。
      </p>
    </section>
  </div>
</template>
